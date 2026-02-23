'use client';

import { useState } from 'react';
import { aiApi } from '@/lib/api/ai';
import { Sparkles, TrendingUp, ShoppingCart, Loader2, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

export function AiInsightsClient({ token }: { token: string }) {
  const [insights, setInsights] = useState<any>(null);
  const [restock, setRestock] = useState<any>(null);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [loadingRestock, setLoadingRestock] = useState(false);

  const fetchInsights = async () => {
    setLoadingInsights(true);
    try {
      const data = await aiApi.getInsights(token);
      setInsights(data);
    } catch (e: any) { toast.error(e.message || 'Failed to get insights'); }
    setLoadingInsights(false);
  };

  const fetchRestock = async () => {
    setLoadingRestock(true);
    try {
      const data = await aiApi.getRestock(token);
      setRestock(data);
    } catch (e: any) { toast.error(e.message || 'Failed to get restock suggestions'); }
    setLoadingRestock(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><Sparkles className="h-6 w-6 text-primary" /> AI Insights</h1>
        <p className="text-sm text-muted-foreground">AI-powered inventory analysis and recommendations</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Inventory Insights */}
        <div className="bg-white border rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold flex items-center gap-2"><TrendingUp className="h-4 w-4 text-primary" /> Inventory Analysis</h2>
            <button onClick={fetchInsights} disabled={loadingInsights}
              className="flex items-center gap-2 text-sm bg-primary/10 text-primary px-3 py-1.5 rounded-lg hover:bg-primary/20 disabled:opacity-50">
              {loadingInsights ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
              {insights ? 'Refresh' : 'Analyze'}
            </button>
          </div>

          {!insights && !loadingInsights && (
            <div className="text-center py-8 text-muted-foreground">
              <Sparkles className="h-10 w-10 mx-auto mb-3 opacity-20" />
              <p className="text-sm">Click Analyze to get AI-powered insights about your inventory</p>
            </div>
          )}

          {loadingInsights && (
            <div className="text-center py-8">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-3 text-primary" />
              <p className="text-sm text-muted-foreground">Analyzing your inventory...</p>
            </div>
          )}

          {insights && !loadingInsights && (
            <div className="space-y-4">
              {insights.summary && (
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="bg-slate-50 rounded-lg p-3">
                    <p className="text-muted-foreground">Total Items</p>
                    <p className="text-xl font-bold">{insights.summary.totalItems}</p>
                  </div>
                  <div className="bg-yellow-50 rounded-lg p-3">
                    <p className="text-muted-foreground">Low Stock</p>
                    <p className="text-xl font-bold text-yellow-600">{insights.summary.lowStockCount}</p>
                  </div>
                  <div className="bg-green-50 rounded-lg p-3 col-span-2">
                    <p className="text-muted-foreground">Inventory Value</p>
                    <p className="text-xl font-bold text-green-600">${insights.summary.totalValue?.toFixed(2)}</p>
                  </div>
                </div>
              )}
              <div className="bg-primary/5 rounded-lg p-4">
                <p className="text-xs font-semibold text-primary mb-2 uppercase tracking-wide">AI Analysis</p>
                <p className="text-sm whitespace-pre-wrap leading-relaxed">{insights.insights}</p>
              </div>
            </div>
          )}
        </div>

        {/* Restock Suggestions */}
        <div className="bg-white border rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold flex items-center gap-2"><ShoppingCart className="h-4 w-4 text-orange-500" /> Restock Suggestions</h2>
            <button onClick={fetchRestock} disabled={loadingRestock}
              className="flex items-center gap-2 text-sm bg-orange-500/10 text-orange-600 px-3 py-1.5 rounded-lg hover:bg-orange-500/20 disabled:opacity-50">
              {loadingRestock ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
              {restock ? 'Refresh' : 'Get Suggestions'}
            </button>
          </div>

          {!restock && !loadingRestock && (
            <div className="text-center py-8 text-muted-foreground">
              <ShoppingCart className="h-10 w-10 mx-auto mb-3 opacity-20" />
              <p className="text-sm">Get AI recommendations for items that need restocking</p>
            </div>
          )}

          {loadingRestock && (
            <div className="text-center py-8">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-3 text-orange-500" />
              <p className="text-sm text-muted-foreground">Generating restock plan...</p>
            </div>
          )}

          {restock && !loadingRestock && (
            <div className="space-y-3">
              {restock.items?.length > 0 && (
                <div className="space-y-2">
                  {restock.items.map((item: any) => (
                    <div key={item.id} className="flex items-center justify-between text-sm border rounded-lg p-2">
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-xs text-muted-foreground">{item.supplier?.name || 'No supplier'}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">Current / Min</p>
                        <p className="font-medium text-yellow-600">{item.quantity} / {item.minQuantity}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="bg-orange-500/5 rounded-lg p-4">
                <p className="text-xs font-semibold text-orange-600 mb-2 uppercase tracking-wide">AI Recommendations</p>
                <p className="text-sm whitespace-pre-wrap leading-relaxed">{restock.suggestions}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
