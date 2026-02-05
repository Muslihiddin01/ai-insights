import { NextResponse } from 'next/server';
import { generateInventoryInsights } from '@/lib/gemini';
import { mockItems, mockForecasts, getActiveAlerts, getDashboardMetrics } from '@/lib/mock-data';

export async function POST() {
  try {
    const metrics = getDashboardMetrics();
    const alerts = getActiveAlerts();
    const result = await generateInventoryInsights(metrics, alerts, mockForecasts, mockItems);
    return NextResponse.json({ insights: result });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
