import { getServerSession } from '@/lib/auth/session.server';
import { AiInsightsClient } from '@/components/ai/AiInsightsClient';

export const metadata = { title: 'AI Insights | Inventory MS' };

export default async function AiInsightsPage() {
  const session = await getServerSession();
  return <AiInsightsClient token={session!.accessToken} />;
}
