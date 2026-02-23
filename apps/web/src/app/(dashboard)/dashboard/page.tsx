import { getServerSession } from '@/lib/auth/session.server';
import { dashboardApi } from '@/lib/api/dashboard';
import { DashboardClient } from '@/components/dashboard/DashboardClient';

export const metadata = { title: 'Dashboard | Inventory MS' };

export default async function DashboardPage() {
  const session = await getServerSession();
  const stats = await dashboardApi.getStats(session!.accessToken).catch(() => null);
  return <DashboardClient stats={stats} />;
}
