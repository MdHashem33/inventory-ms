'use client';

import { useState } from 'react';
import { User } from '@/types';
import { usersApi } from '@/lib/api/users';
import { ROLE_COLORS } from '@/lib/utils';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, Loader2 } from 'lucide-react';

const empty = { name: '', email: '', password: '', role: 'STAFF' as any };

export function UsersClient({ initialUsers, token }: { initialUsers: User[]; token: string; }) {
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editing) {
        const { password, ...data } = form;
        const updated = await usersApi.update(editing.id, data, token);
        setUsers(prev => prev.map(u => u.id === editing.id ? { ...u, ...updated } : u));
        toast.success('User updated');
      } else {
        const created = await usersApi.create(form, token);
        setUsers(prev => [...prev, created]);
        toast.success('User created');
      }
      setShowForm(false); setEditing(null); setForm(empty);
    } catch (e: any) { toast.error(e.message); }
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this user?')) return;
    try {
      await usersApi.delete(id, token);
      setUsers(prev => prev.filter(u => u.id !== id));
      toast.success('User deleted');
    } catch (e: any) { toast.error(e.message); }
  };

  const inp = 'w-full border rounded-lg px-3 py-2 text-sm';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Team Members</h1><p className="text-sm text-muted-foreground">{users.length} users</p></div>
        <button onClick={() => { setShowForm(true); setEditing(null); setForm(empty); }}
          className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90">
          <Plus className="h-4 w-4" /> Add User
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white border rounded-xl p-4 space-y-3">
          <h3 className="font-semibold">{editing ? 'Edit User' : 'New User'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium block mb-1">Name *</label>
              <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required className={inp} />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Email *</label>
              <input value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} type="email" required className={inp} />
            </div>
            {!editing && (
              <div>
                <label className="text-sm font-medium block mb-1">Password *</label>
                <input value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} type="password" required minLength={8} className={inp} placeholder="Min 8 characters" />
              </div>
            )}
            <div>
              <label className="text-sm font-medium block mb-1">Role</label>
              <select value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value as any }))} className={inp}>
                <option value="STAFF">Staff</option>
                <option value="MANAGER">Manager</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={loading} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50 flex items-center gap-2">
              {loading && <Loader2 className="h-3 w-3 animate-spin" />}{editing ? 'Save' : 'Create'}
            </button>
            <button type="button" onClick={() => { setShowForm(false); setEditing(null); }} className="px-4 py-2 border rounded-lg text-sm">Cancel</button>
          </div>
        </form>
      )}

      <div className="bg-white border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="text-left p-3 font-medium">User</th>
              <th className="text-left p-3 font-medium">Role</th>
              <th className="text-left p-3 font-medium hidden md:table-cell">Joined</th>
              <th className="text-right p-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {users.map(u => (
              <tr key={u.id} className="hover:bg-slate-50">
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">{u.name.charAt(0)}</div>
                    <div><p className="font-medium">{u.name}</p><p className="text-xs text-muted-foreground">{u.email}</p></div>
                  </div>
                </td>
                <td className="p-3"><span className={`px-2 py-0.5 rounded text-xs font-medium ${ROLE_COLORS[u.role]}`}>{u.role}</span></td>
                <td className="p-3 text-muted-foreground hidden md:table-cell">{new Date(u.createdAt).toLocaleDateString()}</td>
                <td className="p-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button onClick={() => { setEditing(u); setForm({ name: u.name, email: u.email, password: '', role: u.role }); setShowForm(true); }}
                      className="p-1.5 rounded hover:bg-slate-100 text-muted-foreground"><Edit className="h-3.5 w-3.5" /></button>
                    <button onClick={() => handleDelete(u.id)} className="p-1.5 rounded hover:bg-red-50 text-muted-foreground hover:text-red-500"><Trash2 className="h-3.5 w-3.5" /></button>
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
