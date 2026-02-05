export function formatKZT(amount: number): string {
  return new Intl.NumberFormat('ru-KZ', { style: 'decimal' }).format(amount) + ' ₸';
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function formatDateShort(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('ru-RU', { day: '2-digit', month: 'short' });
}

export function daysUntil(dateStr: string): number {
  const d = new Date(dateStr);
  const now = new Date();
  return Math.ceil((d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function getStockStatus(current: number, min: number): 'critical' | 'warning' | 'healthy' {
  if (current <= min * 0.5) return 'critical';
  if (current <= min) return 'warning';
  return 'healthy';
}

export function getExpiryStatus(daysLeft: number): 'critical' | 'warning' | 'healthy' {
  if (daysLeft <= 14) return 'critical';
  if (daysLeft <= 30) return 'warning';
  return 'healthy';
}

export function categoryLabel(cat: string): string {
  const labels: Record<string, string> = {
    reagent: 'Реагент',
    consumable: 'Расходник',
    control: 'Контроль',
    calibrator: 'Калибратор',
    collection: 'Сбор',
  };
  return labels[cat] || cat;
}

export function trendLabel(trend: string): string {
  const labels: Record<string, string> = {
    increasing: 'Растёт',
    stable: 'Стабильно',
    decreasing: 'Снижается',
  };
  return labels[trend] || trend;
}
