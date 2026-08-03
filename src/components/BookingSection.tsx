import { useMemo, useState, type FormEvent, type ReactElement, type ReactNode } from 'react';
import { CalendarCheck, CheckCircle2, Clock, Mail, MapPin, Phone, Users } from 'lucide-react';
import { createReservation } from '../lib/reservations';
import type { ReservationFormInput, ReservationRecord } from '../types/reservation';
import type { WebsiteSettings } from '../types/websiteSettings';

const defaultBranches = ['Main Branch'];
const seatingOptions = ['Indoor Dining', 'Rooftop', 'Outdoor', 'Private Family Area'];

const initialForm = (): ReservationFormInput => ({
  customer_name: '', customer_phone: '', customer_email: '', reservation_date: '', reservation_time: '',
  guest_count: 2, branch: defaultBranches[0], seating_preference: seatingOptions[0], occasion: '', special_requests: '',
});

export const BookingSection = ({ settings }: { settings: WebsiteSettings }) => {
  const [form, setForm] = useState<ReservationFormInput>(() => ({ ...initialForm(), branch: settings.address || 'Main Branch' }));
  const [reservation, setReservation] = useState<ReservationRecord | null>(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const minDate = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const update = <K extends keyof ReservationFormInput>(key: K, value: ReservationFormInput[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault(); setError('');
    if (!form.customer_name.trim() || !form.customer_phone.trim() || !form.reservation_date || !form.reservation_time) {
      setError('Name, phone, date and time are required.'); return;
    }
    if (form.reservation_date < minDate) { setError('Reservation date cannot be in the past.'); return; }
    if (form.guest_count < 1 || form.guest_count > 30) { setError('Guest count must be between 1 and 30.'); return; }
    setSubmitting(true);
    try { const created = await createReservation(form); setReservation(created); setForm({ ...initialForm(), branch: settings.address || 'Main Branch' }); }
    catch (err) { setError(err instanceof Error ? err.message : 'Unable to submit reservation.'); }
    finally { setSubmitting(false); }
  };

  return <section id="booking" className="scroll-mt-20 border-t border-zinc-900 bg-zinc-950 py-16 text-white">
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <div className="mx-auto mb-10 max-w-2xl text-center"><div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1 text-xs font-bold text-amber-400"><CalendarCheck className="h-4 w-4"/>ONLINE RESERVATION</div><h2 className="mt-4 font-serif text-4xl font-extrabold">Reserve Your Table</h2><p className="mt-3 text-zinc-400">Submit your request and our team will confirm it shortly.</p></div>
      {reservation ? <div className="mx-auto max-w-2xl rounded-3xl border border-green-700/40 bg-green-950/30 p-8 text-center"><CheckCircle2 className="mx-auto h-12 w-12 text-green-400"/><h3 className="mt-4 text-2xl font-bold">Reservation received</h3><p className="mt-2 text-zinc-300">Reference: <strong className="text-amber-400">{reservation.reference_code}</strong></p><p className="mt-1 text-sm text-zinc-400">Status: Pending confirmation</p><button onClick={()=>setReservation(null)} className="mt-6 rounded-xl bg-amber-600 px-5 py-3 font-bold hover:bg-amber-500">Make another reservation</button></div> :
      <form onSubmit={submit} className="mx-auto grid max-w-4xl gap-5 rounded-3xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl sm:grid-cols-2 sm:p-8">
        <Field label="Full name" icon={<Users className="h-4 w-4"/>}><input value={form.customer_name} onChange={e=>update('customer_name',e.target.value)} required /></Field>
        <Field label="Phone number" icon={<Phone className="h-4 w-4"/>}><input value={form.customer_phone} onChange={e=>update('customer_phone',e.target.value)} required /></Field>
        <Field label="Email" icon={<Mail className="h-4 w-4"/>}><input type="email" value={form.customer_email} onChange={e=>update('customer_email',e.target.value)} /></Field>
        <Field label="Guests" icon={<Users className="h-4 w-4"/>}><input type="number" min="1" max="30" value={form.guest_count} onChange={e=>update('guest_count',Number(e.target.value))} /></Field>
        <Field label="Date" icon={<CalendarCheck className="h-4 w-4"/>}><input type="date" min={minDate} value={form.reservation_date} onChange={e=>update('reservation_date',e.target.value)} required /></Field>
        <Field label="Time" icon={<Clock className="h-4 w-4"/>}><input type="time" value={form.reservation_time} onChange={e=>update('reservation_time',e.target.value)} required /></Field>
        <Field label="Branch" icon={<MapPin className="h-4 w-4"/>}><select value={form.branch} onChange={e=>update('branch',e.target.value)}>{[settings.address || 'Main Branch'].map(x=><option key={x}>{x}</option>)}</select></Field>
        <Field label="Seating preference" icon={<MapPin className="h-4 w-4"/>}><select value={form.seating_preference} onChange={e=>update('seating_preference',e.target.value)}>{seatingOptions.map(x=><option key={x}>{x}</option>)}</select></Field>
        <Field label="Occasion"><input value={form.occasion} onChange={e=>update('occasion',e.target.value)} placeholder="Birthday, business dinner..." /></Field>
        <div className="sm:col-span-2"><label className="mb-2 block text-sm font-semibold text-zinc-300">Special requests</label><textarea className="min-h-28 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-amber-500" value={form.special_requests} onChange={e=>update('special_requests',e.target.value)} /></div>
        {error ? <div className="sm:col-span-2 rounded-xl border border-red-800 bg-red-950/40 p-3 text-sm text-red-300">{error}</div> : null}
        <button disabled={submitting} className="sm:col-span-2 rounded-xl bg-amber-600 px-5 py-3 font-bold hover:bg-amber-500 disabled:opacity-60">{submitting?'Submitting…':'Submit reservation'}</button>
      </form>}
    </div>
  </section>;
};

function Field({label,icon,children}:{label:string;icon?:ReactNode;children:ReactElement}) {
  return <label className="block"><span className="mb-2 flex items-center gap-2 text-sm font-semibold text-zinc-300">{icon}{label}</span><span className="reservation-field">{children}</span></label>;
}
