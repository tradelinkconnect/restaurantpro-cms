import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Save, RefreshCw } from 'lucide-react';
import { defaultOrderSettings, type OrderSettings as OrderSettingsType } from '../types/orderSettings';
import { getOrderSettings, saveOrderSettings } from '../lib/orderSettings';

export default function OrderSettings() {
  const [form, setForm] = useState<OrderSettingsType>(defaultOrderSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true); setError('');
    try { setForm(await getOrderSettings()); }
    catch (e) { setError(e instanceof Error ? e.message : 'Unable to load order settings.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { document.title = 'Order Settings | RestaurantPro'; void load(); }, []);

  const updateNumber = (key: keyof OrderSettingsType, value: string) => {
    setForm(current => ({ ...current, [key]: Math.max(0, Number(value) || 0) }));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault(); setSaving(true); setMessage(''); setError('');
    if (!form.deliveryEnabled && !form.pickupEnabled) { setError('Enable at least delivery or pickup.'); setSaving(false); return; }
    if (!form.cashEnabled && !form.riderCardEnabled && !form.easypaisaEnabled) { setError('Enable at least one payment method.'); setSaving(false); return; }
    try { setForm(await saveOrderSettings(form)); setMessage('Order settings saved successfully.'); }
    catch (e) { setError(e instanceof Error ? e.message : 'Unable to save order settings.'); }
    finally { setSaving(false); }
  };

  if (loading) return <p className="text-zinc-400">Loading order settings…</p>;

  return <form onSubmit={submit} className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-3xl font-bold">Order Settings</h1><p className="mt-1 text-zinc-400">Control ordering, fulfilment, payments and checkout totals.</p></div><button type="button" onClick={() => void load()} className="flex items-center gap-2 rounded-xl border border-zinc-700 px-4 py-2"><RefreshCw className="w-4"/>Reload</button></div>
    {message && <div className="rounded-xl border border-emerald-800 bg-emerald-950/40 p-4 text-emerald-300">{message}</div>}
    {error && <div className="rounded-xl border border-red-800 bg-red-950/40 p-4 text-red-300">{error}</div>}
    <Section title="Order availability"><Toggle label="Accept new orders" checked={form.acceptingOrders} onChange={v=>setForm({...form,acceptingOrders:v})}/><Toggle label="Delivery enabled" checked={form.deliveryEnabled} onChange={v=>setForm({...form,deliveryEnabled:v})}/><Toggle label="Pickup enabled" checked={form.pickupEnabled} onChange={v=>setForm({...form,pickupEnabled:v})}/></Section>
    <Section title="Payment methods"><Toggle label="Cash on delivery / pickup" checked={form.cashEnabled} onChange={v=>setForm({...form,cashEnabled:v})}/><Toggle label="Card with rider" checked={form.riderCardEnabled} onChange={v=>setForm({...form,riderCardEnabled:v})}/><Toggle label="Easypaisa" checked={form.easypaisaEnabled} onChange={v=>setForm({...form,easypaisaEnabled:v})}/></Section>
    <Section title="Mobile verification"><Toggle label="Require OTP for delivery orders" checked={form.otpDeliveryRequired} onChange={v=>setForm({...form,otpDeliveryRequired:v})}/><Toggle label="Require OTP for pickup orders" checked={form.otpPickupRequired} onChange={v=>setForm({...form,otpPickupRequired:v})}/><Toggle label="Require OTP for reservations (future integration)" checked={form.otpReservationRequired} onChange={v=>setForm({...form,otpReservationRequired:v})}/><Toggle label="Development OTP mode" checked={form.otpDevelopmentMode} onChange={v=>setForm({...form,otpDevelopmentMode:v})}/></Section>
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5"><h2 className="text-lg font-bold">OTP security limits</h2><p className="mt-1 text-sm text-zinc-400">Development mode shows the PIN at checkout. Disable it only after connecting a server-side SMS provider.</p><div className="mt-4 grid gap-4 md:grid-cols-3"><NumberField label="Code expiry (minutes)" value={form.otpExpiryMinutes} onChange={v=>updateNumber('otpExpiryMinutes',v)}/><NumberField label="Resend delay (seconds)" value={form.otpResendSeconds} onChange={v=>updateNumber('otpResendSeconds',v)}/><NumberField label="Maximum attempts" value={form.otpMaxAttempts} onChange={v=>updateNumber('otpMaxAttempts',v)}/></div></section>
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5"><h2 className="text-lg font-bold">Charges and service targets</h2><div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3"><NumberField label="Tax percentage" value={form.taxPercent} onChange={v=>updateNumber('taxPercent',v)}/><NumberField label="Delivery fee" value={form.deliveryFee} onChange={v=>updateNumber('deliveryFee',v)}/><NumberField label="Minimum order" value={form.minimumOrder} onChange={v=>updateNumber('minimumOrder',v)}/><NumberField label="Delivery estimate (minutes)" value={form.estimatedDeliveryMinutes} onChange={v=>updateNumber('estimatedDeliveryMinutes',v)}/><NumberField label="Pickup estimate (minutes)" value={form.estimatedPickupMinutes} onChange={v=>updateNumber('estimatedPickupMinutes',v)}/></div></section>
    <button disabled={saving} className="flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-3 font-bold hover:bg-amber-500 disabled:opacity-60"><Save className="w-4"/>{saving?'Saving…':'Save order settings'}</button>
  </form>;
}

function Section({title,children}:{title:string;children:ReactNode}) { return <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5"><h2 className="text-lg font-bold">{title}</h2><div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">{children}</div></section>; }
function Toggle({label,checked,onChange}:{label:string;checked:boolean;onChange:(value:boolean)=>void}) { return <label className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950 p-4"><span>{label}</span><input type="checkbox" checked={checked} onChange={e=>onChange(e.target.checked)} className="h-5 w-5 accent-amber-500"/></label>; }
function NumberField({label,value,onChange}:{label:string;value:number;onChange:(value:string)=>void}) { return <label className="space-y-1"><span className="text-sm text-zinc-400">{label}</span><input type="number" min="0" step="0.01" value={value} onChange={e=>onChange(e.target.value)} className="w-full rounded-xl border border-zinc-700 bg-zinc-950 p-3"/></label>; }
