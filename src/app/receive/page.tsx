'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { PackagePlus, Check } from 'lucide-react';
import { mockItems } from '@/lib/mock-data';

export default function ReceiveStockPage() {
  const [selectedItem, setSelectedItem] = useState('');
  const [batchNumber, setBatchNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [quantity, setQuantity] = useState('');
  const [supplier, setSupplier] = useState('');
  const [location, setLocation] = useState('');
  const [price, setPrice] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const item = mockItems.find(i => i.id === selectedItem);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
    // Reset form
    setSelectedItem('');
    setBatchNumber('');
    setExpiryDate('');
    setQuantity('');
    setSupplier('');
    setLocation('');
    setPrice('');
    setNotes('');
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Приёмка товара</h1>
        <p className="text-muted-foreground">Регистрация поступления на склад</p>
      </div>

      {submitted && (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-4">
          <Check className="h-5 w-5 text-green-600" />
          <p className="text-sm text-green-800">Поступление успешно зарегистрировано!</p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PackagePlus className="h-5 w-5" />
                Новое поступление
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="item">Позиция *</Label>
                  <Select value={selectedItem} onValueChange={setSelectedItem}>
                    <SelectTrigger>
                      <SelectValue placeholder="Выберите позицию" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockItems.map(item => (
                        <SelectItem key={item.id} value={item.id}>
                          {item.name_ru} ({item.sku})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="batch">Номер партии *</Label>
                    <Input id="batch" value={batchNumber} onChange={e => setBatchNumber(e.target.value)} placeholder="Например: GL-2025-1234" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="expiry">Срок годности *</Label>
                    <Input id="expiry" type="date" value={expiryDate} onChange={e => setExpiryDate(e.target.value)} required />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="qty">Количество *</Label>
                    <Input id="qty" type="number" min="1" value={quantity} onChange={e => setQuantity(e.target.value)} placeholder={item ? `в ${item.unit}` : 'Количество'} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="price">Цена закупки (₸)</Label>
                    <Input id="price" type="number" min="0" value={price} onChange={e => setPrice(e.target.value)} placeholder={item ? String(item.avg_price_kzt) : '0'} />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="supplier">Поставщик</Label>
                    <Input id="supplier" value={supplier} onChange={e => setSupplier(e.target.value)} placeholder="Название поставщика" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Место хранения</Label>
                    <Input id="location" value={location} onChange={e => setLocation(e.target.value)} placeholder="Например: Холод. A-2" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Примечания</Label>
                  <Textarea id="notes" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Дополнительная информация" rows={2} />
                </div>

                <Button type="submit" className="w-full sm:w-auto" disabled={!selectedItem || !batchNumber || !expiryDate || !quantity}>
                  <PackagePlus className="mr-2 h-4 w-4" />
                  Зарегистрировать приёмку
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Info sidebar */}
        <div className="space-y-4">
          {item && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Информация о позиции</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Категория</span>
                  <Badge variant="outline">{item.category}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Текущий запас</span>
                  <span className="font-medium">{item.current_stock} {item.unit}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Мин. уровень</span>
                  <span>{item.min_stock_level} {item.unit}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Хранение</span>
                  <span>{item.storage_temp}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Ср. цена</span>
                  <span>{item.avg_price_kzt.toLocaleString()} ₸</span>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Инструкция</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-2">
              <p>1. Выберите позицию из каталога</p>
              <p>2. Введите номер партии с упаковки</p>
              <p>3. Укажите срок годности (обязательно)</p>
              <p>4. Введите количество и место хранения</p>
              <p>5. Система автоматически обновит запас</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
