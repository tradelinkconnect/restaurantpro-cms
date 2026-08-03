import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { CalendarCheck, CheckCircle2, Clock3, Search, Trash2, Users } from 'lucide-react';
import { deleteReservation, listReservations, updateReservation } from '../lib/reservations';
import type { ReservationRecord, ReservationStatus } from '../types/reservation';

const statuses: ReservationStatus[] = ['pending','confirmed','seated','completed','cancelled','no_show'];
const labels: Record<ReservationStatus,string> = { pending:'Pending', confirmed:'Confirmed', seated:'Seated', completed:'Completed', cancelled:'Cancelled', no_show:'No-show' };

export default function ReservationsManagement() {
  const [items,setItems]=useState<ReservationRecord[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [query,setQuery]=useState('');
  const [status,setStatus]=useState<'all'|ReservationStatus>('all');
  const [date,setDate]=useState('');

  const load=async()=>{setLoading(true);setError('');try{setItems(await listReservations());}catch(e){setError(e instanceof Error?e.message:'Unable to load reservations.');}finally{setLoading(false);}};
  useEffect(()=>{void load();},[]);
  useEffect(()=>{document.title='Reservations | RestaurantPro';},[]);

  const filtered=useMemo(()=>items.filter(item=>{
    const q=query.trim().toLowerCase();
    return (!q || [item.customer_name,item.customer_phone,item.customer_email??'',item.reference_code].some(v=>v.toLowerCase().includes(q))) &&
      (status==='all'||item.status===status) && (!date||item.reservation_date===date);
  }),[items,query,status,date]);
  const today=new Date().toISOString().slice(0,10);
  const summary={today:items.filter(x=>x.reservation_date===today).length,pending:items.filter(x=>x.status==='pending').length,confirmed:items.filter(x=>x.status==='confirmed').length,total:items.length};

  const changeStatus=async(item:ReservationRecord,next:ReservationStatus)=>{try{const updated=await updateReservation(item.id,{status:next});setItems(list=>list.map(x=>x.id===item.id?updated:x));}catch(e){alert(e instanceof Error?e.message:'Status update failed.');}};
  const saveNotes=async(item:ReservationRecord,notes:string)=>{try{const updated=await updateReservation(item.id,{admin_notes:notes||null});setItems(list=>list.map(x=>x.id===item.id?updated:x));}catch(e){alert(e instanceof Error?e.message:'Notes update failed.');}};
  const remove=async(item:ReservationRecord)=>{if(!confirm(`Delete reservation ${item.reference_code}?`))return;try{await deleteReservation(item.id);setItems(list=>list.filter(x=>x.id!==item.id));}catch(e){alert(e instanceof Error?e.message:'Delete failed.');}};

  return <div className="space-y-6">
    <div><p className="text-sm font-bold uppercase tracking-wider text-amber-400">Module 5</p><h1 className="mt-2 text-3xl font-bold">Reservations</h1><p className="mt-2 text-zinc-400">Review bookings, update status and record staff notes.</p></div>
    <section className="grid gap-4 md:grid-cols-4">
      <Card icon={<CalendarCheck/>} label="Today" value={summary.today}/><Card icon={<Clock3/>} label="Pending" value={summary.pending}/><Card icon={<CheckCircle2/>} label="Confirmed" value={summary.confirmed}/><Card icon={<Users/>} label="Total" value={summary.total}/>
    </section>
    <section className="grid gap-3 rounded-2xl border border-zinc-800 bg-zinc-900 p-4 md:grid-cols-[1fr_200px_190px_auto]">
      <label className="relative"><Search className="absolute left-3 top-3 h-4 w-4 text-zinc-500"/><input className="w-full rounded-xl border border-zinc-700 bg-zinc-950 py-2.5 pl-10 pr-3" placeholder="Search name, phone or reference" value={query} onChange={e=>setQuery(e.target.value)}/></label>
      <select className="rounded-xl border border-zinc-700 bg-zinc-950 px-3" value={status} onChange={e=>setStatus(e.target.value as typeof status)}><option value="all">All statuses</option>{statuses.map(x=><option key={x} value={x}>{labels[x]}</option>)}</select>
      <input type="date" className="rounded-xl border border-zinc-700 bg-zinc-950 px-3" value={date} onChange={e=>setDate(e.target.value)}/>
      <button onClick={()=>void load()} className="rounded-xl border border-zinc-700 px-4 py-2 hover:bg-zinc-800">Refresh</button>
    </section>
    {error?<div className="rounded-xl border border-red-800 bg-red-950/40 p-4 text-red-300">{error}</div>:null}
    <section className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
      {loading?<p className="p-6 text-zinc-400">Loading reservations…</p>:filtered.length===0?<p className="p-6 text-zinc-400">No reservations found.</p>:<div className="overflow-x-auto"><table className="min-w-full text-sm"><thead className="bg-zinc-950 text-left text-zinc-400"><tr>{['Reference','Guest','Schedule','Party','Status','Notes',''].map(x=><th key={x} className="px-4 py-3">{x}</th>)}</tr></thead><tbody className="divide-y divide-zinc-800">{filtered.map(item=><tr key={item.id} className="align-top"><td className="px-4 py-4 font-bold text-amber-400">{item.reference_code}</td><td className="px-4 py-4"><strong>{item.customer_name}</strong><p className="text-zinc-400">{item.customer_phone}</p><p className="text-zinc-500">{item.customer_email}</p></td><td className="px-4 py-4">{item.reservation_date}<p className="text-zinc-400">{item.reservation_time.slice(0,5)}</p><p className="text-zinc-500">{item.branch}</p></td><td className="px-4 py-4">{item.guest_count}<p className="text-zinc-500">{item.seating_preference}</p></td><td className="px-4 py-4"><select className="rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-2" value={item.status} onChange={e=>void changeStatus(item,e.target.value as ReservationStatus)}>{statuses.map(x=><option key={x} value={x}>{labels[x]}</option>)}</select></td><td className="min-w-64 px-4 py-4"><textarea defaultValue={item.admin_notes??''} onBlur={e=>void saveNotes(item,e.target.value)} className="min-h-20 w-full rounded-lg border border-zinc-700 bg-zinc-950 p-2" placeholder="Internal notes"/></td><td className="px-4 py-4"><button onClick={()=>void remove(item)} className="rounded-lg border border-red-900 p-2 text-red-400 hover:bg-red-950"><Trash2 className="h-4 w-4"/></button></td></tr>)}</tbody></table></div>}
    </section>
  </div>;
}

function Card({icon,label,value}:{icon:ReactNode;label:string;value:number}){return <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5"><div className="text-amber-400">{icon}</div><p className="mt-4 text-sm text-zinc-400">{label}</p><strong className="text-3xl">{value}</strong></div>}
