export type OrderStatus =
  | 'REQUESTED'
  | 'ACCEPTED'
  | 'AWAITING_COMMITMENT'
  | 'CONFIRMED'
  | 'PREPARATION_SCHEDULED'
  | 'PREPARATION_STARTED'
  | 'READY'
  | 'CUSTOMER_ARRIVED'
  | 'COMPLETED'
  | 'REJECTED'
  | 'CANCELLED_BEFORE_PREPARATION'
  | 'CANCELLED_AFTER_PREPARATION'
  | 'NO_SHOW';

export interface User {
  id?: string;        // UUID string for order creation
  username: string;
  email?: string | null;
  roles: string[];
  customerCode?: string; // e.g. CUST-1001
}

export interface AuthResponse {
  accessToken: string;
  token?: string;
  tokenType: string;
  id: number;
  userId: string;     // actual UUID string
  username: string;
  email?: string | null;
  roles: string[];
  customerCode?: string;
}

export interface Restaurant {
  id: string;
  name: string;
  description?: string;
  address?: string;
  contactPhone?: string;
  defaultPreparationTimeMinutes: number;
  gracePeriodMinutes: number;
}

export interface MenuCategory {
  id: string;
  restaurantId: string;
  name: string;
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  foodType?: 'VEG' | 'NON_VEG';
  preparationTimeMinutes?: number;
}

export interface RestaurantMenu {
  restaurant: Restaurant;
  categories: MenuCategory[];
  items: MenuItem[];
}

export interface OrderItem {
  id?: string;
  menuItemId: string;
  menuItemName?: string;
  quantity: number;
  priceAtOrder?: number;
  name?: string;
}

export interface Order {
  id: string;
  customerId: string;
  customerName?: string;
  customerCode?: string;
  restaurantId: string;
  restaurantName?: string;
  status: OrderStatus;
  expectedArrivalTime: string;
  preparationStartTime?: string;
  groupSize: number;
  commitmentAmountCents: number;
  subtotal?: number;
  commitmentDeposit?: number;
  remainingPayable?: number;
  estimatedPreparationTimeMinutes?: number;
  paymentStatus?: string;        // UNPAID | PAID | REFUNDED
  refundStatus?: string;         // REFUNDABLE_BEFORE_PREPARATION | NON_REFUNDABLE | COMPLETED
  kitchenNotification?: string;  // message displayed in kitchen for CONFIRMED orders
  customerNotification?: string; // message shown to customer (prep started / refunded)
  createdAt?: string;
  items: OrderItem[];
}
