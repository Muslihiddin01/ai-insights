import { NextRequest, NextResponse } from 'next/server';
import { generateItemAnalysis } from '@/lib/gemini';
import { getItemById, getForecastForItem, getAlertsForItem } from '@/lib/mock-data';

export async function POST(request: NextRequest) {
  try {
    const { itemId } = await request.json();
    const item = getItemById(itemId);
    if (!item) {
      return NextResponse.json({ error: 'Item not found' }, { status: 404 });
    }
    const forecast = getForecastForItem(itemId);
    if (!forecast) {
      return NextResponse.json({ error: 'Forecast not found' }, { status: 404 });
    }
    const alerts = getAlertsForItem(itemId);
    const result = await generateItemAnalysis(item, forecast, alerts);
    return NextResponse.json({ analysis: result });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
