'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  AlertTriangle, TrendingDown, Clock, DollarSign,
  Package, ShieldAlert, Trash2, ArrowRight,
} from 'lucide-react';
import Link from 'next/link';
import { getDashboardMetrics, getActiveAlerts, mockForecasts, mockItems, mockBatches } from '@/lib/mock-data';
import { formatKZT, formatDate, daysUntil, getExpiryStatus, categoryLabel } from '@/lib/format';

export default function DashboardPage() {
  const metrics = getDashboardMetrics();
  const activeAlerts = getActiveAlerts();
  const criticalAlerts = activeAlerts.filter(a => a.severity === 'critical');
  const warningAlerts = activeAlerts.filter(a => a.severity === 'warning');

  const stockoutRisks = mockForecasts
    .map(f => {
      const item = mockItems.find(i => i.id === f.item_id);
      const days = daysUntil(f.predicted_stockout_date);
      return { forecast: f, item: item!, daysLeft: days };
    })
    .filter(r => r.daysLeft <= 21)
    .sort((a, b) => a.daysLeft - b.daysLeft);

  const expiringBatches = mockBatches
    .filter(b => b.status === 'active')
    .map(b => {
      const item = mockItems.find(i => i.id === b.item_id);
      const days = daysUntil(b.expiry_date);
      return { batch: b, item: item!, daysLeft: days };
    })
    .filter(r => r.daysLeft <= 30 && r.daysLeft > 0)
    .sort((a, b) => a.daysLeft - b.daysLeft);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Дашборд</h1>
        <p className="text-muted-foreground">Филиал Алматы-1 &middot; {formatDate(new Date().toISOString())}</p>
      </div>

      {/* Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Критические</p>
                <p className="text-3xl font-bold text-red-600">{metrics.criticalAlerts}</p>
              </div>
              <ShieldAlert className="h-8 w-8 text-red-200" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Риск дефицита</p>
                <p className="text-3xl font-bold text-orange-600">{metrics.stockoutRisk}</p>
              </div>
              <TrendingDown className="h-8 w-8 text-orange-200" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Истекает &lt;30д</p>
                <p className="text-3xl font-bold text-yellow-600">{metrics.expiringIn30Days}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-200" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Потери (месяц)</p>
                <p className="text-3xl font-bold">{formatKZT(metrics.wasteThisMonth)}</p>
              </div>
              <Trash2 className="h-8 w-8 text-muted-foreground/20" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Всего позиций</p>
                <p className="text-2xl font-bold">{metrics.totalItems}</p>
              </div>
              <Package className="h-6 w-6 text-muted-foreground/30" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Стоимость запасов</p>
                <p className="text-2xl font-bold">{formatKZT(metrics.totalValue)}</p>
              </div>
              <DollarSign className="h-6 w-6 text-muted-foreground/30" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Ниже минимума</p>
                <p className="text-2xl font-bold text-red-600">{metrics.lowStockItems}</p>
              </div>
              <AlertTriangle className="h-6 w-6 text-red-200" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Two column: Alerts + Stockout */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Критические оповещения</CardTitle>
              <Link href="/alerts">
                <Button variant="ghost" size="sm" className="gap-1">Все <ArrowRight className="h-3 w-3" /></Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {criticalAlerts.map(alert => (
              <div key={alert.id} className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-3">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <div>
                  <p className="text-sm text-red-900">{alert.message}</p>
                  <p className="mt-1 text-xs text-red-600">{formatDate(alert.created_at)}</p>
                </div>
              </div>
            ))}
            {warningAlerts.length > 0 && (
              <div className="pt-2">
                <p className="mb-2 text-xs font-medium text-muted-foreground">ПРЕДУПРЕЖДЕНИЯ</p>
                {warningAlerts.slice(0, 3).map(alert => (
                  <div key={alert.id} className="mb-2 flex items-start gap-3 rounded-lg border border-yellow-200 bg-yellow-50 p-3">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-yellow-600" />
                    <p className="text-sm text-yellow-900">{alert.message}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Риски дефицита (21 день)</CardTitle>
              <Link href="/reports">
                <Button variant="ghost" size="sm" className="gap-1">Отчёт <ArrowRight className="h-3 w-3" /></Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stockoutRisks.map(({ item, forecast, daysLeft }) => (
                <Link key={item.id} href={`/inventory/${item.id}`} className="block">
                  <div className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-accent">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{item.name_ru}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">{categoryLabel(item.category)}</Badge>
                        <span className="text-xs text-muted-foreground">{item.current_stock} {item.unit}</span>
                      </div>
                    </div>
                    <div className="ml-3 text-right">
                      <Badge variant={daysLeft <= 7 ? 'destructive' : daysLeft <= 14 ? 'default' : 'secondary'}>
                        {daysLeft} дн.
                      </Badge>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Заказать {forecast.recommended_order_qty} {item.unit}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Expiring batches */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Партии с истекающим сроком годности</CardTitle>
            <Link href="/reports">
              <Button variant="ghost" size="sm" className="gap-1">Отчёт <ArrowRight className="h-3 w-3" /></Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {expiringBatches.map(({ batch, item, daysLeft }) => {
              const status = getExpiryStatus(daysLeft);
              return (
                <div key={batch.id} className={`rounded-lg border p-3 ${
                  status === 'critical' ? 'border-red-200 bg-red-50' :
                  status === 'warning' ? 'border-yellow-200 bg-yellow-50' : ''
                }`}>
                  <div className="flex items-start justify-between">
                    <p className="text-sm font-medium">{item.name_ru}</p>
                    <Badge variant={status === 'critical' ? 'destructive' : 'default'} className="ml-2 shrink-0">{daysLeft}д</Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">Партия: {batch.batch_number}</p>
                  <p className="text-xs text-muted-foreground">
                    Остаток: {batch.quantity_remaining} {item.unit} &middot; до {formatDate(batch.expiry_date)}
                  </p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
