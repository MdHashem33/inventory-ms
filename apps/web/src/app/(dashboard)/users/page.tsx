import { getServerSession } from '@/lib/auth/session.server';
import { usersApi } from '@/lib/api/users';
import { UsersClient } from '@/components/users/UsersClient';
import { redirect } from 'next/navigation';

export const metadata = { title: 'Users | Inventory MS' };

export default async function UsersPage() {
  const session = await getServerSession();
  if (session?.user.role !== 'ADMIN') redirect('/dashboard');
  const users = await usersApi.getAll(session!.accessToken).catch(() => []);
  return <UsersClient initialUsers={users} token={session!.accessToken} />;
}
