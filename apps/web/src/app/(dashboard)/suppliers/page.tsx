import { getServerSession } from '@/lib/auth/session.server';
import { suppliersApi } from '@/lib/api/suppliers';
import { SuppliersClient } from '@/components/suppliers/SuppliersClient';

export const metadata = { title: 'Suppliers | Inventory MS' };

export default async function SuppliersPage() {
  const session = await getServerSession();
  const suppliers = await suppliersApi.getAll(session!.accessToken).catch(() => []);
  return <SuppliersClient initialSuppliers={suppliers} user={session!.user} token={session!.accessToken} />;
}
