'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Search, ArrowUpDown, Filter } from 'lucide-react';
import { mockItems, mockForecasts } from '@/lib/mock-data';
import { formatKZT, daysUntil, getStockStatus, categoryLabel } from '@/lib/format';
import { ItemCategory } from '@/lib/types';

type SortField = 'name_ru' | 'category' | 'current_stock' | 'status' | 'days_left';
type SortDir = 'asc' | 'desc';

export default function InventoryPage() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ItemCategory | 'all'>('all');
  const [sortField, setSortField] = useState<SortField>('name_ru');
  const [sortDir, setSortDir] = useState<SortDir>('asc');

  const forecastMap = useMemo(
    () => new Map(mockForecasts.map(f => [f.item_id, f])),
    []
  );

  const categories: Array<{ value: ItemCategory | 'all'; label: string }> = [
    { value: 'all', label: 'Все' },
    { value: 'reagent', label: 'Реагенты' },
    { value: 'consumable', label: 'Расходники' },
    { value: 'control', label: 'Контроли' },
    { value: 'calibrator', label: 'Калибраторы' },
    { value: 'collection', label: 'Пробирки' },
  ];

  const filtered = useMemo(() => {
    let items = [...mockItems];

    if (search) {
      const q = search.toLowerCase();
      items = items.filter(i => i.name_ru.toLowerCase().includes(q) || i.sku.toLowerCase().includes(q));
    }

    if (categoryFilter !== 'all') {
      items = items.filter(i => i.category === categoryFilter);
    }

    items.sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case 'name_ru':
          cmp = a.name_ru.localeCompare(b.name_ru);
          break;
        case 'category':
          cmp = a.category.localeCompare(b.category);
          break;
        case 'current_stock':
          cmp = a.current_stock - b.current_stock;
          break;
        case 'status': {
          const sa = getStockStatus(a.current_stock, a.min_stock_level);
          const sb = getStockStatus(b.current_stock, b.min_stock_level);
          const order = { critical: 0, warning: 1, healthy: 2 };
          cmp = order[sa] - order[sb];
          break;
        }
        case 'days_left': {
          const fa = forecastMap.get(a.id);
          const fb = forecastMap.get(b.id);
          const da = fa ? daysUntil(fa.predicted_stockout_date) : 999;
          const db = fb ? daysUntil(fb.predicted_stockout_date) : 999;
          cmp = da - db;
          break;
        }
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return items;
  }, [search, categoryFilter, sortField, sortDir, forecastMap]);

  function toggleSort(field: SortField) {
    if (sortField === field) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Инвентарь</h1>
        <p className="text-muted-foreground">Все позиции с текущими уровнями запасов</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Поиск по названию или SKU..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-1">
          {categories.map(c => (
            <Button
              key={c.value}
              variant={categoryFilter === c.value ? 'default' : 'outline'}
              size="sm"
              onClick={() => setCategoryFilter(c.value)}
            >
              {c.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="cursor-pointer" onClick={() => toggleSort('name_ru')}>
                  <div className="flex items-center gap-1">Название <ArrowUpDown className="h-3 w-3" /></div>
                </TableHead>
                <TableHead className="cursor-pointer" onClick={() => toggleSort('category')}>
                  <div className="flex items-center gap-1">Категория <ArrowUpDown className="h-3 w-3" /></div>
                </TableHead>
                <TableHead>SKU</TableHead>
                <TableHead className="cursor-pointer text-right" onClick={() => toggleSort('current_stock')}>
                  <div className="flex items-center justify-end gap-1">Запас <ArrowUpDown className="h-3 w-3" /></div>
                </TableHead>
                <TableHead className="text-right">Мин. уровень</TableHead>
                <TableHead className="cursor-pointer text-center" onClick={() => toggleSort('status')}>
                  <div className="flex items-center justify-center gap-1">Статус <ArrowUpDown className="h-3 w-3" /></div>
                </TableHead>
                <TableHead className="cursor-pointer text-right" onClick={() => toggleSort('days_left')}>
                  <div className="flex items-center justify-end gap-1">Дней до дефицита <ArrowUpDown className="h-3 w-3" /></div>
                </TableHead>
                <TableHead className="text-right">Цена</TableHead>
                <TableHead className="text-center">Хранение</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(item => {
                const status = getStockStatus(item.current_stock, item.min_stock_level);
                const forecast = forecastMap.get(item.id);
                const daysLeft = forecast ? daysUntil(forecast.predicted_stockout_date) : null;

                return (
                  <TableRow key={item.id} className="cursor-pointer hover:bg-accent">
                    <TableCell>
                      <Link href={`/inventory/${item.id}`} className="font-medium hover:underline">
                        {item.name_ru}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{categoryLabel(item.category)}</Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">{item.sku}</TableCell>
                    <TableCell className="text-right font-medium">
                      {item.current_stock} {item.unit}
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">
                      {item.min_stock_level} {item.unit}
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge
                        variant={status === 'critical' ? 'destructive' : status === 'warning' ? 'default' : 'secondary'}
                        className={status === 'healthy' ? 'bg-green-100 text-green-700' : ''}
                      >
                        {status === 'critical' ? 'Критично' : status === 'warning' ? 'Низкий' : 'Норма'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {daysLeft !== null && (
                        <span className={
                          daysLeft <= 7 ? 'font-bold text-red-600' :
                          daysLeft <= 14 ? 'font-medium text-orange-600' :
                          daysLeft <= 21 ? 'text-yellow-600' :
                          'text-muted-foreground'
                        }>
                          {daysLeft} дн.
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">{formatKZT(item.avg_price_kzt)}</TableCell>
                    <TableCell className="text-center text-xs text-muted-foreground">{item.storage_temp}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <p className="text-center text-sm text-muted-foreground">
        Показано {filtered.length} из {mockItems.length} позиций
      </p>
    </div>
  );
}
