'use client';

import { DashboardStats, InventoryItem, AuditLog } from '@/types';
import { Package, Tag, Truck, Users, AlertTriangle, TrendingUp } from 'lucide-react';
import { STATUS_COLORS, STATUS_LABELS } from '@/lib/utils';

export function DashboardClient({ stats }: { stats: DashboardStats | null }) {
  if (!stats) return <div className="text-center py-20 text-muted-foreground">Failed to load dashboard data.</div>;

  const statCards = [
    { label: 'Total Items', value: stats.totals.items, icon: Package, color: 'text-blue-600 bg-blue-50' },
    { label: 'Categories', value: stats.totals.categories, icon: Tag, color: 'text-purple-600 bg-purple-50' },
    { label: 'Suppliers', value: stats.totals.suppliers, icon: Truck, color: 'text-orange-600 bg-orange-50' },
    { label: 'Team Members', value: stats.totals.users, icon: Users, color: 'text-green-600 bg-green-50' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground text-sm">Overview of your inventory</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(card => (
          <div key={card.label} className="bg-white rounded-xl p-4 border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{card.label}</p>
                <p className="text-2xl font-bold mt-1">{card.value}</p>
              </div>
              <div className={`p-3 rounded-lg ${card.color}`}>
                <card.icon className="h-5 w-5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Status Breakdown */}
        <div className="bg-white rounded-xl p-4 border">
          <h2 className="font-semibold mb-3">Stock Status</h2>
          <div className="space-y-2">
            {Object.entries(stats.statusBreakdown).map(([key, val]) => {
              const statusKey = key.replace(/([A-Z])/g, '_$1').toUpperCase().replace(/^_/, '');
              const label = STATUS_LABELS[statusKey] || key;
              const color = STATUS_COLORS[statusKey] || 'bg-gray-100 text-gray-700';
              const total = stats.totals.items || 1;
              return (
                <div key={key} className="flex items-center justify-between">
                  <span className={`text-xs px-2 py-0.5 rounded font-medium ${color}`}>{label}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 bg-slate-100 rounded-full h-1.5">
                      <div className="bg-primary h-1.5 rounded-full" style={{ width: `${(val / total) * 100}%` }} />
                    </div>
                    <span className="text-sm font-medium w-6 text-right">{val}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-white rounded-xl p-4 border">
          <h2 className="font-semibold mb-3 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-yellow-500" /> Low Stock Alerts
          </h2>
          {stats.lowStockAlerts.length === 0 ? (
            <p className="text-sm text-muted-foreground">All items well stocked!</p>
          ) : (
            <div className="space-y-2">
              {stats.lowStockAlerts.slice(0, 4).map((item: InventoryItem) => (
                <div key={item.id} className="flex items-center justify-between text-sm">
                  <span className="truncate font-medium">{item.name}</span>
                  <span className={`ml-2 px-1.5 py-0.5 rounded text-xs font-medium shrink-0 ${STATUS_COLORS[item.status]}`}>{item.quantity} {item.unit}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Categories */}
        <div className="bg-white rounded-xl p-4 border">
          <h2 className="font-semibold mb-3 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" /> Top Categories
          </h2>
          <div className="space-y-2">
            {stats.topCategories.slice(0, 5).map((cat: any) => (
              <div key={cat.id} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                  <span className="truncate">{cat.name}</span>
                </div>
                <span className="text-muted-foreground">{cat._count.items} items</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl p-4 border">
        <h2 className="font-semibold mb-3">Recent Activity</h2>
        <div className="space-y-2">
          {stats.recentActivity.slice(0, 6).map((log: AuditLog) => (
            <div key={log.id} className="flex items-start gap-3 text-sm py-2 border-b last:border-0">
              <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold shrink-0 mt-0.5">
                {log.user?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p><span className="font-medium">{log.user?.name}</span> · <span className="text-xs font-mono bg-slate-100 px-1 rounded">{log.action}</span></p>
                <p className="text-muted-foreground text-xs truncate">{log.details}</p>
              </div>
              <span className="text-xs text-muted-foreground shrink-0">{new Date(log.createdAt).toLocaleDateString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
