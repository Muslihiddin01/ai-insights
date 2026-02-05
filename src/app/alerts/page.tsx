'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  AlertTriangle, ShieldAlert, Info, CheckCircle2, Filter,
} from 'lucide-react';
import Link from 'next/link';
import { mockAlerts, mockItems } from '@/lib/mock-data';
import { formatDate } from '@/lib/format';
import { AlertSeverity } from '@/lib/types';

export default function AlertsPage() {
  const [filter, setFilter] = useState<AlertSeverity | 'all' | 'resolved'>('all');

  const filtered = mockAlerts.filter(a => {
    if (filter === 'resolved') return a.is_resolved;
    if (filter === 'all') return !a.is_resolved;
    return !a.is_resolved && a.severity === filter;
  });

  const criticalCount = mockAlerts.filter(a => !a.is_resolved && a.severity === 'critical').length;
  const warningCount = mockAlerts.filter(a => !a.is_resolved && a.severity === 'warning').length;
  const infoCount = mockAlerts.filter(a => !a.is_resolved && a.severity === 'info').length;
  const resolvedCount = mockAlerts.filter(a => a.is_resolved).length;

  const SeverityIcon = ({ severity }: { severity: AlertSeverity }) => {
    switch (severity) {
      case 'critical': return <ShieldAlert className="h-5 w-5 text-red-600" />;
      case 'warning': return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
      case 'info': return <Info className="h-5 w-5 text-blue-600" />;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Оповещения</h1>
        <p className="text-muted-foreground">Управление оповещениями по инвентарю</p>
      </div>

      {/* Filter badges */}
      <div className="flex flex-wrap gap-2">
        <Button variant={filter === 'all' ? 'default' : 'outline'} size="sm" onClick={() => setFilter('all')}>
          Все активные ({criticalCount + warningCount + infoCount})
        </Button>
        <Button variant={filter === 'critical' ? 'default' : 'outline'} size="sm"
          onClick={() => setFilter('critical')} className={filter !== 'critical' ? 'border-red-200 text-red-700 hover:bg-red-50' : 'bg-red-600'}>
          Критические ({criticalCount})
        </Button>
        <Button variant={filter === 'warning' ? 'default' : 'outline'} size="sm"
          onClick={() => setFilter('warning')} className={filter !== 'warning' ? 'border-yellow-200 text-yellow-700 hover:bg-yellow-50' : 'bg-yellow-600'}>
          Предупреждения ({warningCount})
        </Button>
        <Button variant={filter === 'info' ? 'default' : 'outline'} size="sm"
          onClick={() => setFilter('info')} className={filter !== 'info' ? 'border-blue-200 text-blue-700 hover:bg-blue-50' : 'bg-blue-600'}>
          Информация ({infoCount})
        </Button>
        <Button variant={filter === 'resolved' ? 'default' : 'outline'} size="sm" onClick={() => setFilter('resolved')}>
          Решённые ({resolvedCount})
        </Button>
      </div>

      {/* Alerts list */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <CheckCircle2 className="h-12 w-12 text-green-300" />
              <p className="mt-3 text-muted-foreground">Нет оповещений в этой категории</p>
            </CardContent>
          </Card>
        ) : (
          filtered.map(alert => {
            const item = mockItems.find(i => i.id === alert.item_id);
            const bgClass = alert.is_resolved ? '' :
              alert.severity === 'critical' ? 'border-red-200 bg-red-50' :
              alert.severity === 'warning' ? 'border-yellow-200 bg-yellow-50' :
              'border-blue-200 bg-blue-50';

            return (
              <Card key={alert.id} className={bgClass}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    {!alert.is_resolved ? (
                      <SeverityIcon severity={alert.severity} />
                    ) : (
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant={
                          alert.severity === 'critical' ? 'destructive' :
                          alert.severity === 'warning' ? 'default' : 'secondary'
                        }>
                          {alert.alert_type === 'low_stock' ? 'Низкий запас' :
                           alert.alert_type === 'expiring_soon' ? 'Срок годности' :
                           alert.alert_type === 'stockout_predicted' ? 'Прогноз дефицита' :
                           'Просрочено'}
                        </Badge>
                        {item && (
                          <Link href={`/inventory/${item.id}`} className="text-sm font-medium hover:underline">
                            {item.name_ru}
                          </Link>
                        )}
                        {alert.is_resolved && <Badge variant="outline" className="bg-green-100 text-green-700">Решено</Badge>}
                      </div>
                      <p className="mt-2 text-sm">{alert.message}</p>
                      <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
                        <span>Создано: {formatDate(alert.created_at)}</span>
                        {alert.resolved_at && <span>Решено: {formatDate(alert.resolved_at)}</span>}
                      </div>
                    </div>
                    {!alert.is_resolved && (
                      <Button variant="outline" size="sm">
                        Решить
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
