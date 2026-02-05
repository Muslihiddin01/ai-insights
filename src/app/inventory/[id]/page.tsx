'use client';

import { useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  ArrowLeft, TrendingUp, TrendingDown, Minus, Brain,
  Thermometer, Clock, Package, AlertTriangle, Loader2,
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar,
} from 'recharts';
import {
  getItemById, getBatchesForItem, getTransactionsForItem,
  getForecastForItem, getAlertsForItem, getConsumptionDataForChart,
} from '@/lib/mock-data';
import { formatKZT, formatDate, daysUntil, getStockStatus, getExpiryStatus, categoryLabel, trendLabel } from '@/lib/format';

export default function ItemDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [chartPeriod, setChartPeriod] = useState<30 | 60 | 90>(30);

  const item = getItemById(id);
  if (!item) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-lg text-muted-foreground">Позиция не найдена</p>
        <Button className="mt-4" onClick={() => router.push('/inventory')}>Назад к инвентарю</Button>
      </div>
    );
  }

  const batches = getBatchesForItem(id);
  const transactions = getTransactionsForItem(id);
  const forecast = getForecastForItem(id);
  const alerts = getAlertsForItem(id);
  const chartData = getConsumptionDataForChart(id, chartPeriod);
  const status = getStockStatus(item.current_stock, item.min_stock_level);
  const activeBatches = batches.filter(b => b.status === 'active');
  const activeAlerts = alerts.filter(a => !a.is_resolved);

  async function requestAiAnalysis() {
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai/item-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId: id }),
      });
      const data = await res.json();
      if (data.error) {
        setAiAnalysis('Ошибка: ' + data.error);
      } else {
        setAiAnalysis(data.analysis);
      }
    } catch {
      setAiAnalysis('Не удалось получить AI-анализ. Проверьте API ключ.');
    } finally {
      setAiLoading(false);
    }
  }

  const TrendIcon = forecast?.trend_direction === 'increasing' ? TrendingUp :
    forecast?.trend_direction === 'decreasing' ? TrendingDown : Minus;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.push('/inventory')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">{item.name_ru}</h1>
            <Badge variant={status === 'critical' ? 'destructive' : status === 'warning' ? 'default' : 'secondary'}
              className={status === 'healthy' ? 'bg-green-100 text-green-700' : ''}>
              {status === 'critical' ? 'Критично' : status === 'warning' ? 'Низкий' : 'Норма'}
            </Badge>
          </div>
          <p className="mt-1 text-muted-foreground">
            {item.sku} &middot; {categoryLabel(item.category)} &middot; {item.storage_temp}
          </p>
        </div>
        <Button onClick={requestAiAnalysis} disabled={aiLoading} className="gap-2">
          {aiLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Brain className="h-4 w-4" />}
          AI Анализ
        </Button>
      </div>

      {/* AI Analysis */}
      {aiAnalysis && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm text-blue-800">
              <Brain className="h-4 w-4" /> Анализ Gemini AI
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="whitespace-pre-wrap text-sm text-blue-900">{aiAnalysis}</div>
          </CardContent>
        </Card>
      )}

      {/* Active alerts */}
      {activeAlerts.length > 0 && (
        <div className="space-y-2">
          {activeAlerts.map(alert => (
            <div key={alert.id} className={`flex items-start gap-3 rounded-lg border p-3 ${
              alert.severity === 'critical' ? 'border-red-200 bg-red-50' : 'border-yellow-200 bg-yellow-50'
            }`}>
              <AlertTriangle className={`mt-0.5 h-4 w-4 shrink-0 ${
                alert.severity === 'critical' ? 'text-red-600' : 'text-yellow-600'
              }`} />
              <p className={`text-sm ${alert.severity === 'critical' ? 'text-red-900' : 'text-yellow-900'}`}>
                {alert.message}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Key metrics cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Текущий запас</p>
            <p className="text-2xl font-bold">{item.current_stock} <span className="text-sm font-normal text-muted-foreground">{item.unit}</span></p>
            <p className="text-xs text-muted-foreground">Мин: {item.min_stock_level}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Расход / день</p>
            <div className="flex items-center gap-2">
              <p className="text-2xl font-bold">{forecast?.avg_daily_consumption || '-'}</p>
              {forecast && <TrendIcon className={`h-4 w-4 ${
                forecast.trend_direction === 'increasing' ? 'text-red-500' :
                forecast.trend_direction === 'decreasing' ? 'text-green-500' : 'text-muted-foreground'
              }`} />}
            </div>
            {forecast && <p className="text-xs text-muted-foreground">{trendLabel(forecast.trend_direction)} ({forecast.trend_pct_change}%)</p>}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Прогноз дефицита</p>
            <p className="text-2xl font-bold">{forecast ? daysUntil(forecast.predicted_stockout_date) : '-'} <span className="text-sm font-normal text-muted-foreground">дней</span></p>
            {forecast && <p className="text-xs text-muted-foreground">{formatDate(forecast.predicted_stockout_date)}</p>}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Рекомендация к заказу</p>
            <p className="text-2xl font-bold">{forecast?.recommended_order_qty || '-'} <span className="text-sm font-normal text-muted-foreground">{item.unit}</span></p>
            {forecast && <p className="text-xs text-muted-foreground">~{formatKZT(forecast.recommended_order_qty * item.avg_price_kzt)}</p>}
          </CardContent>
        </Card>
      </div>

      {/* Chart + Tabs */}
      <Tabs defaultValue="chart">
        <TabsList>
          <TabsTrigger value="chart">Потребление</TabsTrigger>
          <TabsTrigger value="batches">Партии ({activeBatches.length})</TabsTrigger>
          <TabsTrigger value="transactions">История</TabsTrigger>
        </TabsList>

        <TabsContent value="chart" className="mt-4">
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">График потребления</CardTitle>
                <div className="flex gap-1">
                  {([30, 60, 90] as const).map(d => (
                    <Button key={d} variant={chartPeriod === d ? 'default' : 'outline'} size="sm" onClick={() => setChartPeriod(d)}>
                      {d}д
                    </Button>
                  ))}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={v => v.slice(5)} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip
                      labelFormatter={v => formatDate(v as string)}
                      formatter={(value) => [`${value} ${item.unit}`, 'Расход']}
                    />
                    <Bar dataKey="quantity" fill="hsl(220, 70%, 55%)" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="batches" className="mt-4">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Партия</TableHead>
                    <TableHead>Поставщик</TableHead>
                    <TableHead className="text-right">Получено</TableHead>
                    <TableHead className="text-right">Остаток</TableHead>
                    <TableHead>Годен до</TableHead>
                    <TableHead>Место хранения</TableHead>
                    <TableHead className="text-right">Цена</TableHead>
                    <TableHead className="text-center">Статус</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {batches.map(batch => {
                    const daysLeft = daysUntil(batch.expiry_date);
                    const expiryStatus = batch.status === 'active' ? getExpiryStatus(daysLeft) : undefined;
                    return (
                      <TableRow key={batch.id}>
                        <TableCell className="font-mono text-xs">{batch.batch_number}</TableCell>
                        <TableCell>{batch.supplier_name}</TableCell>
                        <TableCell className="text-right">{batch.quantity_received}</TableCell>
                        <TableCell className="text-right font-medium">{batch.quantity_remaining}</TableCell>
                        <TableCell>
                          <span className={
                            expiryStatus === 'critical' ? 'font-bold text-red-600' :
                            expiryStatus === 'warning' ? 'text-yellow-600' : ''
                          }>
                            {formatDate(batch.expiry_date)}
                            {batch.status === 'active' && ` (${daysLeft}д)`}
                          </span>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{batch.storage_location}</TableCell>
                        <TableCell className="text-right">{formatKZT(batch.purchase_price_kzt)}</TableCell>
                        <TableCell className="text-center">
                          <Badge variant={
                            batch.status === 'active' ? 'secondary' :
                            batch.status === 'expired' ? 'destructive' : 'outline'
                          }>
                            {batch.status === 'active' ? 'Активна' :
                             batch.status === 'depleted' ? 'Израсходована' :
                             batch.status === 'expired' ? 'Истекла' : 'Утилизирована'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions" className="mt-4">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Дата</TableHead>
                    <TableHead>Тип</TableHead>
                    <TableHead className="text-right">Кол-во</TableHead>
                    <TableHead>Причина</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.slice(-50).reverse().map(txn => (
                    <TableRow key={txn.id}>
                      <TableCell className="text-muted-foreground">{formatDate(txn.transaction_date)}</TableCell>
                      <TableCell>
                        <Badge variant={
                          txn.type === 'in' ? 'secondary' :
                          txn.type === 'disposal' ? 'destructive' : 'outline'
                        } className={txn.type === 'in' ? 'bg-green-100 text-green-700' : ''}>
                          {txn.type === 'in' ? 'Приход' :
                           txn.type === 'out' ? 'Расход' :
                           txn.type === 'disposal' ? 'Списание' : 'Коррекция'}
                        </Badge>
                      </TableCell>
                      <TableCell className={`text-right font-medium ${txn.quantity > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {txn.quantity > 0 ? '+' : ''}{txn.quantity}
                      </TableCell>
                      <TableCell className="text-muted-foreground">{txn.reason}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
