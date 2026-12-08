import React, { createContext, useContext, useState, useEffect } from 'react';
import { MenuItem, Order } from '../types';
import { orderApi, restaurantApi } from '../services/api';
import { useAuth } from './AuthContext';

export interface CartItem {
  item: MenuItem;
  quantity: number;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (item: MenuItem) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, delta: number) => void;
  clearCart: () => void;
  getItemQuantity: (itemId: string) => number;
  totalItems: number;
  subtotal: number;
  commitmentAmountCents: number;
  remainingPayable: number;
  groupSize: number;
  setGroupSize: (size: number) => void;
  arrivalTime: string;
  setArrivalTime: (time: string) => void;
  isDrawerOpen: boolean;
  setIsDrawerOpen: (open: boolean) => void;
  restaurantId: string;
  setRestaurantId: (id: string) => void;
  placeOrder: () => Promise<Order>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const readCartFromStorage = (): CartItem[] => {
  try {
    const saved = localStorage.getItem('eatgo_cart');
    if (!saved) return [];
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((entry): entry is CartItem =>
      Boolean(
        entry &&
        typeof entry === 'object' &&
        'item' in entry &&
        'quantity' in entry &&
        typeof entry.quantity === 'number' &&
        Number.isInteger(entry.quantity) &&
        entry.quantity > 0 &&
        entry.item &&
        typeof entry.item === 'object' &&
        'id' in entry.item &&
        typeof entry.item.id === 'string' &&
        'price' in entry.item &&
        Number.isFinite(Number(entry.item.price)) &&
        Number(entry.item.price) >= 0
      )
    );
  } catch {
    return [];
  }
};

const getInitialArrivalTime = () => {
  const arrival = new Date();
  arrival.setHours(arrival.getHours() + 1);
  arrival.setMinutes(Math.ceil(arrival.getMinutes() / 5) * 5, 0, 0);
  const localTime = new Date(arrival.getTime() - arrival.getTimezoneOffset() * 60_000);
  return localTime.toISOString().slice(0, 16);
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { studentUser } = useAuth();

  const [cart, setCart] = useState<CartItem[]>(() => {
    return readCartFromStorage();
  });

  const [groupSize, setGroupSize] = useState<number>(() => {
    const saved = Number(localStorage.getItem('eatgo_groupsize'));
    return Number.isInteger(saved) && saved > 0 ? saved : 2;
  });

  const [arrivalTime, setArrivalTime] = useState<string>(getInitialArrivalTime);

  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [restaurantId, setRestaurantId] = useState<string>(() => {
    return localStorage.getItem('eatgo_rest_id') || '';
  });

  // Sync cart to localStorage
  useEffect(() => {
    localStorage.setItem('eatgo_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('eatgo_groupsize', groupSize.toString());
  }, [groupSize]);

  useEffect(() => {
    if (restaurantId) {
      localStorage.setItem('eatgo_rest_id', restaurantId);
    }
  }, [restaurantId]);

  const addToCart = (item: MenuItem) => {
    if (item.price == null || Number.isNaN(Number(item.price)) || Number(item.price) < 0) {
      return;
    }
    setCart((prev) => {
      const existing = prev.find((ci) => ci.item.id === item.id);
      if (existing) {
        return prev.map((ci) =>
          ci.item.id === item.id ? { ...ci, quantity: ci.quantity + 1 } : ci
        );
      }
      return [...prev, { item, quantity: 1 }];
    });
  };

  const removeFromCart = (itemId: string) => {
    setCart((prev) => prev.filter((ci) => ci.item.id !== itemId));
  };

  const updateQuantity = (itemId: string, delta: number) => {
    setCart((prev) => {
      return prev
        .map((ci) => {
          if (ci.item.id === itemId) {
            const newQty = ci.quantity + delta;
            return newQty > 0 ? { ...ci, quantity: newQty } : null;
          }
          return ci;
        })
        .filter((ci): ci is CartItem => ci !== null);
    });
  };

  const clearCart = () => {
    setCart([]);
  };

  const getItemQuantity = (itemId: string): number => {
    const found = cart.find((ci) => ci.item.id === itemId);
    return found ? found.quantity : 0;
  };

  const totalItems = cart.reduce((sum, ci) => sum + ci.quantity, 0);
  const subtotal = cart.reduce((sum, ci) => sum + ci.item.price * ci.quantity, 0);

  // Accurate subtotal and commitment deposit (25%, minimum ₹50)
  const depositRupees = subtotal > 0 ? Math.max(50, Math.round(subtotal * 0.25)) : 0;
  const commitmentAmountCents = depositRupees * 100;
  const remainingPayable = Math.max(0, subtotal - depositRupees);

  useEffect(() => {
    restaurantApi.getAll().then((rests) => {
      if (rests && rests.length > 0) {
        const match = rests.find((r) => r.id === restaurantId);
        if (!match) {
          setRestaurantId(rests[0].id);
        }
      }
    }).catch(() => {});
  }, [restaurantId]);

  const placeOrder = async (): Promise<Order> => {
    if (cart.length === 0) {
      throw new Error('Your cart is empty.');
    }
    if (!studentUser) {
      throw new Error('Please log in to place your pre-order.');
    }

    let activeRestId = restaurantId;
    if (!activeRestId) {
      const rests = await restaurantApi.getAll();
      if (rests && rests.length > 0) {
        activeRestId = rests[0].id;
        setRestaurantId(activeRestId);
      }
    }

    const payload = {
      customerId: studentUser.id || '00000000-0000-0000-0000-000000000000',
      restaurantId: activeRestId,
      groupSize,
      expectedArrivalTime: new Date(arrivalTime).toISOString(),
      items: cart.map((ci) => ({
        menuItemId: ci.item.id,
        quantity: ci.quantity,
        // priceAtOrder is intentionally omitted — the backend resolves prices from the database
        // to prevent price manipulation from the frontend.
      })),
    };

    const created = await orderApi.createOrder(payload);
    clearCart();
    setIsDrawerOpen(false);
    return created;
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getItemQuantity,
        totalItems,
        subtotal,
        commitmentAmountCents,
        remainingPayable,
        groupSize,
        setGroupSize,
        arrivalTime,
        setArrivalTime,
        isDrawerOpen,
        setIsDrawerOpen,
        restaurantId,
        setRestaurantId,
        placeOrder,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
