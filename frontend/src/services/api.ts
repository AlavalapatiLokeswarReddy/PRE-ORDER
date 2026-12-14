import axios from 'axios';
import { AuthResponse, MenuCategory, MenuItem, Order, OrderStatus, Restaurant, RestaurantMenu } from '../types';

const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();
const API_BASE_URL = configuredApiBaseUrl ? configuredApiBaseUrl.replace(/\/+$/, '') : '';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const url = config.url || '';
  const method = (config.method || 'get').toLowerCase();

  // Public auth requests should never inherit an expired/stale session token.
  if (url.includes('/auth/login') || url.includes('/auth/register')) {
    delete config.headers.Authorization;
    delete config.headers.authorization;
    return config;
  }

  // Differentiate endpoints by role requirement
  const isStaffEndpoint =
    url.includes('/api/orders/restaurant/') ||
    url.endsWith('/accept') ||
    url.endsWith('/reject') ||
    url.endsWith('/start-prep') ||
    url.endsWith('/ready') ||
    url.endsWith('/complete') ||
    (method !== 'get' && url.includes('/api/restaurants')) ||
    (method !== 'get' && url.includes('/categories')) ||
    (method !== 'get' && url.includes('/items'));

  const isCustomerEndpoint =
    url.includes('/api/orders/customer/') ||
    url.endsWith('/pay') ||
    url.endsWith('/arrive') ||
    (method === 'post' && url === '/api/orders');

  let token: string | null = null;
  if (isStaffEndpoint) {
    token = localStorage.getItem('staff_token') || localStorage.getItem('token');
  } else if (isCustomerEndpoint) {
    token = localStorage.getItem('student_token') || localStorage.getItem('token');
  } else {
    // Context-dependent endpoints (e.g. GET /api/orders/{id}, cancel order):
    const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';
    const onStaffPage =
      currentPath.startsWith('/kitchen') ||
      currentPath.startsWith('/staff') ||
      currentPath.startsWith('/admin') ||
      currentPath === '/restaurant' ||
      currentPath.startsWith('/restaurant/');

    if (onStaffPage) {
      token = localStorage.getItem('staff_token') || localStorage.getItem('token') || localStorage.getItem('student_token');
    } else {
      token = localStorage.getItem('student_token') || localStorage.getItem('token') || localStorage.getItem('staff_token');
    }
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle expired sessions cleanly
apiClient.interceptors.response.use(
  (response) => {
    const contentType = String(response.headers['content-type'] || '').toLowerCase();
    const requestUrl = response.config.url || '';
    const isApiRequest = requestUrl.startsWith('/api/') || requestUrl.startsWith('/auth/');

    // A static host can return index.html with HTTP 200 for an unconfigured
    // /api route. Never let that HTML masquerade as valid JSON and crash a page.
    if (isApiRequest && contentType.includes('text/html')) {
      throw new Error('The backend is not connected. Set VITE_API_BASE_URL to your deployed backend URL.');
    }

    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';
      if (currentPath.startsWith('/kitchen') || currentPath.startsWith('/staff') || currentPath.startsWith('/admin')) {
        localStorage.removeItem('staff_token');
        localStorage.removeItem('staff_user');
      } else {
        localStorage.removeItem('student_token');
        localStorage.removeItem('student_user');
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  login: async (username: string, password: string):Promise<AuthResponse> => {
    const res = await apiClient.post<AuthResponse>('/auth/login', { username, password });
    return res.data;
  },
  register: async (username: string, password: string): Promise<AuthResponse> => {
    const res = await apiClient.post<AuthResponse>('/auth/register', { username, password });
    return res.data;
  },
};

// Restaurants API
export const restaurantApi = {
  getAll: async (): Promise<Restaurant[]> => {
    const res = await apiClient.get<unknown>('/api/restaurants');
    if (!Array.isArray(res.data)) {
      throw new Error('The restaurant service returned an invalid response.');
    }
    return res.data as Restaurant[];
  },
  getById: async (id: string): Promise<Restaurant> => {
    const res = await apiClient.get<Restaurant>(`/api/restaurants/${id}`);
    return res.data;
  },
  getMenu: async (id: string): Promise<RestaurantMenu> => {
    const res = await apiClient.get<RestaurantMenu>(`/api/restaurants/${id}/menu`);
    return res.data;
  },
  create: async (data: Partial<Restaurant>): Promise<Restaurant> => {
    const res = await apiClient.post<Restaurant>('/api/restaurants', data);
    return res.data;
  },
  update: async (id: string, data: Partial<Restaurant>): Promise<Restaurant> => {
    const res = await apiClient.put<Restaurant>(`/api/restaurants/${id}`, data);
    return res.data;
  },
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/restaurants/${id}`);
  },
};

// Menu Categories API
export const menuCategoryApi = {
  getByRestaurant: async (restaurantId: string): Promise<MenuCategory[]> => {
    const res = await apiClient.get<MenuCategory[]>(`/api/restaurants/${restaurantId}/categories`);
    return res.data;
  },
  create: async (restaurantId: string, data: { name: string }): Promise<MenuCategory> => {
    const res = await apiClient.post<MenuCategory>(`/api/restaurants/${restaurantId}/categories`, data);
    return res.data;
  },
  delete: async (restaurantId: string, categoryId: string): Promise<void> => {
    await apiClient.delete(`/api/restaurants/${restaurantId}/categories/${categoryId}`);
  },
};

// Menu Items API
export const menuItemApi = {
  getByCategory: async (restaurantId: string, categoryId: string): Promise<MenuItem[]> => {
    const res = await apiClient.get<MenuItem[]>(`/api/restaurants/${restaurantId}/categories/${categoryId}/items`);
    return res.data;
  },
  create: async (restaurantId: string, categoryId: string, data: Partial<MenuItem>): Promise<MenuItem> => {
    const res = await apiClient.post<MenuItem>(`/api/restaurants/${restaurantId}/categories/${categoryId}/items`, data);
    return res.data;
  },
  delete: async (restaurantId: string, categoryId: string, itemId: string): Promise<void> => {
    await apiClient.delete(`/api/restaurants/${restaurantId}/categories/${categoryId}/items/${itemId}`);
  },
};

// Orders API
export const orderApi = {
  createOrder: async (data: Partial<Order>): Promise<Order> => {
    const res = await apiClient.post<Order>('/api/orders', data);
    return res.data;
  },
  getOrder: async (orderId: string): Promise<Order> => {
    const res = await apiClient.get<Order>(`/api/orders/${orderId}`);
    return res.data;
  },
  getByCustomer: async (customerId: string): Promise<Order[]> => {
    const res = await apiClient.get<Order[]>(`/api/orders/customer/${customerId}`);
    return res.data;
  },
  getByRestaurant: async (restaurantId: string, status?: OrderStatus): Promise<Order[]> => {
    const params = status ? { status } : {};
    const res = await apiClient.get<Order[]>(`/api/orders/restaurant/${restaurantId}`, { params });
    return res.data;
  },
  acceptOrder: async (orderId: string): Promise<Order> => {
    const res = await apiClient.post<Order>(`/api/orders/${orderId}/accept`);
    return res.data;
  },
  rejectOrder: async (orderId: string): Promise<Order> => {
    const res = await apiClient.post<Order>(`/api/orders/${orderId}/reject`);
    return res.data;
  },
  payOrder: async (orderId: string): Promise<Order> => {
    const res = await apiClient.post<Order>(`/api/orders/${orderId}/pay`);
    return res.data;
  },
  startPreparation: async (orderId: string): Promise<Order> => {
    const res = await apiClient.post<Order>(`/api/orders/${orderId}/start-prep`);
    return res.data;
  },
  markReady: async (orderId: string): Promise<Order> => {
    const res = await apiClient.post<Order>(`/api/orders/${orderId}/ready`);
    return res.data;
  },
  customerArrived: async (orderId: string): Promise<Order> => {
    const res = await apiClient.post<Order>(`/api/orders/${orderId}/arrive`);
    return res.data;
  },
  completeOrder: async (orderId: string): Promise<Order> => {
    const res = await apiClient.post<Order>(`/api/orders/${orderId}/complete`);
    return res.data;
  },
  cancelOrder: async (orderId: string): Promise<Order> => {
    const res = await apiClient.post<Order>(`/api/orders/${orderId}/cancel`);
    return res.data;
  },
};
