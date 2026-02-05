'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Brain, Loader2, RefreshCw, Sparkles, ShoppingCart, AlertTriangle } from 'lucide-react';
import { getDashboardMetrics } from '@/lib/mock-data';
import { formatKZT } from '@/lib/format';

export default function AIInsightsPage() {
  const [insights, setInsights] = useState<string | null>(null);
  const [purchasePlan, setPurchasePlan] = useState<string | null>(null);
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [purchaseLoading, setPurchaseLoading] = useState(false);

  const metrics = getDashboardMetrics();

  async function loadInsights() {
    setInsightsLoading(true);
    try {
      const res = await fetch('/api/ai/insights', { method: 'POST' });
      const data = await res.json();
      setInsights(data.error ? 'Ошибка: ' + data.error : data.insights);
    } catch {
      setInsights('Не удалось получить анализ. Убедитесь, что GEMINI_API_KEY установлен в .env.local');
    } finally {
      setInsightsLoading(false);
    }
  }

  async function loadPurchasePlan() {
    setPurchaseLoading(true);
    try {
      const res = await fetch('/api/ai/purchase-plan', { method: 'POST' });
      const data = await res.json();
      setPurchasePlan(data.error ? 'Ошибка: ' + data.error : data.plan);
    } catch {
      setPurchasePlan('Не удалось получить план закупок. Проверьте API ключ.');
    } finally {
      setPurchaseLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">AI Аналитика</h1>
        <p className="text-muted-foreground">Интеллектуальный анализ инвентаря на основе Gemini AI</p>
      </div>

      {/* Quick metrics */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-red-600">{metrics.criticalAlerts}</p>
            <p className="text-xs text-muted-foreground">Критических</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-orange-600">{metrics.stockoutRisk}</p>
            <p className="text-xs text-muted-foreground">Риск дефицита</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-yellow-600">{metrics.expiringIn30Days}</p>
            <p className="text-xs text-muted-foreground">Истекает &lt;30д</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold">{formatKZT(metrics.totalValue)}</p>
            <p className="text-xs text-muted-foreground">Стоимость</p>
          </CardContent>
        </Card>
      </div>

      {/* AI Actions */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <Sparkles className="h-5 w-5 text-purple-500" />
                Общий анализ ситуации
              </CardTitle>
              <Badge variant="outline" className="gap-1">
                <Brain className="h-3 w-3" /> Gemini Flash
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-sm text-muted-foreground">
              AI проанализирует текущие запасы, оповещения, прогнозы и даст рекомендации по управлению инвентарём.
            </p>
            <Button onClick={loadInsights} disabled={insightsLoading} className="gap-2">
              {insightsLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Brain className="h-4 w-4" />}
              {insights ? 'Обновить анализ' : 'Запросить анализ'}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <ShoppingCart className="h-5 w-5 text-green-500" />
                AI План закупок
              </CardTitle>
              <Badge variant="outline" className="gap-1">
                <Brain className="h-3 w-3" /> Gemini Flash
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-sm text-muted-foreground">
              AI составит оптимальный план закупок на неделю с приоритетами, бюджетом и рекомендациями по экономии.
            </p>
            <Button onClick={loadPurchasePlan} disabled={purchaseLoading} variant="outline" className="gap-2">
              {purchaseLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShoppingCart className="h-4 w-4" />}
              {purchasePlan ? 'Обновить план' : 'Составить план'}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Results */}
      {insights && (
        <Card className="border-purple-200 bg-purple-50/50">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm text-purple-800">
              <Sparkles className="h-4 w-4" /> Анализ ситуации — Gemini AI
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="whitespace-pre-wrap text-sm text-purple-900 leading-relaxed">{insights}</div>
          </CardContent>
        </Card>
      )}

      {purchasePlan && (
        <Card className="border-green-200 bg-green-50/50">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm text-green-800">
              <ShoppingCart className="h-4 w-4" /> План закупок — Gemini AI
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="whitespace-pre-wrap text-sm text-green-900 leading-relaxed">{purchasePlan}</div>
          </CardContent>
        </Card>
      )}

      {!insights && !purchasePlan && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Brain className="h-16 w-16 text-muted-foreground/20" />
            <p className="mt-4 text-lg font-medium">AI Аналитика</p>
            <p className="mt-1 text-sm text-muted-foreground text-center max-w-md">
              Нажмите кнопку выше, чтобы получить AI-анализ вашего инвентаря.
              Gemini проанализирует текущие данные и предоставит рекомендации.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
