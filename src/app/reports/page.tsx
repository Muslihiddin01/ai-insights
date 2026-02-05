'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { FileBarChart, Download, Brain, Loader2 } from 'lucide-react';
import { mockItems, mockForecasts, mockBatches, mockTransactions } from '@/lib/mock-data';
import { formatKZT, formatDate, daysUntil, getExpiryStatus, categoryLabel, trendLabel } from '@/lib/format';

export default function ReportsPage() {
  const [aiPlan, setAiPlan] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  // Purchase recommendations
  const purchaseRecs = mockForecasts
    .map(f => {
      const item = mockItems.find(i => i.id === f.item_id);
      if (!item) return null;
      const daysLeft = daysUntil(f.predicted_stockout_date);
      const urgency = daysLeft <= 7 ? 'critical' : daysLeft <= 14 ? 'high' : daysLeft <= 21 ? 'medium' : 'low';
      return {
        item, forecast: f, daysLeft, urgency,
        estimatedCost: f.recommended_order_qty * item.avg_price_kzt,
      };
    })
    .filter(Boolean)
    .sort((a, b) => a!.daysLeft - b!.daysLeft) as Array<{
      item: typeof mockItems[0]; forecast: typeof mockForecasts[0];
      daysLeft: number; urgency: string; estimatedCost: number;
    }>;

  const totalBudget = purchaseRecs.reduce((s, r) => s + r.estimatedCost, 0);
  const urgentCount = purchaseRecs.filter(r => r.urgency === 'critical' || r.urgency === 'high').length;

  // Expiry report
  const expiryReport = mockBatches
    .filter(b => b.status === 'active')
    .map(b => {
      const item = mockItems.find(i => i.id === b.item_id);
      const daysLeft = daysUntil(b.expiry_date);
      return { batch: b, item: item!, daysLeft };
    })
    .filter(r => r.daysLeft <= 90)
    .sort((a, b) => a.daysLeft - b.daysLeft);

  // Waste report
  const disposals = mockTransactions.filter(t => t.type === 'disposal');
  const totalWaste = disposals.reduce((sum, t) => {
    const item = mockItems.find(i => i.id === t.item_id);
    return sum + Math.abs(t.quantity) * (item?.avg_price_kzt || 0);
  }, 0);

  async function requestAiPurchasePlan() {
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai/purchase-plan', { method: 'POST' });
      const data = await res.json();
      setAiPlan(data.error ? 'Ошибка: ' + data.error : data.plan);
    } catch {
      setAiPlan('Не удалось получить AI-план. Проверьте API ключ.');
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Отчёты</h1>
          <p className="text-muted-foreground">Рекомендации по закупкам, сроки годности, потери</p>
        </div>
      </div>

      <Tabs defaultValue="purchase">
        <TabsList>
          <TabsTrigger value="purchase">Закупки</TabsTrigger>
          <TabsTrigger value="expiry">Сроки годности</TabsTrigger>
          <TabsTrigger value="waste">Потери</TabsTrigger>
        </TabsList>

        {/* Purchase Recommendations */}
        <TabsContent value="purchase" className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">Бюджет закупки</p>
                <p className="text-2xl font-bold">{formatKZT(totalBudget)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">Срочных позиций</p>
                <p className="text-2xl font-bold text-red-600">{urgentCount}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">Всего к заказу</p>
                <p className="text-2xl font-bold">{purchaseRecs.length}</p>
              </CardContent>
            </Card>
          </div>

          <div className="flex gap-2">
            <Button onClick={requestAiPurchasePlan} disabled={aiLoading} className="gap-2">
              {aiLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Brain className="h-4 w-4" />}
              AI План закупок
            </Button>
          </div>

          {aiPlan && (
            <Card className="border-blue-200 bg-blue-50">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm text-blue-800">
                  <Brain className="h-4 w-4" /> AI План закупок (Gemini)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="whitespace-pre-wrap text-sm text-blue-900">{aiPlan}</div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Позиция</TableHead>
                    <TableHead>Категория</TableHead>
                    <TableHead className="text-center">Срочность</TableHead>
                    <TableHead className="text-right">Запас (дн.)</TableHead>
                    <TableHead className="text-right">Заказать</TableHead>
                    <TableHead className="text-right">Стоимость</TableHead>
                    <TableHead>Тренд</TableHead>
                    <TableHead className="text-center">Достоверность</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {purchaseRecs.map(({ item, forecast, daysLeft, urgency, estimatedCost }) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.name_ru}</TableCell>
                      <TableCell><Badge variant="outline">{categoryLabel(item.category)}</Badge></TableCell>
                      <TableCell className="text-center">
                        <Badge variant={urgency === 'critical' ? 'destructive' : urgency === 'high' ? 'default' : 'secondary'}>
                          {urgency === 'critical' ? 'Критично' : urgency === 'high' ? 'Высокая' : urgency === 'medium' ? 'Средняя' : 'Низкая'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className={daysLeft <= 7 ? 'font-bold text-red-600' : daysLeft <= 14 ? 'text-orange-600' : ''}>
                          {daysLeft}
                        </span>
                      </TableCell>
                      <TableCell className="text-right font-medium">{forecast.recommended_order_qty} {item.unit}</TableCell>
                      <TableCell className="text-right">{formatKZT(estimatedCost)}</TableCell>
                      <TableCell>
                        <span className={
                          forecast.trend_direction === 'increasing' ? 'text-red-600' :
                          forecast.trend_direction === 'decreasing' ? 'text-green-600' : ''
                        }>
                          {trendLabel(forecast.trend_direction)} ({forecast.trend_pct_change}%)
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline">{forecast.confidence === 'high' ? 'Высокая' : forecast.confidence === 'medium' ? 'Средняя' : 'Низкая'}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Expiry Report */}
        <TabsContent value="expiry" className="mt-4 space-y-4">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Позиция</TableHead>
                    <TableHead>Партия</TableHead>
                    <TableHead className="text-right">Остаток</TableHead>
                    <TableHead>Годен до</TableHead>
                    <TableHead className="text-center">Дней</TableHead>
                    <TableHead className="text-center">Статус</TableHead>
                    <TableHead>Рекомендация</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {expiryReport.map(({ batch, item, daysLeft }) => {
                    const status = getExpiryStatus(daysLeft);
                    const action = daysLeft <= 7 ? 'Срочно использовать или утилизировать' :
                      daysLeft <= 14 ? 'Использовать в первую очередь (FEFO)' :
                      daysLeft <= 30 ? 'Приоритетное использование' : 'Мониторинг';
                    return (
                      <TableRow key={batch.id}>
                        <TableCell className="font-medium">{item.name_ru}</TableCell>
                        <TableCell className="font-mono text-xs">{batch.batch_number}</TableCell>
                        <TableCell className="text-right">{batch.quantity_remaining} {item.unit}</TableCell>
                        <TableCell>{formatDate(batch.expiry_date)}</TableCell>
                        <TableCell className="text-center">
                          <Badge variant={status === 'critical' ? 'destructive' : status === 'warning' ? 'default' : 'secondary'}>
                            {daysLeft}д
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          <span className={`inline-block h-3 w-3 rounded-full ${
                            status === 'critical' ? 'bg-red-500' : status === 'warning' ? 'bg-yellow-500' : 'bg-green-500'
                          }`} />
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{action}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Waste Report */}
        <TabsContent value="waste" className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">Общие потери от списания</p>
                <p className="text-3xl font-bold text-red-600">{formatKZT(totalWaste)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">Количество списаний</p>
                <p className="text-3xl font-bold">{disposals.length}</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Дата</TableHead>
                    <TableHead>Позиция</TableHead>
                    <TableHead className="text-right">Кол-во</TableHead>
                    <TableHead className="text-right">Потери</TableHead>
                    <TableHead>Причина</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {disposals.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                        Нет данных о списаниях
                      </TableCell>
                    </TableRow>
                  ) : (
                    disposals.map(txn => {
                      const item = mockItems.find(i => i.id === txn.item_id);
                      const loss = Math.abs(txn.quantity) * (item?.avg_price_kzt || 0);
                      return (
                        <TableRow key={txn.id}>
                          <TableCell>{formatDate(txn.transaction_date)}</TableCell>
                          <TableCell className="font-medium">{item?.name_ru}</TableCell>
                          <TableCell className="text-right text-red-600">{txn.quantity}</TableCell>
                          <TableCell className="text-right font-medium text-red-600">{formatKZT(loss)}</TableCell>
                          <TableCell className="text-muted-foreground">{txn.reason}</TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
