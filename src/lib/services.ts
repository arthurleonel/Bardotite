const API_URL = ""; // Relative to origin

// Helper for authorized fetches
const apiFetch = async (endpoint: string, options: RequestInit = {}) => {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
  if (response.status === 401) {
    localStorage.removeItem('token');
    window.location.href = '/login';
    throw new Error('Não autorizado');
  }
  if (!response.ok) {
    let errorMessage = 'Erro na requisição';
    try {
      const error = await response.json();
      errorMessage = error.message || error.error || errorMessage;
    } catch (e) {
      // Body not JSON
    }
    throw new Error(errorMessage);
  }
  if (response.status === 204) {
    return null;
  }
  const text = await response.text();
  return text ? JSON.parse(text) : null;
};

export interface User {
  id: number;
  username: string;
  name: string;
  role: 'admin' | 'user';
}

export interface Product {
  id?: number;
  code: string;
  name: string;
  type: 'unit' | 'dose';
  stockQuantity: number;
  minStock: number;
  costPrice: number;
  sellPrice: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface InventoryLog {
  id?: number;
  productId: number;
  productName: string;
  type: 'entry' | 'exit' | 'count' | 'sale';
  quantity: number;
  reason: string;
  costPrice: number;
  sellPrice: number;
  totalValue: number;
  totalProfit: number;
  createdAt?: any; // Will be string from API, but keeping flexible
}

// Helper to convert Date-like objects from API
const fixDates = (item: any) => {
  if (item.createdAt) {
    const date = new Date(item.createdAt);
    return { ...item, createdAt: { toDate: () => date } }; // Mocking Firebase Timestamp for compat
  }
  return item;
};

export const AuthService = {
  async login(username: string, password: string): Promise<{ token: string, user: User }> {
    return apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });
  },
  async createUser(userData: any): Promise<User> {
    return apiFetch('/api/users', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  },
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  },
  getCurrentUser(): User | null {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }
};

export const ProductService = {
  async getAll(): Promise<Product[]> {
    return apiFetch('/api/products');
  },
  async add(product: Omit<Product, 'id'>) {
    return apiFetch('/api/products', {
      method: 'POST',
      body: JSON.stringify(product)
    });
  },
  async update(id: number | string, updates: Partial<Product>) {
    return apiFetch(`/api/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
  },
  async delete(id: number | string) {
    return apiFetch(`/api/products/${id}`, {
      method: 'DELETE'
    });
  }
};

export const InventoryService = {
  async log(log: any) {
    return apiFetch('/api/inventory/logs', {
      method: 'POST',
      body: JSON.stringify(log)
    });
  },
  async getLogs(limit: number = 100): Promise<InventoryLog[]> {
    const logs = await apiFetch(`/api/inventory/logs?limit=${limit}`);
    return logs.map(fixDates);
  }
};

export interface SaleItem {
  id: number;
  saleId: number;
  productId: number;
  name: string;
  quantity: number;
  priceAtSale: number;
  costAtSale: number;
  type: 'unit' | 'dose';
}

export interface Sale {
  id?: number;
  items: SaleItem[];
  totalAmount: number;
  totalCost: number;
  totalProfit: number;
  paymentMethod: string;
  createdAt?: any;
}

export interface InventoryLog {
  id?: number;
  productId: number;
  productName: string;
  type: 'entry' | 'exit' | 'count' | 'sale';
  quantity: number;
  reason: string;
  costPrice: number;
  sellPrice: number;
  totalValue: number;
  totalProfit: number;
  createdAt?: any; 
  previousStock?: number; // Added for compatibility
  newStock?: number;      // Added for compatibility
}

// Sale service backend implementation
export const SaleService = {
  async add(sale: Omit<Sale, 'id'>) {
    return apiFetch('/api/sales', {
      method: 'POST',
      body: JSON.stringify(sale)
    });
  },
  async getRecent(days: number = 7): Promise<Sale[]> {
    // For simplicity, we can fetch all and filter or add an endpoint. 
    // I'll add a simple filter on return for now if needed, 
    // but the Reports.tsx uses logs anyway for most things.
    const logs = await InventoryService.getLogs(500);
    return logs.filter(l => l.type === 'sale' || l.type === 'exit') as any;
  }
};

export const SystemService = {
  async resetSystem(): Promise<{ success: boolean; message: string }> {
    return apiFetch('/api/system/reset', {
      method: 'POST'
    });
  }
};
