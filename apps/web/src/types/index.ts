export type Role = 'ADMIN' | 'MANAGER' | 'STAFF';
export type ItemStatus = 'IN_STOCK' | 'LOW_STOCK' | 'ORDERED' | 'DISCONTINUED';

export interface User { id: string; email: string; name: string; role: Role; createdAt: string; }
export interface Session { user: User; accessToken: string; }
export interface Category { id: string; name: string; description?: string; color: string; _count?: { items: number }; }
export interface Supplier { id: string; name: string; email?: string; phone?: string; address?: string; website?: string; notes?: string; _count?: { items: number }; }
export interface InventoryItem {
  id: string; name: string; description?: string; sku?: string;
  quantity: number; minQuantity: number; maxQuantity?: number; unit: string;
  price?: number; cost?: number; status: ItemStatus; location?: string; tags: string[];
  categoryId?: string; supplierId?: string; category?: Category; supplier?: Supplier;
  createdAt: string; updatedAt: string;
}
export interface AuditLog {
  id: string; userId: string; itemId?: string; action: string; details?: string;
  oldValue?: string; newValue?: string; createdAt: string;
  user?: { name: string; email: string }; item?: { name: string; sku?: string };
}
export interface DashboardStats {
  totals: { items: number; categories: number; suppliers: number; users: number };
  statusBreakdown: { inStock: number; lowStock: number; ordered: number; discontinued: number };
  totalInventoryValue: number;
  lowStockAlerts: InventoryItem[];
  recentActivity: AuditLog[];
  topCategories: (Category & { _count: { items: number } })[];
}
