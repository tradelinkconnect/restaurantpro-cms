import { useEffect, useMemo, useState, type ReactNode } from "react";
import { BarChart3, CalendarDays, Download, RefreshCw, ShoppingBag, Users, WalletCards } from "lucide-react";
import { fetchRestaurantReport, reportToCsv } from "../lib/reports";
import type { RestaurantReport } from "../types/report";
import { useWebsiteSettings } from "../hooks/useWebsiteSettings";

function isoDate(date: Date) { return date.toISOString().slice(0, 10); }
function startOfMonth() { const d = new Date(); return isoDate(new Date(d.getFullYear(), d.getMonth(), 1)); }

export default function ReportsAnalytics() {
  const { settings } = useWebsiteSettings();
  const [dateFrom, setDateFrom] = useState(startOfMonth());
  const [dateTo, setDateTo] = useState(isoDate(new Date()));
  const [report, setReport] = useState<RestaurantReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const currency = settings.currency || "PKR";
  const money = useMemo(() => new Intl.NumberFormat("en-PK", { style: "currency", currency, maximumFractionDigits: 0 }), [currency]);

  async function load() {
    if (!dateFrom || !dateTo) return;
    setLoading(true); setError("");
    try { setReport(await fetchRestaurantReport(dateFrom, dateTo)); }
    catch (e) { setError(e instanceof Error ? e.message : "Unable to load reports."); }
    finally { setLoading(false); }
  }

  useEffect(() => { document.title = "Reports & Analytics | RestaurantPro"; void load(); }, []);

  function exportCsv() {
    if (!report) return;
    const blob = new Blob([reportToCsv(report)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `restaurantpro-report-${report.date_from}-to-${report.date_to}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  const maxRevenue = Math.max(...(report?.daily_sales.map((x) => Number(x.revenue)) ?? [0]), 1);

  return <div className="space-y-6">
    <section className="flex flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-6 lg:flex-row lg:items-end lg:justify-between">
      <div><p className="text-sm font-semibold uppercase tracking-wider text-amber-400">Management intelligence</p><h1 className="mt-2 text-3xl font-bold">Reports & Analytics</h1><p className="mt-2 text-zinc-400">Sales, orders, customers and reservations in one permission-controlled view.</p></div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm text-zinc-400">From<input type="date" value={dateFrom} max={dateTo} onChange={(e)=>setDateFrom(e.target.value)} className="mt-1 block rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-white"/></label>
        <label className="text-sm text-zinc-400">To<input type="date" value={dateTo} min={dateFrom} onChange={(e)=>setDateTo(e.target.value)} className="mt-1 block rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-white"/></label>
        <button onClick={()=>void load()} disabled={loading} className="flex items-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 font-bold hover:bg-amber-500 disabled:opacity-60"><RefreshCw className={`w-4 ${loading?"animate-spin":""}`}/>Refresh</button>
        <button onClick={exportCsv} disabled={!report} className="flex items-center gap-2 rounded-xl border border-zinc-700 px-4 py-2.5 font-bold hover:bg-zinc-800 disabled:opacity-50"><Download className="w-4"/>Export CSV</button>
      </div>
    </section>

    {error && <div role="alert" className="rounded-xl border border-red-800 bg-red-950/60 p-4 text-red-200">{error}</div>}
    {loading && !report ? <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-10 text-center text-zinc-400">Loading report data…</div> : null}

    {report && <>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        <Kpi icon={<WalletCards/>} label="Gross revenue" value={money.format(Number(report.summary.gross_revenue))}/>
        <Kpi icon={<ShoppingBag/>} label="Completed orders" value={String(report.summary.completed_orders)}/>
        <Kpi icon={<BarChart3/>} label="Average order" value={money.format(Number(report.summary.average_order_value))}/>
        <Kpi icon={<Users/>} label="New customers" value={String(report.summary.new_customers)}/>
        <Kpi icon={<CalendarDays/>} label="Reservations" value={String(report.summary.reservations)}/>
        <Kpi icon={<ShoppingBag/>} label="All orders" value={String(report.summary.total_orders)}/>
      </section>

      <section className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <article className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5"><h2 className="text-xl font-bold">Daily completed sales</h2><p className="text-sm text-zinc-500">Revenue trend for the selected period</p><div className="mt-6 flex h-64 items-end gap-1 overflow-x-auto border-b border-zinc-700 pb-2">{report.daily_sales.map((point)=><div key={point.date} className="group flex min-w-5 flex-1 flex-col items-center justify-end" title={`${point.date}: ${money.format(Number(point.revenue))}, ${point.orders} orders`}><div className="w-full rounded-t bg-amber-600 transition hover:bg-amber-400" style={{height:`${Math.max((Number(point.revenue)/maxRevenue)*210, Number(point.revenue)>0?4:1)}px`}}/><span className="mt-2 hidden text-[10px] text-zinc-500 2xl:block">{point.date.slice(5)}</span></div>)}</div></article>
        <MetricList title="Orders by status" items={report.orders_by_status.map(x=>({label:humanize(x.status),value:String(x.count)}))}/>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <MetricList title="Order channels" items={report.orders_by_type.map(x=>({label:humanize(x.type),value:`${x.count} · ${money.format(Number(x.revenue))}`}))}/>
        <MetricList title="Payment methods" items={report.payments.map(x=>({label:humanize(x.method),value:`${x.count} · ${money.format(Number(x.revenue))}`}))}/>
        <MetricList title="Reservations by status" items={report.reservation_statuses.map(x=>({label:humanize(x.status),value:String(x.count)}))}/>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <DataTable title="Top-selling menu items" headers={["Item","Qty","Revenue"]} rows={report.top_items.map(x=>[x.item_name,String(x.quantity),money.format(Number(x.revenue))])}/>
        <DataTable title="Top customers" headers={["Customer","Orders","Lifetime spending"]} rows={report.top_customers.map(x=>[x.full_name,String(x.order_count),money.format(Number(x.total_spent))])}/>
      </section>

      <section className="grid gap-4 md:grid-cols-3"><Kpi icon={<Users/>} label="Total customers" value={String(report.customer_summary.total_customers)}/><Kpi icon={<Users/>} label="Repeat customers" value={String(report.customer_summary.repeat_customers)}/><Kpi icon={<Users/>} label="Blocked customers" value={String(report.customer_summary.blocked_customers)}/></section>
    </>}
  </div>;
}

function Kpi({icon,label,value}:{icon:ReactNode;label:string;value:string}) { return <article className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5"><div className="text-amber-400">{icon}</div><p className="mt-4 text-sm text-zinc-500">{label}</p><strong className="mt-1 block text-2xl">{value}</strong></article>; }
function MetricList({title,items}:{title:string;items:{label:string;value:string}[]}) { return <article className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5"><h2 className="text-lg font-bold">{title}</h2><div className="mt-4 space-y-3">{items.length?items.map(item=><div key={item.label} className="flex items-center justify-between gap-4 border-b border-zinc-800 pb-3 text-sm"><span className="text-zinc-400">{item.label}</span><strong>{item.value}</strong></div>):<p className="text-sm text-zinc-500">No data in this period.</p>}</div></article>; }
function DataTable({title,headers,rows}:{title:string;headers:string[];rows:string[][]}) { return <article className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900"><h2 className="p-5 text-lg font-bold">{title}</h2><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-zinc-950 text-zinc-400"><tr>{headers.map(h=><th key={h} className="px-5 py-3">{h}</th>)}</tr></thead><tbody>{rows.length?rows.map((row,i)=><tr key={`${row[0]}-${i}`} className="border-t border-zinc-800">{row.map((cell,j)=><td key={j} className={`px-5 py-3 ${j===0?"font-medium":"text-zinc-400"}`}>{cell}</td>)}</tr>):<tr><td colSpan={headers.length} className="px-5 py-8 text-center text-zinc-500">No data in this period.</td></tr>}</tbody></table></div></article>; }
function humanize(value:string){return value.replaceAll("_"," ").replace(/\b\w/g,c=>c.toUpperCase());}
