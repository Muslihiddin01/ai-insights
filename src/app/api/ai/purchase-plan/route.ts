import { NextResponse } from 'next/server';
import { generatePurchaseRecommendation } from '@/lib/gemini';
import { mockItems, mockForecasts } from '@/lib/mock-data';

export async function POST() {
  try {
    const result = await generatePurchaseRecommendation(mockItems, mockForecasts);
    return NextResponse.json({ plan: result });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
