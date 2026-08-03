import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Search, Users, ShoppingBag, CalendarCheck, Ban, ChevronRight, BadgeCheck } from 'lucide-react';
import { listCustomers } from '../lib/customers';
import type { CustomerRecord } from '../types/customer';
import { useWebsiteSettings } from '../hooks/useWebsiteSettings';

export default function CustomersManagement() {
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'blocked'>('all');
  const { settings } = useWebsiteSettings();

  useEffect(() => { document.title = 'Customers | RestaurantPro'; void load(); }, []);
  async function load() {
    setLoading(true); setError('');
    try { setCustomers(await listCustomers()); }
    catch (err) { setError(err instanceof Error ? err.message : 'Unable to load customers.'); }
    finally { setLoading(false); }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter(customer => {
      const matchesSearch = !q || [customer.full_name, customer.phone, customer.email ?? ''].some(value => value.toLowerCase().includes(q));
      const matchesFilter = filter === 'all' || (filter === 'blocked' ? customer.is_blocked : !customer.is_blocked);
      return matchesSearch && matchesFilter;
    });
  }, [customers, search, filter]);

  const totalRevenue = customers.reduce((sum, customer) => sum + Number(customer.total_spent || 0), 0);
  const currency = settings.currency || 'PKR';

  return <div className="space-y-6">
    <header><p className="text-sm font-semibold uppercase tracking-wider text-amber-400">CRM</p><h1 className="mt-1 text-3xl font-bold">Customers</h1><p className="mt-2 text-zinc-400">Profiles are created automatically from online orders and reservations.</p></header>

    <section className="grid gap-4 md:grid-cols-4">
      <Metric icon={<Users />} label="Total customers" value={customers.length.toString()} />
      <Metric icon={<ShoppingBag />} label="Total orders" value={customers.reduce((s,c)=>s+c.order_count,0).toString()} />
      <Metric icon={<CalendarCheck />} label="Reservations" value={customers.reduce((s,c)=>s+c.reservation_count,0).toString()} />
      <Metric icon={<ShoppingBag />} label="Completed revenue" value={`${currency} ${totalRevenue.toLocaleString()}`} />
    </section>

    <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
      <div className="grid gap-3 md:grid-cols-[1fr_auto]">
        <label className="flex items-center gap-3 rounded-xl border border-zinc-700 bg-zinc-950 px-4"><Search className="w-4 text-zinc-500"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search name, phone or email" className="w-full bg-transparent py-3 outline-none"/></label>
        <select value={filter} onChange={e=>setFilter(e.target.value as typeof filter)} className="rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3"><option value="all">All customers</option><option value="active">Active</option><option value="blocked">Blocked</option></select>
      </div>
    </section>

    {error && <div className="rounded-xl border border-red-900 bg-red-950/40 p-4 text-red-300">{error}</div>}
    <section className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
      {loading ? <p className="p-8 text-zinc-400">Loading customers…</p> : filtered.length === 0 ? <p className="p-8 text-zinc-400">No matching customers found.</p> : <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-b border-zinc-800 bg-zinc-950/60 text-zinc-400"><tr><th className="p-4">Customer</th><th className="p-4">Orders</th><th className="p-4">Reservations</th><th className="p-4">Total spent</th><th className="p-4">Status</th><th className="p-4"></th></tr></thead><tbody>{filtered.map(customer=><tr key={customer.id} className="border-b border-zinc-800 last:border-0 hover:bg-zinc-800/40"><td className="p-4"><strong>{customer.full_name}</strong><p className="flex items-center gap-1 text-zinc-400">{customer.phone}{customer.phone_verified_at && <BadgeCheck className="w-4 text-emerald-400" aria-label="Verified mobile"/>}</p><p className="text-xs text-zinc-500">{customer.email || 'No email'}</p></td><td className="p-4">{customer.order_count}</td><td className="p-4">{customer.reservation_count}</td><td className="p-4 font-semibold">{currency} {Number(customer.total_spent).toLocaleString()}</td><td className="p-4">{customer.is_blocked ? <span className="inline-flex items-center gap-1 rounded-full bg-red-950 px-3 py-1 text-xs text-red-300"><Ban className="w-3"/>Blocked</span> : <span className="rounded-full bg-green-950 px-3 py-1 text-xs text-green-300">Active</span>}</td><td className="p-4"><Link to={`/admin/customers/${customer.id}`} className="inline-flex items-center gap-1 font-semibold text-amber-400 hover:text-amber-300">View <ChevronRight className="w-4"/></Link></td></tr>)}</tbody></table></div>}
    </section>
  </div>;
}

function Metric({icon,label,value}:{icon:ReactNode;label:string;value:string}) { return <article className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5"><div className="text-amber-400">{icon}</div><p className="mt-4 text-sm text-zinc-400">{label}</p><strong className="mt-1 block text-2xl">{value}</strong></article>; }
