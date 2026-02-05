'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Settings, User, Building2, Bell, Database } from 'lucide-react';
import { mockUsers, mockItems } from '@/lib/mock-data';

export default function SettingsPage() {
  const currentUser = mockUsers[0]; // admin

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Настройки</h1>
        <p className="text-muted-foreground">Управление системой и пользователями</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Branch info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Building2 className="h-4 w-4" /> Филиал
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Название филиала</Label>
              <Input defaultValue="OLYMP Алматы-1" />
            </div>
            <div className="space-y-2">
              <Label>Код филиала</Label>
              <Input defaultValue="almaty-1" disabled />
            </div>
            <Button>Сохранить</Button>
          </CardContent>
        </Card>

        {/* User */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <User className="h-4 w-4" /> Пользователь
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {mockUsers.map(u => (
              <div key={u.id} className="flex items-center justify-between rounded-lg border p-3">
                <div>
                  <p className="text-sm font-medium">{u.full_name}</p>
                  <p className="text-xs text-muted-foreground">{u.email}</p>
                </div>
                <Badge variant={u.role === 'admin' ? 'default' : u.role === 'warehouse_manager' ? 'secondary' : 'outline'}>
                  {u.role === 'admin' ? 'Админ' : u.role === 'warehouse_manager' ? 'Складовщик' : 'Наблюдатель'}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Alert settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Bell className="h-4 w-4" /> Настройки оповещений
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label>Критический (дней)</Label>
                <Input type="number" defaultValue="14" />
              </div>
              <div className="space-y-2">
                <Label>Предупреждение (дней)</Label>
                <Input type="number" defaultValue="30" />
              </div>
              <div className="space-y-2">
                <Label>Информация (дней)</Label>
                <Input type="number" defaultValue="60" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Email для уведомлений</Label>
              <Input type="email" defaultValue="procurement@olymp.kz" />
            </div>
            <Button>Сохранить</Button>
          </CardContent>
        </Card>

        {/* System info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Database className="h-4 w-4" /> Система
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Версия</span>
              <span>1.0.0 MVP</span>
            </div>
            <Separator />
            <div className="flex justify-between">
              <span className="text-muted-foreground">Позиций в каталоге</span>
              <span>{mockItems.length}</span>
            </div>
            <Separator />
            <div className="flex justify-between">
              <span className="text-muted-foreground">AI модель</span>
              <Badge variant="outline">Gemini 2.0 Flash</Badge>
            </div>
            <Separator />
            <div className="flex justify-between">
              <span className="text-muted-foreground">Прогнозирование</span>
              <span>WMA (90 дней)</span>
            </div>
            <Separator />
            <div className="flex justify-between">
              <span className="text-muted-foreground">Данные</span>
              <Badge variant="outline" className="bg-yellow-100 text-yellow-700">Mock</Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
