import { supabase } from "./supabase";
import type { RestaurantReport } from "../types/report";

export async function fetchRestaurantReport(dateFrom: string, dateTo: string): Promise<RestaurantReport> {
  const { data, error } = await supabase.rpc("get_restaurant_reports", {
    date_from: dateFrom,
    date_to: dateTo,
  });
  if (error) throw error;
  return data as RestaurantReport;
}

export function reportToCsv(report: RestaurantReport): string {
  const rows: Array<Array<string | number>> = [
    ["RestaurantPro Report", `${report.date_from} to ${report.date_to}`],
    [],
    ["Summary", "Value"],
    ["Gross revenue", report.summary.gross_revenue],
    ["Completed orders", report.summary.completed_orders],
    ["Total orders", report.summary.total_orders],
    ["Average order value", report.summary.average_order_value],
    ["New customers", report.summary.new_customers],
    ["Reservations", report.summary.reservations],
    [],
    ["Daily sales"],
    ["Date", "Revenue", "Orders"],
    ...report.daily_sales.map((x) => [x.date, x.revenue, x.orders]),
    [],
    ["Top menu items"],
    ["Item", "Quantity", "Revenue"],
    ...report.top_items.map((x) => [x.item_name, x.quantity, x.revenue]),
    [],
    ["Top customers"],
    ["Customer", "Phone", "Orders", "Lifetime spending"],
    ...report.top_customers.map((x) => [x.full_name, x.phone, x.order_count, x.total_spent]),
  ];
  return rows.map((row) => row.map(csvCell).join(",")).join("\n");
}

function csvCell(value: string | number): string {
  const text = String(value ?? "");
  return `"${text.replaceAll('"', '""')}"`;
}
