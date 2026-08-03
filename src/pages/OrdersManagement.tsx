import { useEffect, useMemo, useState } from 'react';
import { Search, ShoppingBag, RefreshCw, Trash2, BadgeCheck } from 'lucide-react';
import { deleteOrder, listOrders, orderStatusLabel, paymentStatusLabel, updateOrder } from '../lib/orders';
import type { OrderRecord, OrderStatus, PaymentStatus } from '../types/order';

const statuses = Object.keys(orderStatusLabel) as OrderStatus[];
const paymentStatuses = Object.keys(paymentStatusLabel) as PaymentStatus[];

export default function OrdersManagement({ mode = 'all' }: { mode?: 'all' | 'active' | 'history' }) {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | OrderStatus>('all');
  const [selected, setSelected] = useState<OrderRecord | null>(null);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true); setError('');
    try { setOrders(await listOrders()); } catch (e) { setError(e instanceof Error ? e.message : 'Unable to load orders.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { document.title = `${mode === 'history' ? 'Order History' : mode === 'active' ? 'Active Orders' : 'Orders'} | RestaurantPro`; void load(); }, [mode]);

  const filtered = useMemo(() => orders.filter((order) => {
    const haystack = `${order.order_number} ${order.customer_name} ${order.customer_phone} ${order.customer_email ?? ''}`.toLowerCase();
    const modeMatch = mode === 'active' ? !['completed','cancelled'].includes(order.status) : mode === 'history' ? ['completed','cancelled'].includes(order.status) : true;
    return haystack.includes(query.toLowerCase()) && (status === 'all' || order.status === status) && modeMatch;
  }), [orders, query, status]);

  const totals = useMemo(() => ({
    count: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    revenue: orders.filter(o => o.status === 'completed').reduce((sum, o) => sum + Number(o.total_amount), 0),
  }), [orders]);

  const patch = async (order: OrderRecord, updates: Partial<Pick<OrderRecord, 'status' | 'payment_status' | 'admin_notes'>>) => {
    try {
      const updated = await updateOrder(order.id, updates);
      setOrders(current => current.map(item => item.id === updated.id ? updated : item));
      setSelected(updated);
    } catch (e) { alert(e instanceof Error ? e.message : 'Update failed.'); }
  };

  const remove = async (order: OrderRecord) => {
    if (!confirm(`Delete order ${order.order_number}? Use this only for test orders.`)) return;
    await deleteOrder(order.id);
    setOrders(current => current.filter(item => item.id !== order.id));
    if (selected?.id === order.id) setSelected(null);
  };

  return <div className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-3xl font-bold">{mode === 'history' ? 'Order History' : mode === 'active' ? 'Active Orders' : 'Orders Management'}</h1><p className="mt-1 text-zinc-400">{mode === 'history' ? 'Review completed and cancelled orders.' : 'Review customer orders, payments and fulfilment status.'}</p></div><button onClick={() => void load()} className="flex items-center gap-2 rounded-xl border border-zinc-700 px-4 py-2"><RefreshCw className="w-4"/>Refresh</button></div>
    {error && <div className="rounded-xl border border-red-800 bg-red-950/40 p-4 text-red-300">{error}</div>}
    <div className="grid gap-4 md:grid-cols-3"><Summary label="Total orders" value={totals.count}/><Summary label="Pending" value={totals.pending}/><Summary label="Completed revenue" value={`Rs. ${totals.revenue.toLocaleString()}`}/></div>
    <div className="grid gap-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-4 md:grid-cols-[1fr_220px]"><label className="relative"><Search className="absolute left-3 top-3 w-4 text-zinc-500"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search order, customer, phone or email" className="w-full rounded-xl border border-zinc-700 bg-zinc-950 py-2.5 pl-10 pr-3"/></label><select value={status} onChange={e=>setStatus(e.target.value as 'all'|OrderStatus)} className="rounded-xl border border-zinc-700 bg-zinc-950 px-3"><option value="all">All statuses</option>{statuses.map(s=><option key={s} value={s}>{orderStatusLabel[s]}</option>)}</select></div>
    <div className="grid gap-6 xl:grid-cols-[1.3fr_.9fr]">
      <section className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">{loading ? <p className="p-6 text-zinc-400">Loading orders…</p> : filtered.length === 0 ? <p className="p-6 text-zinc-400">No orders found.</p> : <div className="divide-y divide-zinc-800">{filtered.map(order=><button key={order.id} onClick={()=>setSelected(order)} className="w-full p-4 text-left hover:bg-zinc-800/70"><div className="flex items-start justify-between gap-3"><div><div className="flex items-center gap-2"><ShoppingBag className="w-4 text-amber-400"/><strong>{order.order_number}</strong></div><p className="mt-1 flex items-center gap-1 text-sm text-zinc-300">{order.customer_name} · {order.customer_phone}{order.phone_verified && <BadgeCheck className="w-4 text-emerald-400"/>}</p><p className="text-xs text-zinc-500">{new Date(order.created_at).toLocaleString()} · {order.order_type}</p></div><div className="text-right"><p className="font-bold text-amber-400">Rs. {Number(order.total_amount).toLocaleString()}</p><span className="text-xs text-zinc-400">{orderStatusLabel[order.status]}</span></div></div></button>)}</div>}</section>
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">{!selected ? <p className="text-zinc-400">Select an order to view details.</p> : <div className="space-y-5"><div className="flex justify-between"><div><p className="text-xs uppercase text-zinc-500">Order</p><h2 className="text-xl font-bold">{selected.order_number}</h2></div><button onClick={()=>void remove(selected)} className="text-red-400"><Trash2 className="w-5"/></button></div><Detail label="Customer" value={`${selected.customer_name} · ${selected.customer_phone}`}/><Detail label="Mobile verification" value={selected.phone_verified ? 'Verified' : 'Not required / unverified'}/><Detail label="Type" value={selected.order_type}/><Detail label="Address" value={selected.delivery_address || 'Pickup'}/><Detail label="Payment" value={`${selected.payment_method} · ${paymentStatusLabel[selected.payment_status]}`}/><div><label className="text-xs text-zinc-500">Order status</label><select value={selected.status} onChange={e=>void patch(selected,{status:e.target.value as OrderStatus})} className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-950 p-2">{statuses.map(s=><option key={s} value={s}>{orderStatusLabel[s]}</option>)}</select></div><div><label className="text-xs text-zinc-500">Payment status</label><select value={selected.payment_status} onChange={e=>void patch(selected,{payment_status:e.target.value as PaymentStatus})} className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-950 p-2">{paymentStatuses.map(s=><option key={s} value={s}>{paymentStatusLabel[s]}</option>)}</select></div><div><p className="mb-2 text-xs uppercase text-zinc-500">Items</p><div className="space-y-2">{selected.order_items?.map(item=><div key={item.id} className="flex justify-between rounded-xl bg-zinc-950 p-3 text-sm"><span>{item.quantity} × {item.item_name}</span><span>Rs. {Number(item.total_price).toLocaleString()}</span></div>)}</div></div><Detail label="Total" value={`Rs. ${Number(selected.total_amount).toLocaleString()}`}/><div><label className="text-xs text-zinc-500">Internal notes</label><textarea defaultValue={selected.admin_notes ?? ''} onBlur={e=>void patch(selected,{admin_notes:e.target.value||null})} rows={3} className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-950 p-3"/></div></div>}</section>
    </div>
  </div>;
}

function Summary({label,value}:{label:string;value:string|number}) { return <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5"><p className="text-sm text-zinc-500">{label}</p><p className="mt-2 text-2xl font-bold">{value}</p></div>; }
function Detail({label,value}:{label:string;value:string}) { return <div><p className="text-xs uppercase text-zinc-500">{label}</p><p className="mt-1 text-sm text-zinc-200">{value}</p></div>; }
