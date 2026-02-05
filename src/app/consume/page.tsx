'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PackageMinus, Check, Plus, Trash2 } from 'lucide-react';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { mockItems } from '@/lib/mock-data';

interface ConsumptionEntry {
  itemId: string;
  quantity: string;
}

export default function ConsumeStockPage() {
  const [entries, setEntries] = useState<ConsumptionEntry[]>([{ itemId: '', quantity: '' }]);
  const [submitted, setSubmitted] = useState(false);

  function addEntry() {
    setEntries([...entries, { itemId: '', quantity: '' }]);
  }

  function removeEntry(index: number) {
    setEntries(entries.filter((_, i) => i !== index));
  }

  function updateEntry(index: number, field: keyof ConsumptionEntry, value: string) {
    const updated = [...entries];
    updated[index] = { ...updated[index], [field]: value };
    setEntries(updated);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
    setEntries([{ itemId: '', quantity: '' }]);
  }

  const validEntries = entries.filter(e => e.itemId && e.quantity);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Списание расходников</h1>
        <p className="text-muted-foreground">Регистрация ежедневного потребления</p>
      </div>

      {submitted && (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-4">
          <Check className="h-5 w-5 text-green-600" />
          <p className="text-sm text-green-800">Потребление за день зарегистрировано! Данные обновлены.</p>
        </div>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <PackageMinus className="h-5 w-5" />
              Расход за день
            </CardTitle>
            <Badge variant="outline">{new Date().toLocaleDateString('ru-RU')}</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {entries.map((entry, index) => {
              const item = mockItems.find(i => i.id === entry.itemId);
              return (
                <div key={index} className="flex items-end gap-3">
                  <div className="flex-1 space-y-2">
                    <Label>Позиция</Label>
                    <Select value={entry.itemId} onValueChange={v => updateEntry(index, 'itemId', v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Выберите позицию" />
                      </SelectTrigger>
                      <SelectContent>
                        {mockItems.map(item => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.name_ru}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="w-32 space-y-2">
                    <Label>Количество</Label>
                    <Input
                      type="number"
                      min="1"
                      value={entry.quantity}
                      onChange={e => updateEntry(index, 'quantity', e.target.value)}
                      placeholder={item ? item.unit : 'Кол-во'}
                    />
                  </div>
                  {item && (
                    <div className="mb-2 text-xs text-muted-foreground">
                      Остаток: {item.current_stock}
                    </div>
                  )}
                  {entries.length > 1 && (
                    <Button type="button" variant="ghost" size="icon" onClick={() => removeEntry(index)} className="mb-0.5">
                      <Trash2 className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  )}
                </div>
              );
            })}

            <Button type="button" variant="outline" onClick={addEntry} className="gap-2">
              <Plus className="h-4 w-4" /> Добавить позицию
            </Button>

            <div className="pt-4 border-t">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Позиций к списанию: <span className="font-medium text-foreground">{validEntries.length}</span>
                </p>
                <Button type="submit" disabled={validEntries.length === 0} className="gap-2">
                  <PackageMinus className="h-4 w-4" /> Зарегистрировать расход
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Quick info */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Принцип FEFO</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          <p>Система автоматически списывает расход из партий с ближайшим сроком годности (First Expired, First Out). Это снижает риск просрочки и потерь.</p>
        </CardContent>
      </Card>
    </div>
  );
}
