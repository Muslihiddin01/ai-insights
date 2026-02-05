import { Transaction, Forecast, TrendDirection, ForecastConfidence, Item } from './types';

interface ForecastInput {
  item: Item;
  transactions: Transaction[];
}

/**
 * Weighted Moving Average (WMA) Forecasting Engine
 * As specified in the OLYMP MVP Technical Documentation.
 *
 * Weights: last 7 days × 3, days 8-30 × 2, days 31-90 × 1
 */
export function calculateForecast(input: ForecastInput): Forecast {
  const { item, transactions } = input;
  const now = new Date();

  // Step 1: Collect daily consumption for last 90 days
  const consumptionByDay = getConsumptionByDay(transactions, 90);

  // Step 2: Calculate WMA
  const wma = calculateWMA(consumptionByDay);

  // Step 3: Trend detection
  const { direction, pctChange } = detectTrend(consumptionByDay);

  // Step 4: Adjust forecast
  let adjustedDaily = wma;
  if (direction === 'increasing') {
    adjustedDaily = wma * (1 + pctChange / 200);
  } else if (direction === 'decreasing') {
    adjustedDaily = wma * (1 - pctChange / 200);
  }
  adjustedDaily = Math.max(adjustedDaily, 0.01); // prevent division by zero

  // Step 5: Stockout prediction
  const daysUntilStockout = item.current_stock / adjustedDaily;
  const stockoutDate = new Date(now);
  stockoutDate.setDate(stockoutDate.getDate() + Math.ceil(daysUntilStockout));

  // Step 6: Order recommendation
  const orderQty = Math.ceil(
    (adjustedDaily * item.lead_time_days * 1.2)
    + (item.safety_stock_days * adjustedDaily)
    - item.current_stock
  );
  const orderDate = new Date(stockoutDate);
  orderDate.setDate(orderDate.getDate() - item.lead_time_days);

  // Step 7: Confidence
  const daysOfData = Object.keys(consumptionByDay).length;
  let confidence: ForecastConfidence = 'low';
  if (daysOfData > 60) confidence = 'high';
  else if (daysOfData > 30) confidence = 'medium';

  return {
    id: `forecast-${item.id}`,
    item_id: item.id,
    avg_daily_consumption: Math.round(adjustedDaily * 100) / 100,
    trend_direction: direction,
    trend_pct_change: pctChange,
    predicted_stockout_date: stockoutDate.toISOString().split('T')[0],
    recommended_order_qty: Math.max(0, orderQty),
    recommended_order_date: orderDate.toISOString().split('T')[0],
    confidence,
    calculated_at: now.toISOString(),
  };
}

function getConsumptionByDay(transactions: Transaction[], days: number): Record<string, number> {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);

  const result: Record<string, number> = {};
  for (const t of transactions) {
    if (t.type !== 'out') continue;
    const d = new Date(t.transaction_date);
    if (d < cutoff) continue;
    const key = t.transaction_date;
    result[key] = (result[key] || 0) + Math.abs(t.quantity);
  }
  return result;
}

function calculateWMA(consumptionByDay: Record<string, number>): number {
  const now = new Date();
  let weightedSum = 0;
  let totalWeight = 0;

  for (const [dateStr, qty] of Object.entries(consumptionByDay)) {
    const d = new Date(dateStr);
    const daysAgo = Math.ceil((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));

    let weight: number;
    if (daysAgo <= 7) weight = 3;
    else if (daysAgo <= 30) weight = 2;
    else weight = 1;

    weightedSum += qty * weight;
    totalWeight += weight;
  }

  return totalWeight > 0 ? weightedSum / totalWeight : 0;
}

function detectTrend(consumptionByDay: Record<string, number>): { direction: TrendDirection; pctChange: number } {
  const now = new Date();
  let recent = 0, recentCount = 0;
  let previous = 0, previousCount = 0;

  for (const [dateStr, qty] of Object.entries(consumptionByDay)) {
    const d = new Date(dateStr);
    const daysAgo = Math.ceil((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));

    if (daysAgo <= 30) {
      recent += qty;
      recentCount++;
    } else if (daysAgo <= 60) {
      previous += qty;
      previousCount++;
    }
  }

  const recentAvg = recentCount > 0 ? recent / recentCount : 0;
  const previousAvg = previousCount > 0 ? previous / previousCount : 0;

  if (previousAvg === 0) return { direction: 'stable', pctChange: 0 };

  const pctChange = Math.round(((recentAvg - previousAvg) / previousAvg) * 100);

  let direction: TrendDirection = 'stable';
  if (pctChange > 10) direction = 'increasing';
  else if (pctChange < -10) direction = 'decreasing';

  return { direction, pctChange: Math.abs(pctChange) };
}
