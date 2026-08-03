export interface ReportSummary {
  gross_revenue: number;
  completed_orders: number;
  total_orders: number;
  average_order_value: number;
  new_customers: number;
  reservations: number;
}

export interface DailySalesPoint { date: string; revenue: number; orders: number }
export interface StatusMetric { status: string; count: number }
export interface TypeMetric { type: string; count: number; revenue: number }
export interface PaymentMetric { method: string; count: number; revenue: number }
export interface TopItemMetric { item_name: string; quantity: number; revenue: number }
export interface TopCustomerMetric { id: string; full_name: string; phone: string; order_count: number; total_spent: number }

export interface RestaurantReport {
  date_from: string;
  date_to: string;
  summary: ReportSummary;
  daily_sales: DailySalesPoint[];
  orders_by_status: StatusMetric[];
  orders_by_type: TypeMetric[];
  payments: PaymentMetric[];
  top_items: TopItemMetric[];
  top_customers: TopCustomerMetric[];
  customer_summary: { total_customers: number; repeat_customers: number; blocked_customers: number };
  reservation_statuses: StatusMetric[];
}
