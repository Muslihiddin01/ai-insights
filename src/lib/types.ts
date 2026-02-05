export type ItemCategory = 'reagent' | 'consumable' | 'control' | 'calibrator' | 'collection';

export type BatchStatus = 'active' | 'depleted' | 'expired' | 'disposed';

export type TransactionType = 'in' | 'out' | 'adjustment' | 'disposal';

export type TrendDirection = 'increasing' | 'stable' | 'decreasing';

export type ForecastConfidence = 'high' | 'medium' | 'low';

export type AlertType = 'low_stock' | 'expiring_soon' | 'stockout_predicted' | 'expired';

export type AlertSeverity = 'critical' | 'warning' | 'info';

export type UserRole = 'admin' | 'warehouse_manager' | 'viewer';

export interface Item {
  id: string;
  name_ru: string;
  sku: string;
  category: ItemCategory;
  unit: string;
  min_stock_level: number;
  safety_stock_days: number;
  lead_time_days: number;
  storage_temp: string;
  avg_price_kzt: number;
  is_active: boolean;
  current_stock: number;
  created_at: string;
  updated_at: string;
}

export interface InventoryBatch {
  id: string;
  item_id: string;
  batch_number: string;
  expiry_date: string;
  quantity_received: number;
  quantity_remaining: number;
  received_date: string;
  supplier_name: string;
  purchase_price_kzt: number;
  storage_location: string;
  status: BatchStatus;
  created_at: string;
}

export interface Transaction {
  id: string;
  item_id: string;
  batch_id: string | null;
  type: TransactionType;
  quantity: number;
  reason: string;
  recorded_by: string;
  transaction_date: string;
  created_at: string;
}

export interface Forecast {
  id: string;
  item_id: string;
  avg_daily_consumption: number;
  trend_direction: TrendDirection;
  trend_pct_change: number;
  predicted_stockout_date: string;
  recommended_order_qty: number;
  recommended_order_date: string;
  confidence: ForecastConfidence;
  calculated_at: string;
}

export interface Alert {
  id: string;
  item_id: string;
  batch_id: string | null;
  alert_type: AlertType;
  severity: AlertSeverity;
  message: string;
  is_resolved: boolean;
  resolved_at: string | null;
  created_at: string;
}

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  branch_id: string;
}

export interface DashboardMetrics {
  totalItems: number;
  totalValue: number;
  criticalAlerts: number;
  warningAlerts: number;
  expiringIn30Days: number;
  lowStockItems: number;
  wasteThisMonth: number;
  stockoutRisk: number;
}

export interface PurchaseRecommendation {
  item: Item;
  forecast: Forecast;
  urgency: 'critical' | 'high' | 'medium' | 'low';
  estimated_cost: number;
  days_until_stockout: number;
}

export interface ExpiryReportItem {
  item: Item;
  batch: InventoryBatch;
  days_until_expiry: number;
  urgency: 'critical' | 'warning' | 'info';
  suggested_action: string;
}
