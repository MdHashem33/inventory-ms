import { getServerSession } from '@/lib/auth/session.server';
import { auditApi } from '@/lib/api/audit';
import { redirect } from 'next/navigation';

export const metadata = { title: 'Audit Log | Inventory MS' };

export default async function AuditPage() {
  const session = await getServerSession();
  if (session?.user.role === 'STAFF') redirect('/dashboard');
  const logs = await auditApi.getAll(session!.accessToken).catch(() => []);

  const ACTION_COLORS: Record<string, string> = {
    CREATE: 'bg-green-100 text-green-700', UPDATE: 'bg-blue-100 text-blue-700',
    DELETE: 'bg-red-100 text-red-700', QUANTITY_UPDATE: 'bg-yellow-100 text-yellow-700',
    STATUS_CHANGE: 'bg-purple-100 text-purple-700', BULK_STATUS: 'bg-orange-100 text-orange-700',
  };

  return (
    <div className="space-y-4">
      <div><h1 className="text-2xl font-bold">Audit Log</h1><p className="text-sm text-muted-foreground">All inventory activity</p></div>
      <div className="bg-white border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="text-left p-3 font-medium">Action</th>
              <th className="text-left p-3 font-medium">User</th>
              <th className="text-left p-3 font-medium hidden md:table-cell">Item</th>
              <th className="text-left p-3 font-medium hidden lg:table-cell">Details</th>
              <th className="text-right p-3 font-medium">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {logs.map((log: any) => (
              <tr key={log.id} className="hover:bg-slate-50">
                <td className="p-3"><span className={`px-2 py-0.5 rounded text-xs font-medium ${ACTION_COLORS[log.action] || 'bg-gray-100 text-gray-700'}`}>{log.action}</span></td>
                <td className="p-3"><p className="font-medium">{log.user?.name}</p><p className="text-xs text-muted-foreground">{log.user?.email}</p></td>
                <td className="p-3 hidden md:table-cell">{log.item ? <p className="font-medium">{log.item.name}</p> : <span className="text-muted-foreground">—</span>}</td>
                <td className="p-3 hidden lg:table-cell text-muted-foreground max-w-xs truncate">{log.details || '—'}</td>
                <td className="p-3 text-right text-muted-foreground whitespace-nowrap">{new Date(log.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
