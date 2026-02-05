import {
  Item, InventoryBatch, Transaction, Forecast, Alert, User,
  ItemCategory, BatchStatus, TransactionType, TrendDirection,
  ForecastConfidence, AlertType, AlertSeverity,
} from './types';

// ── Helper ──────────────────────────────────────────────
function daysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}
function daysAgo(days: number): string {
  return daysFromNow(-days);
}

// ── USERS ───────────────────────────────────────────────
export const mockUsers: User[] = [
  { id: 'u1', email: 'admin@olymp.kz', full_name: 'Асанов Ержан', role: 'admin', branch_id: 'almaty-1' },
  { id: 'u2', email: 'warehouse@olymp.kz', full_name: 'Сериков Бауыржан', role: 'warehouse_manager', branch_id: 'almaty-1' },
  { id: 'u3', email: 'viewer@olymp.kz', full_name: 'Калиева Айгерим', role: 'viewer', branch_id: 'almaty-1' },
];

// ── ITEMS (15 core medical lab consumables) ─────────────
export const mockItems: Item[] = [
  {
    id: 'item-01', name_ru: 'Реагент для биохимического анализа крови (глюкоза)', sku: 'OLY-BIO-001',
    category: 'reagent', unit: 'набор', min_stock_level: 5, safety_stock_days: 7,
    lead_time_days: 14, storage_temp: '2-8°C', avg_price_kzt: 45000, is_active: true,
    current_stock: 3, created_at: daysAgo(180), updated_at: daysAgo(1),
  },
  {
    id: 'item-02', name_ru: 'Реагент общий анализ крови (гематология)', sku: 'OLY-HEM-002',
    category: 'reagent', unit: 'литр', min_stock_level: 10, safety_stock_days: 7,
    lead_time_days: 21, storage_temp: '15-25°C', avg_price_kzt: 32000, is_active: true,
    current_stock: 12, created_at: daysAgo(180), updated_at: daysAgo(1),
  },
  {
    id: 'item-03', name_ru: 'Пробирки вакуумные ЭДТА K3 (фиолетовые)', sku: 'OLY-TUB-003',
    category: 'collection', unit: 'шт', min_stock_level: 500, safety_stock_days: 10,
    lead_time_days: 10, storage_temp: '15-25°C', avg_price_kzt: 45, is_active: true,
    current_stock: 320, created_at: daysAgo(180), updated_at: daysAgo(1),
  },
  {
    id: 'item-04', name_ru: 'Пробирки вакуумные с гелем (желтые)', sku: 'OLY-TUB-004',
    category: 'collection', unit: 'шт', min_stock_level: 500, safety_stock_days: 10,
    lead_time_days: 10, storage_temp: '15-25°C', avg_price_kzt: 55, is_active: true,
    current_stock: 1200, created_at: daysAgo(180), updated_at: daysAgo(1),
  },
  {
    id: 'item-05', name_ru: 'Наконечники для пипеток 200 мкл', sku: 'OLY-TIP-005',
    category: 'consumable', unit: 'шт', min_stock_level: 2000, safety_stock_days: 7,
    lead_time_days: 7, storage_temp: '15-25°C', avg_price_kzt: 8, is_active: true,
    current_stock: 5000, created_at: daysAgo(180), updated_at: daysAgo(1),
  },
  {
    id: 'item-06', name_ru: 'Наконечники для пипеток 1000 мкл', sku: 'OLY-TIP-006',
    category: 'consumable', unit: 'шт', min_stock_level: 1500, safety_stock_days: 7,
    lead_time_days: 7, storage_temp: '15-25°C', avg_price_kzt: 12, is_active: true,
    current_stock: 1800, created_at: daysAgo(180), updated_at: daysAgo(1),
  },
  {
    id: 'item-07', name_ru: 'Контрольная сыворотка нормальная', sku: 'OLY-CTR-007',
    category: 'control', unit: 'флакон', min_stock_level: 8, safety_stock_days: 14,
    lead_time_days: 30, storage_temp: '-20°C', avg_price_kzt: 18000, is_active: true,
    current_stock: 6, created_at: daysAgo(180), updated_at: daysAgo(1),
  },
  {
    id: 'item-08', name_ru: 'Контрольная сыворотка патологическая', sku: 'OLY-CTR-008',
    category: 'control', unit: 'флакон', min_stock_level: 8, safety_stock_days: 14,
    lead_time_days: 30, storage_temp: '-20°C', avg_price_kzt: 22000, is_active: true,
    current_stock: 4, created_at: daysAgo(180), updated_at: daysAgo(1),
  },
  {
    id: 'item-09', name_ru: 'Калибратор для биохимического анализатора', sku: 'OLY-CAL-009',
    category: 'calibrator', unit: 'набор', min_stock_level: 3, safety_stock_days: 14,
    lead_time_days: 30, storage_temp: '2-8°C', avg_price_kzt: 65000, is_active: true,
    current_stock: 2, created_at: daysAgo(180), updated_at: daysAgo(1),
  },
  {
    id: 'item-10', name_ru: 'Реагент для анализа мочи (тест-полоски)', sku: 'OLY-URI-010',
    category: 'reagent', unit: 'упаковка', min_stock_level: 20, safety_stock_days: 7,
    lead_time_days: 14, storage_temp: '15-25°C', avg_price_kzt: 8500, is_active: true,
    current_stock: 25, created_at: daysAgo(180), updated_at: daysAgo(1),
  },
  {
    id: 'item-11', name_ru: 'Реагент ПЦР-диагностика COVID-19', sku: 'OLY-PCR-011',
    category: 'reagent', unit: 'набор', min_stock_level: 10, safety_stock_days: 7,
    lead_time_days: 21, storage_temp: '-20°C', avg_price_kzt: 125000, is_active: true,
    current_stock: 8, created_at: daysAgo(180), updated_at: daysAgo(1),
  },
  {
    id: 'item-12', name_ru: 'Перчатки нитриловые (M)', sku: 'OLY-GLV-012',
    category: 'consumable', unit: 'упаковка', min_stock_level: 30, safety_stock_days: 7,
    lead_time_days: 5, storage_temp: '15-25°C', avg_price_kzt: 2800, is_active: true,
    current_stock: 45, created_at: daysAgo(180), updated_at: daysAgo(1),
  },
  {
    id: 'item-13', name_ru: 'Реагент для коагулограммы (протромбин)', sku: 'OLY-COA-013',
    category: 'reagent', unit: 'набор', min_stock_level: 5, safety_stock_days: 10,
    lead_time_days: 21, storage_temp: '2-8°C', avg_price_kzt: 38000, is_active: true,
    current_stock: 7, created_at: daysAgo(180), updated_at: daysAgo(1),
  },
  {
    id: 'item-14', name_ru: 'Промывочный раствор для анализатора', sku: 'OLY-WSH-014',
    category: 'consumable', unit: 'литр', min_stock_level: 15, safety_stock_days: 7,
    lead_time_days: 10, storage_temp: '15-25°C', avg_price_kzt: 5500, is_active: true,
    current_stock: 10, created_at: daysAgo(180), updated_at: daysAgo(1),
  },
  {
    id: 'item-15', name_ru: 'Реагент для иммуноферментного анализа (ИФА)', sku: 'OLY-IFA-015',
    category: 'reagent', unit: 'набор', min_stock_level: 4, safety_stock_days: 10,
    lead_time_days: 28, storage_temp: '2-8°C', avg_price_kzt: 95000, is_active: true,
    current_stock: 5, created_at: daysAgo(180), updated_at: daysAgo(1),
  },
];

// ── BATCHES ─────────────────────────────────────────────
export const mockBatches: InventoryBatch[] = [
  // Item 01 - Glucose reagent (low stock!)
  { id: 'b-01a', item_id: 'item-01', batch_number: 'GL-2025-0891', expiry_date: daysFromNow(12), quantity_received: 10, quantity_remaining: 1, received_date: daysAgo(60), supplier_name: 'BioSystems KZ', purchase_price_kzt: 44000, storage_location: 'Холод. A-2', status: 'active', created_at: daysAgo(60) },
  { id: 'b-01b', item_id: 'item-01', batch_number: 'GL-2025-1102', expiry_date: daysFromNow(90), quantity_received: 5, quantity_remaining: 2, received_date: daysAgo(20), supplier_name: 'BioSystems KZ', purchase_price_kzt: 46000, storage_location: 'Холод. A-2', status: 'active', created_at: daysAgo(20) },
  // Item 02 - Hematology
  { id: 'b-02a', item_id: 'item-02', batch_number: 'HEM-2025-3321', expiry_date: daysFromNow(45), quantity_received: 20, quantity_remaining: 12, received_date: daysAgo(40), supplier_name: 'Sysmex Central Asia', purchase_price_kzt: 31500, storage_location: 'Полка B-1', status: 'active', created_at: daysAgo(40) },
  // Item 03 - EDTA tubes (low stock!)
  { id: 'b-03a', item_id: 'item-03', batch_number: 'VT-ED-88710', expiry_date: daysFromNow(200), quantity_received: 1000, quantity_remaining: 320, received_date: daysAgo(45), supplier_name: 'Greiner Bio-One', purchase_price_kzt: 44, storage_location: 'Стеллаж C-3', status: 'active', created_at: daysAgo(45) },
  // Item 04 - Gel tubes
  { id: 'b-04a', item_id: 'item-04', batch_number: 'VT-GL-99201', expiry_date: daysFromNow(180), quantity_received: 2000, quantity_remaining: 1200, received_date: daysAgo(30), supplier_name: 'Greiner Bio-One', purchase_price_kzt: 54, storage_location: 'Стеллаж C-3', status: 'active', created_at: daysAgo(30) },
  // Item 05 - Pipette tips 200
  { id: 'b-05a', item_id: 'item-05', batch_number: 'TIP200-44120', expiry_date: daysFromNow(365), quantity_received: 10000, quantity_remaining: 5000, received_date: daysAgo(50), supplier_name: 'Eppendorf KZ', purchase_price_kzt: 7, storage_location: 'Стеллаж D-1', status: 'active', created_at: daysAgo(50) },
  // Item 06 - Pipette tips 1000
  { id: 'b-06a', item_id: 'item-06', batch_number: 'TIP1K-55890', expiry_date: daysFromNow(300), quantity_received: 5000, quantity_remaining: 1800, received_date: daysAgo(60), supplier_name: 'Eppendorf KZ', purchase_price_kzt: 11, storage_location: 'Стеллаж D-1', status: 'active', created_at: daysAgo(60) },
  // Item 07 - Normal control serum
  { id: 'b-07a', item_id: 'item-07', batch_number: 'CTR-N-77210', expiry_date: daysFromNow(25), quantity_received: 10, quantity_remaining: 4, received_date: daysAgo(50), supplier_name: 'Randox', purchase_price_kzt: 17500, storage_location: 'Морозилка F-1', status: 'active', created_at: daysAgo(50) },
  { id: 'b-07b', item_id: 'item-07', batch_number: 'CTR-N-78800', expiry_date: daysFromNow(120), quantity_received: 5, quantity_remaining: 2, received_date: daysAgo(10), supplier_name: 'Randox', purchase_price_kzt: 18500, storage_location: 'Морозилка F-1', status: 'active', created_at: daysAgo(10) },
  // Item 08 - Pathological control
  { id: 'b-08a', item_id: 'item-08', batch_number: 'CTR-P-66120', expiry_date: daysFromNow(8), quantity_received: 8, quantity_remaining: 2, received_date: daysAgo(80), supplier_name: 'Randox', purchase_price_kzt: 21000, storage_location: 'Морозилка F-1', status: 'active', created_at: daysAgo(80) },
  { id: 'b-08b', item_id: 'item-08', batch_number: 'CTR-P-67900', expiry_date: daysFromNow(100), quantity_received: 5, quantity_remaining: 2, received_date: daysAgo(15), supplier_name: 'Randox', purchase_price_kzt: 23000, storage_location: 'Морозилка F-1', status: 'active', created_at: daysAgo(15) },
  // Item 09 - Calibrator (critically low!)
  { id: 'b-09a', item_id: 'item-09', batch_number: 'CAL-BC-11020', expiry_date: daysFromNow(60), quantity_received: 5, quantity_remaining: 2, received_date: daysAgo(45), supplier_name: 'BioSystems KZ', purchase_price_kzt: 63000, storage_location: 'Холод. A-3', status: 'active', created_at: daysAgo(45) },
  // Item 10 - Urine test strips
  { id: 'b-10a', item_id: 'item-10', batch_number: 'URI-TS-22340', expiry_date: daysFromNow(150), quantity_received: 50, quantity_remaining: 25, received_date: daysAgo(30), supplier_name: 'DIRUI KZ', purchase_price_kzt: 8200, storage_location: 'Полка B-3', status: 'active', created_at: daysAgo(30) },
  // Item 11 - PCR COVID
  { id: 'b-11a', item_id: 'item-11', batch_number: 'PCR-CV-99010', expiry_date: daysFromNow(20), quantity_received: 15, quantity_remaining: 5, received_date: daysAgo(35), supplier_name: 'DNA-Technology', purchase_price_kzt: 120000, storage_location: 'Морозилка F-2', status: 'active', created_at: daysAgo(35) },
  { id: 'b-11b', item_id: 'item-11', batch_number: 'PCR-CV-00230', expiry_date: daysFromNow(90), quantity_received: 5, quantity_remaining: 3, received_date: daysAgo(5), supplier_name: 'DNA-Technology', purchase_price_kzt: 128000, storage_location: 'Морозилка F-2', status: 'active', created_at: daysAgo(5) },
  // Item 12 - Gloves
  { id: 'b-12a', item_id: 'item-12', batch_number: 'GLV-M-44500', expiry_date: daysFromNow(500), quantity_received: 100, quantity_remaining: 45, received_date: daysAgo(40), supplier_name: 'MedGlove KZ', purchase_price_kzt: 2700, storage_location: 'Стеллаж E-1', status: 'active', created_at: daysAgo(40) },
  // Item 13 - Coagulation
  { id: 'b-13a', item_id: 'item-13', batch_number: 'COA-PT-33120', expiry_date: daysFromNow(75), quantity_received: 10, quantity_remaining: 7, received_date: daysAgo(25), supplier_name: 'Stago KZ', purchase_price_kzt: 37000, storage_location: 'Холод. A-4', status: 'active', created_at: daysAgo(25) },
  // Item 14 - Wash solution (running low)
  { id: 'b-14a', item_id: 'item-14', batch_number: 'WSH-AN-55670', expiry_date: daysFromNow(180), quantity_received: 30, quantity_remaining: 10, received_date: daysAgo(50), supplier_name: 'Sysmex Central Asia', purchase_price_kzt: 5200, storage_location: 'Полка B-2', status: 'active', created_at: daysAgo(50) },
  // Item 15 - IFA
  { id: 'b-15a', item_id: 'item-15', batch_number: 'IFA-RG-88010', expiry_date: daysFromNow(55), quantity_received: 8, quantity_remaining: 5, received_date: daysAgo(30), supplier_name: 'Vector-Best', purchase_price_kzt: 92000, storage_location: 'Холод. A-5', status: 'active', created_at: daysAgo(30) },
  // Some expired/depleted batches for history
  { id: 'b-01x', item_id: 'item-01', batch_number: 'GL-2024-7710', expiry_date: daysAgo(10), quantity_received: 10, quantity_remaining: 2, received_date: daysAgo(200), supplier_name: 'BioSystems KZ', purchase_price_kzt: 42000, storage_location: 'Холод. A-2', status: 'expired', created_at: daysAgo(200) },
  { id: 'b-03x', item_id: 'item-03', batch_number: 'VT-ED-77200', expiry_date: daysAgo(5), quantity_received: 1000, quantity_remaining: 0, received_date: daysAgo(300), supplier_name: 'Greiner Bio-One', purchase_price_kzt: 42, storage_location: 'Стеллаж C-3', status: 'depleted', created_at: daysAgo(300) },
];

// ── TRANSACTIONS (90 days of history) ───────────────────
function generateTransactions(): Transaction[] {
  const txns: Transaction[] = [];
  let txId = 1;

  // Daily consumption patterns for each item (avg per day)
  const dailyConsumption: Record<string, number> = {
    'item-01': 0.3, 'item-02': 0.4, 'item-03': 15, 'item-04': 20,
    'item-05': 80, 'item-06': 50, 'item-07': 0.2, 'item-08': 0.2,
    'item-09': 0.05, 'item-10': 1.5, 'item-11': 0.5, 'item-12': 1.5,
    'item-13': 0.3, 'item-14': 0.4, 'item-15': 0.15,
  };

  // Generate 90 days of consumption data
  for (let day = 90; day >= 1; day--) {
    const date = daysAgo(day);
    for (const [itemId, avgQty] of Object.entries(dailyConsumption)) {
      // Add some randomness (±40%)
      const variance = 0.6 + Math.random() * 0.8;
      // Add a seasonal bump for last 30 days (simulating flu season)
      const seasonalFactor = day <= 30 ? 1.15 : 1.0;
      const qty = Math.max(1, Math.round(avgQty * variance * seasonalFactor));

      if (Math.random() > 0.1) { // 90% chance of consumption on any given day
        txns.push({
          id: `txn-${String(txId++).padStart(4, '0')}`,
          item_id: itemId,
          batch_id: null,
          type: 'out',
          quantity: -qty,
          reason: 'Ежедневное потребление',
          recorded_by: 'u2',
          transaction_date: date,
          created_at: date,
        });
      }
    }
  }

  // Add some receiving transactions
  const receivings: Array<{ itemId: string; batchId: string; qty: number; daysAgo: number }> = [
    { itemId: 'item-01', batchId: 'b-01b', qty: 5, daysAgo: 20 },
    { itemId: 'item-02', batchId: 'b-02a', qty: 20, daysAgo: 40 },
    { itemId: 'item-03', batchId: 'b-03a', qty: 1000, daysAgo: 45 },
    { itemId: 'item-04', batchId: 'b-04a', qty: 2000, daysAgo: 30 },
    { itemId: 'item-05', batchId: 'b-05a', qty: 10000, daysAgo: 50 },
    { itemId: 'item-07', batchId: 'b-07b', qty: 5, daysAgo: 10 },
    { itemId: 'item-08', batchId: 'b-08b', qty: 5, daysAgo: 15 },
    { itemId: 'item-11', batchId: 'b-11b', qty: 5, daysAgo: 5 },
    { itemId: 'item-14', batchId: 'b-14a', qty: 30, daysAgo: 50 },
    { itemId: 'item-15', batchId: 'b-15a', qty: 8, daysAgo: 30 },
  ];

  for (const r of receivings) {
    txns.push({
      id: `txn-${String(txId++).padStart(4, '0')}`,
      item_id: r.itemId,
      batch_id: r.batchId,
      type: 'in',
      quantity: r.qty,
      reason: 'Получение от поставщика',
      recorded_by: 'u2',
      transaction_date: daysAgo(r.daysAgo),
      created_at: daysAgo(r.daysAgo),
    });
  }

  // A disposal
  txns.push({
    id: `txn-${String(txId++).padStart(4, '0')}`,
    item_id: 'item-01',
    batch_id: 'b-01x',
    type: 'disposal',
    quantity: -2,
    reason: 'Истек срок годности партии GL-2024-7710',
    recorded_by: 'u2',
    transaction_date: daysAgo(10),
    created_at: daysAgo(10),
  });

  return txns;
}

export const mockTransactions: Transaction[] = generateTransactions();

// ── FORECASTS ───────────────────────────────────────────
export const mockForecasts: Forecast[] = [
  { id: 'f-01', item_id: 'item-01', avg_daily_consumption: 0.35, trend_direction: 'increasing', trend_pct_change: 12, predicted_stockout_date: daysFromNow(8), recommended_order_qty: 10, recommended_order_date: daysAgo(6), confidence: 'high', calculated_at: daysAgo(0) },
  { id: 'f-02', item_id: 'item-02', avg_daily_consumption: 0.45, trend_direction: 'stable', trend_pct_change: 3, predicted_stockout_date: daysFromNow(26), recommended_order_qty: 15, recommended_order_date: daysFromNow(5), confidence: 'high', calculated_at: daysAgo(0) },
  { id: 'f-03', item_id: 'item-03', avg_daily_consumption: 17, trend_direction: 'increasing', trend_pct_change: 15, predicted_stockout_date: daysFromNow(18), recommended_order_qty: 1000, recommended_order_date: daysFromNow(8), confidence: 'high', calculated_at: daysAgo(0) },
  { id: 'f-04', item_id: 'item-04', avg_daily_consumption: 22, trend_direction: 'stable', trend_pct_change: 2, predicted_stockout_date: daysFromNow(54), recommended_order_qty: 1500, recommended_order_date: daysFromNow(44), confidence: 'high', calculated_at: daysAgo(0) },
  { id: 'f-05', item_id: 'item-05', avg_daily_consumption: 90, trend_direction: 'stable', trend_pct_change: 5, predicted_stockout_date: daysFromNow(55), recommended_order_qty: 5000, recommended_order_date: daysFromNow(48), confidence: 'high', calculated_at: daysAgo(0) },
  { id: 'f-06', item_id: 'item-06', avg_daily_consumption: 55, trend_direction: 'stable', trend_pct_change: 4, predicted_stockout_date: daysFromNow(32), recommended_order_qty: 3000, recommended_order_date: daysFromNow(25), confidence: 'high', calculated_at: daysAgo(0) },
  { id: 'f-07', item_id: 'item-07', avg_daily_consumption: 0.22, trend_direction: 'stable', trend_pct_change: 2, predicted_stockout_date: daysFromNow(27), recommended_order_qty: 10, recommended_order_date: daysAgo(3), confidence: 'medium', calculated_at: daysAgo(0) },
  { id: 'f-08', item_id: 'item-08', avg_daily_consumption: 0.25, trend_direction: 'increasing', trend_pct_change: 18, predicted_stockout_date: daysFromNow(16), recommended_order_qty: 10, recommended_order_date: daysAgo(14), confidence: 'medium', calculated_at: daysAgo(0) },
  { id: 'f-09', item_id: 'item-09', avg_daily_consumption: 0.06, trend_direction: 'stable', trend_pct_change: 1, predicted_stockout_date: daysFromNow(33), recommended_order_qty: 5, recommended_order_date: daysFromNow(3), confidence: 'medium', calculated_at: daysAgo(0) },
  { id: 'f-10', item_id: 'item-10', avg_daily_consumption: 1.7, trend_direction: 'increasing', trend_pct_change: 10, predicted_stockout_date: daysFromNow(14), recommended_order_qty: 40, recommended_order_date: daysFromNow(0), confidence: 'high', calculated_at: daysAgo(0) },
  { id: 'f-11', item_id: 'item-11', avg_daily_consumption: 0.55, trend_direction: 'decreasing', trend_pct_change: 20, predicted_stockout_date: daysFromNow(14), recommended_order_qty: 10, recommended_order_date: daysAgo(7), confidence: 'high', calculated_at: daysAgo(0) },
  { id: 'f-12', item_id: 'item-12', avg_daily_consumption: 1.6, trend_direction: 'stable', trend_pct_change: 3, predicted_stockout_date: daysFromNow(28), recommended_order_qty: 20, recommended_order_date: daysFromNow(23), confidence: 'high', calculated_at: daysAgo(0) },
  { id: 'f-13', item_id: 'item-13', avg_daily_consumption: 0.32, trend_direction: 'stable', trend_pct_change: 5, predicted_stockout_date: daysFromNow(21), recommended_order_qty: 8, recommended_order_date: daysFromNow(0), confidence: 'high', calculated_at: daysAgo(0) },
  { id: 'f-14', item_id: 'item-14', avg_daily_consumption: 0.45, trend_direction: 'increasing', trend_pct_change: 8, predicted_stockout_date: daysFromNow(22), recommended_order_qty: 20, recommended_order_date: daysFromNow(12), confidence: 'high', calculated_at: daysAgo(0) },
  { id: 'f-15', item_id: 'item-15', avg_daily_consumption: 0.18, trend_direction: 'stable', trend_pct_change: 3, predicted_stockout_date: daysFromNow(27), recommended_order_qty: 6, recommended_order_date: daysAgo(1), confidence: 'medium', calculated_at: daysAgo(0) },
];

// ── ALERTS ──────────────────────────────────────────────
export const mockAlerts: Alert[] = [
  // Critical
  { id: 'a-01', item_id: 'item-01', batch_id: 'b-01a', alert_type: 'expiring_soon', severity: 'critical', message: 'Партия GL-2025-0891 реагента глюкозы истекает через 12 дней. Используйте в первую очередь (FEFO).', is_resolved: false, resolved_at: null, created_at: daysAgo(2) },
  { id: 'a-02', item_id: 'item-01', batch_id: null, alert_type: 'low_stock', severity: 'critical', message: 'Реагент глюкозы: текущий запас (3) ниже минимального уровня (5). Срочно закажите!', is_resolved: false, resolved_at: null, created_at: daysAgo(1) },
  { id: 'a-03', item_id: 'item-08', batch_id: 'b-08a', alert_type: 'expiring_soon', severity: 'critical', message: 'Контрольная сыворотка патологическая (партия CTR-P-66120) истекает через 8 дней!', is_resolved: false, resolved_at: null, created_at: daysAgo(1) },
  { id: 'a-04', item_id: 'item-09', batch_id: null, alert_type: 'low_stock', severity: 'critical', message: 'Калибратор: осталось 2 набора. При сроке доставки 30 дней необходимо заказать срочно!', is_resolved: false, resolved_at: null, created_at: daysAgo(1) },
  // Warning
  { id: 'a-05', item_id: 'item-03', batch_id: null, alert_type: 'stockout_predicted', severity: 'warning', message: 'Пробирки ЭДТА: прогнозируемый дефицит через 18 дней. Рекомендуется заказать 1000 шт.', is_resolved: false, resolved_at: null, created_at: daysAgo(1) },
  { id: 'a-06', item_id: 'item-11', batch_id: 'b-11a', alert_type: 'expiring_soon', severity: 'warning', message: 'ПЦР-реагент COVID-19 (партия PCR-CV-99010): истекает через 20 дней. Осталось 5 наборов.', is_resolved: false, resolved_at: null, created_at: daysAgo(3) },
  { id: 'a-07', item_id: 'item-14', batch_id: null, alert_type: 'stockout_predicted', severity: 'warning', message: 'Промывочный раствор: прогноз дефицита через 22 дня. Запас ниже минимума.', is_resolved: false, resolved_at: null, created_at: daysAgo(1) },
  { id: 'a-08', item_id: 'item-07', batch_id: 'b-07a', alert_type: 'expiring_soon', severity: 'warning', message: 'Контрольная сыворотка нормальная (партия CTR-N-77210): истекает через 25 дней.', is_resolved: false, resolved_at: null, created_at: daysAgo(2) },
  // Info
  { id: 'a-09', item_id: 'item-10', batch_id: null, alert_type: 'stockout_predicted', severity: 'info', message: 'Тест-полоски мочи: запас на 14 дней. Рекомендуем заказать при следующей поставке.', is_resolved: false, resolved_at: null, created_at: daysAgo(1) },
  { id: 'a-10', item_id: 'item-13', batch_id: null, alert_type: 'stockout_predicted', severity: 'info', message: 'Реагент коагулограммы: запас на 21 день, заказ рекомендуется на этой неделе.', is_resolved: false, resolved_at: null, created_at: daysAgo(1) },
  // Resolved
  { id: 'a-11', item_id: 'item-01', batch_id: 'b-01x', alert_type: 'expired', severity: 'critical', message: 'Партия GL-2024-7710 истекла. Утилизировано 2 набора. Потери: 84,000 ₸', is_resolved: true, resolved_at: daysAgo(10), created_at: daysAgo(15) },
];

// ── Helper functions ────────────────────────────────────
export function getItemById(id: string): Item | undefined {
  return mockItems.find(i => i.id === id);
}

export function getBatchesForItem(itemId: string): InventoryBatch[] {
  return mockBatches.filter(b => b.item_id === itemId);
}

export function getTransactionsForItem(itemId: string): Transaction[] {
  return mockTransactions.filter(t => t.item_id === itemId);
}

export function getForecastForItem(itemId: string): Forecast | undefined {
  return mockForecasts.find(f => f.item_id === itemId);
}

export function getAlertsForItem(itemId: string): Alert[] {
  return mockAlerts.filter(a => a.item_id === itemId);
}

export function getActiveAlerts(): Alert[] {
  return mockAlerts.filter(a => !a.is_resolved);
}

export function getConsumptionDataForChart(itemId: string, days: number = 30): Array<{ date: string; quantity: number }> {
  const txns = mockTransactions
    .filter(t => t.item_id === itemId && t.type === 'out')
    .filter(t => {
      const txDate = new Date(t.transaction_date);
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - days);
      return txDate >= cutoff;
    });

  const byDate: Record<string, number> = {};
  for (const t of txns) {
    byDate[t.transaction_date] = (byDate[t.transaction_date] || 0) + Math.abs(t.quantity);
  }

  return Object.entries(byDate)
    .map(([date, quantity]) => ({ date, quantity }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function getDashboardMetrics() {
  const activeAlerts = getActiveAlerts();
  const criticalAlerts = activeAlerts.filter(a => a.severity === 'critical').length;
  const warningAlerts = activeAlerts.filter(a => a.severity === 'warning').length;

  const expiringBatches = mockBatches.filter(b => {
    if (b.status !== 'active') return false;
    const expDate = new Date(b.expiry_date);
    const in30 = new Date();
    in30.setDate(in30.getDate() + 30);
    return expDate <= in30;
  });

  const lowStockItems = mockItems.filter(i => i.current_stock <= i.min_stock_level);

  const totalValue = mockItems.reduce((sum, i) => sum + (i.current_stock * i.avg_price_kzt), 0);

  // Waste this month (from disposals)
  const thisMonth = new Date();
  thisMonth.setDate(1);
  const wasteThisMonth = mockTransactions
    .filter(t => t.type === 'disposal' && new Date(t.transaction_date) >= thisMonth)
    .reduce((sum, t) => {
      const item = getItemById(t.item_id);
      return sum + Math.abs(t.quantity) * (item?.avg_price_kzt || 0);
    }, 0);

  const stockoutRisk = mockForecasts.filter(f => {
    const days = Math.ceil((new Date(f.predicted_stockout_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return days <= 14;
  }).length;

  return {
    totalItems: mockItems.length,
    totalValue,
    criticalAlerts,
    warningAlerts,
    expiringIn30Days: expiringBatches.length,
    lowStockItems: lowStockItems.length,
    wasteThisMonth,
    stockoutRisk,
  };
}
