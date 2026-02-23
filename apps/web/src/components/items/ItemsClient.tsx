'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { InventoryItem, Category, User, ItemStatus } from '@/types';
import { itemsApi } from '@/lib/api/items';
import { STATUS_COLORS, STATUS_LABELS } from '@/lib/utils';
import { toast } from 'sonner';
import { Plus, Search, Filter, Edit, Trash2, TrendingDown, Package } from 'lucide-react';
import Link from 'next/link';

const STATUSES: ItemStatus[] = ['IN_STOCK', 'LOW_STOCK', 'ORDERED', 'DISCONTINUED'];

export function ItemsClient({ initialItems, categories, user, token }: { initialItems: InventoryItem[]; categories: Category[]; user: User; token: string; }) {
  const router = useRouter();
  const [items, setItems] = useState<InventoryItem[]>(initialItems);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const canEdit = user.role === 'ADMIN' || user.role === 'MANAGER';
  const canDelete = user.role === 'ADMIN';

  const filtered = items.filter(item => {
    const matchSearch = !search || item.name.toLowerCase().includes(search.toLowerCase()) || item.sku?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter || item.status === statusFilter;
    const matchCat = !categoryFilter || item.categoryId === categoryFilter;
    return matchSearch && matchStatus && matchCat;
  });

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this item?')) return;
    try {
      await itemsApi.delete(id, token);
      setItems(prev => prev.filter(i => i.id !== id));
      toast.success('Item deleted');
    } catch (e: any) { toast.error(e.message); }
  };

  const handleBulkStatus = async (status: ItemStatus) => {
    if (!selected.length) return;
    setLoading(true);
    try {
      await itemsApi.bulkStatus({ ids: selected, status }, token);
      setItems(prev => prev.map(i => selected.includes(i.id) ? { ...i, status } : i));
      setSelected([]);
      toast.success(`Updated ${selected.length} items to ${STATUS_LABELS[status]}`);
    } catch (e: any) { toast.error(e.message); }
    setLoading(false);
  };

  const toggleSelect = (id: string) => setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Inventory</h1>
          <p className="text-sm text-muted-foreground">{filtered.length} items</p>
        </div>
        {canEdit && (
          <Link href="/items/new" className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90">
            <Plus className="h-4 w-4" /> Add Item
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white border rounded-xl p-3 flex flex-wrap gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search items, SKU..." className="flex-1 text-sm outline-none" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="text-sm border rounded-lg px-2 py-1">
          <option value="">All Statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </select>
        <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="text-sm border rounded-lg px-2 py-1">
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {/* Bulk Actions */}
      {selected.length > 0 && canEdit && (
        <div className="bg-primary/5 border border-primary/20 rounded-lg p-3 flex items-center gap-3">
          <span className="text-sm font-medium">{selected.length} selected</span>
          <span className="text-muted-foreground">·</span>
          <span className="text-sm">Bulk update to:</span>
          {STATUSES.map(s => (
            <button key={s} onClick={() => handleBulkStatus(s)} disabled={loading}
              className={`text-xs px-2 py-1 rounded font-medium ${STATUS_COLORS[s]} hover:opacity-80`}>
              {STATUS_LABELS[s]}
            </button>
          ))}
          <button onClick={() => setSelected([])} className="ml-auto text-sm text-muted-foreground hover:text-foreground">Clear</button>
        </div>
      )}

      {/* Table */}
      <div className="bg-white border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b">
            <tr>
              {canEdit && <th className="w-10 p-3"><input type="checkbox" onChange={e => setSelected(e.target.checked ? filtered.map(i => i.id) : [])} /></th>}
              <th className="text-left p-3 font-medium">Item</th>
              <th className="text-left p-3 font-medium hidden md:table-cell">Category</th>
              <th className="text-left p-3 font-medium">Status</th>
              <th className="text-right p-3 font-medium">Qty</th>
              <th className="text-right p-3 font-medium hidden lg:table-cell">Price</th>
              <th className="text-right p-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtered.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-12 text-muted-foreground"><Package className="h-8 w-8 mx-auto mb-2 opacity-30" /><p>No items found</p></td></tr>
            ) : filtered.map(item => (
              <tr key={item.id} className="hover:bg-slate-50">
                {canEdit && <td className="p-3"><input type="checkbox" checked={selected.includes(item.id)} onChange={() => toggleSelect(item.id)} /></td>}
                <td className="p-3">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    {item.sku && <p className="text-xs text-muted-foreground">{item.sku}</p>}
                    {item.location && <p className="text-xs text-muted-foreground">{item.location}</p>}
                  </div>
                </td>
                <td className="p-3 hidden md:table-cell">
                  {item.category ? (
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.category.color }} />
                      {item.category.name}
                    </span>
                  ) : <span className="text-muted-foreground">—</span>}
                </td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${STATUS_COLORS[item.status]}`}>{STATUS_LABELS[item.status]}</span>
                </td>
                <td className="p-3 text-right">
                  <span className={item.quantity <= item.minQuantity ? 'text-yellow-600 font-semibold' : ''}>{item.quantity} {item.unit}</span>
                  {item.quantity <= item.minQuantity && <TrendingDown className="h-3 w-3 text-yellow-500 inline ml-1" />}
                </td>
                <td className="p-3 text-right hidden lg:table-cell">{item.price ? `$${item.price.toFixed(2)}` : '—'}</td>
                <td className="p-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    {canEdit && (
                      <Link href={`/items/${item.id}/edit`} className="p-1.5 rounded hover:bg-slate-100 text-muted-foreground">
                        <Edit className="h-3.5 w-3.5" />
                      </Link>
                    )}
                    {canDelete && (
                      <button onClick={() => handleDelete(item.id)} className="p-1.5 rounded hover:bg-red-50 text-muted-foreground hover:text-red-500">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
