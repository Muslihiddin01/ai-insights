import { GoogleGenerativeAI } from '@google/generative-ai';
import { Item, Forecast, Alert, DashboardMetrics } from './types';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

export async function generateInventoryInsights(
  metrics: DashboardMetrics,
  alerts: Alert[],
  forecasts: Forecast[],
  items: Item[]
): Promise<string> {
  const itemMap = new Map(items.map(i => [i.id, i]));

  const criticalItems = alerts
    .filter(a => a.severity === 'critical' && !a.is_resolved)
    .map(a => {
      const item = itemMap.get(a.item_id);
      return `- ${item?.name_ru || 'Unknown'}: ${a.message}`;
    })
    .join('\n');

  const stockoutRisks = forecasts
    .filter(f => {
      const days = Math.ceil((new Date(f.predicted_stockout_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      return days <= 21;
    })
    .map(f => {
      const item = itemMap.get(f.item_id);
      const days = Math.ceil((new Date(f.predicted_stockout_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      return `- ${item?.name_ru}: запас на ${days} дней, тренд ${f.trend_direction} (${f.trend_pct_change}%), рекомендуемый заказ: ${f.recommended_order_qty} ${item?.unit}`;
    })
    .join('\n');

  const prompt = `Ты - AI-аналитик инвентаря медицинской лаборатории OLYMP в Казахстане.
Проанализируй текущую ситуацию и дай краткие рекомендации на русском языке.

ТЕКУЩИЕ ПОКАЗАТЕЛИ:
- Всего позиций: ${metrics.totalItems}
- Общая стоимость запасов: ${metrics.totalValue.toLocaleString()} ₸
- Критические оповещения: ${metrics.criticalAlerts}
- Предупреждения: ${metrics.warningAlerts}
- Позиций с риском дефицита: ${metrics.stockoutRisk}
- Истекает в ближайшие 30 дней: ${metrics.expiringIn30Days} партий
- Позиций ниже минимума: ${metrics.lowStockItems}
- Потери от списания в этом месяце: ${metrics.wasteThisMonth.toLocaleString()} ₸

КРИТИЧЕСКИЕ ПОЗИЦИИ:
${criticalItems || 'Нет критических оповещений'}

РИСКИ ДЕФИЦИТА (21 день):
${stockoutRisks || 'Нет ближайших рисков'}

Дай:
1. Краткую оценку общей ситуации (2-3 предложения)
2. Топ-3 срочных действия (конкретные, с указанием позиций)
3. Рекомендация по оптимизации закупок на неделю
4. Оценка рисков списания

Формат: структурированный текст, используй эмодзи для визуального выделения. Будь конкретным, называй позиции и цифры.`;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    return response.text();
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    throw new Error(`Gemini API error: ${message}`);
  }
}

export async function generateItemAnalysis(
  item: Item,
  forecast: Forecast,
  alerts: Alert[]
): Promise<string> {
  const activeAlerts = alerts.filter(a => !a.is_resolved);

  const prompt = `Ты - AI-аналитик инвентаря медицинской лаборатории OLYMP.
Проанализируй конкретную позицию и дай рекомендации на русском языке.

ПОЗИЦИЯ: ${item.name_ru} (SKU: ${item.sku})
- Категория: ${item.category}
- Текущий запас: ${item.current_stock} ${item.unit}
- Минимальный уровень: ${item.min_stock_level} ${item.unit}
- Средняя цена: ${item.avg_price_kzt.toLocaleString()} ₸
- Срок доставки: ${item.lead_time_days} дней
- Хранение: ${item.storage_temp}

ПРОГНОЗ:
- Среднесуточное потребление: ${forecast.avg_daily_consumption} ${item.unit}/день
- Тренд: ${forecast.trend_direction} (${forecast.trend_pct_change}%)
- Прогноз дефицита: ${forecast.predicted_stockout_date}
- Рекомендуемый заказ: ${forecast.recommended_order_qty} ${item.unit}
- Рекомендуемая дата заказа: ${forecast.recommended_order_date}
- Достоверность: ${forecast.confidence}

АКТИВНЫЕ ОПОВЕЩЕНИЯ: ${activeAlerts.length > 0 ? activeAlerts.map(a => a.message).join('; ') : 'Нет'}

Дай краткий анализ (3-5 предложений): текущий статус, рекомендуемые действия, оценка рисков.`;

  try {
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    throw new Error(`Gemini API error: ${message}`);
  }
}

export async function generatePurchaseRecommendation(
  items: Item[],
  forecasts: Forecast[]
): Promise<string> {
  const forecastMap = new Map(forecasts.map(f => [f.item_id, f]));

  const itemsData = items.map(item => {
    const f = forecastMap.get(item.id);
    if (!f) return null;
    const days = Math.ceil((new Date(f.predicted_stockout_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return {
      name: item.name_ru,
      stock: item.current_stock,
      unit: item.unit,
      daysLeft: days,
      orderQty: f.recommended_order_qty,
      cost: f.recommended_order_qty * item.avg_price_kzt,
      trend: f.trend_direction,
    };
  }).filter(Boolean);

  const prompt = `Ты - AI-аналитик закупок медицинской лаборатории OLYMP.
Составь оптимальный план закупок на ближайшую неделю на русском языке.

ДАННЫЕ ПО ПОЗИЦИЯМ:
${itemsData.map(i => `- ${i!.name}: запас ${i!.stock} ${i!.unit} (на ${i!.daysLeft} дней), заказать ${i!.orderQty} ${i!.unit} (~${i!.cost.toLocaleString()} ₸), тренд: ${i!.trend}`).join('\n')}

Составь:
1. Приоритетный список закупок (по срочности)
2. Общий бюджет на закупку
3. Рекомендации по группировке заказов (один поставщик = один заказ)
4. Возможности для экономии

Будь конкретным, используй цифры и названия позиций.`;

  try {
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    throw new Error(`Gemini API error: ${message}`);
  }
}
