import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Clock, ExternalLink, MapPin, Phone, Search, Truck, XCircle } from "lucide-react";
import { supabase } from "../lib/supabase";
import type { WebsiteSettings } from "../types/websiteSettings";
import type { BranchRecord, DeliveryZoneRecord } from "../types/siteContent";

export function LocationSection({ settings }: { settings: WebsiteSettings }) {
  const [branches, setBranches] = useState<BranchRecord[]>([]);
  const [zones, setZones] = useState<DeliveryZoneRecord[]>([]);
  const [activeId, setActiveId] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    void Promise.all([
      supabase.from("restaurant_branches").select("*").eq("is_active", true).order("sort_order").order("name"),
      supabase.from("delivery_zones").select("*, restaurant_branches(name)").eq("is_active", true).order("sort_order").order("area_name"),
    ]).then(([branchResult, zoneResult]) => {
      const nextBranches = (branchResult.data ?? []) as BranchRecord[];
      setBranches(nextBranches);
      setActiveId(current => current || nextBranches[0]?.id || "");
      setZones((zoneResult.data ?? []) as DeliveryZoneRecord[]);
    });
  }, []);

  const activeBranch = branches.find(branch => branch.id === activeId) ?? branches[0];
  const matchedZone = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (normalized.length < 2) return null;
    return zones.find(zone => zone.area_name.toLowerCase().includes(normalized)) ?? false;
  }, [query, zones]);

  return <section id="locations" className="scroll-mt-20 border-t border-zinc-900 bg-zinc-950 py-16 text-white">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <header className="mx-auto mb-10 max-w-3xl space-y-3 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold text-amber-400"><MapPin className="h-4 w-4"/>{settings.locationsBadge}</div>
        <h2 className="text-3xl font-extrabold sm:text-4xl" style={{fontFamily:settings.headingFont}}>{settings.locationsTitle}</h2>
        <p className="text-zinc-400">{settings.locationsSubtitle}</p>
      </header>

      {zones.length > 0 && <section className="mb-12 grid gap-6 rounded-3xl border border-amber-500/30 bg-zinc-900 p-6 md:grid-cols-12 md:items-center">
        <div className="space-y-2 md:col-span-5"><p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-400"><Truck className="h-4 w-4"/>Delivery checker</p><h3 className="text-xl font-bold">{settings.deliveryCheckerTitle}</h3><p className="text-sm text-zinc-400">{settings.deliveryCheckerDescription}</p></div>
        <div className="space-y-3 md:col-span-7"><div className="relative"><Search className="absolute left-3 top-3.5 h-4 w-4 text-zinc-500"/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Enter your area" className="w-full rounded-xl border border-zinc-700 bg-zinc-950 py-3 pl-10 pr-4 outline-none focus:border-amber-500"/></div>
          <div className="flex flex-wrap gap-2">{zones.slice(0,6).map(zone=><button key={zone.id} type="button" onClick={()=>setQuery(zone.area_name)} className="rounded-lg border border-zinc-700 px-3 py-1 text-xs text-zinc-300 hover:border-amber-500">{zone.area_name}</button>)}</div>
          {matchedZone && matchedZone !== false && <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/40 p-4 text-sm"><p className="flex items-center gap-2 font-bold text-emerald-300"><CheckCircle2 className="h-5 w-5"/>Delivery available</p><p className="mt-1 text-zinc-300">{matchedZone.area_name} · approximately {matchedZone.estimated_minutes} minutes · {settings.currency} {Number(matchedZone.delivery_fee).toFixed(0)} delivery fee · minimum order {settings.currency} {Number(matchedZone.minimum_order).toFixed(0)}</p></div>}
          {matchedZone === false && <div className="rounded-xl border border-red-500/40 bg-red-950/40 p-4 text-sm"><p className="flex items-center gap-2 font-bold text-red-300"><XCircle className="h-5 w-5"/>Area not listed</p><p className="mt-1 text-zinc-300">Contact us at {settings.phone || settings.whatsapp || settings.email} to confirm delivery availability.</p></div>}
        </div>
      </section>}

      {branches.length === 0 ? <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-8 text-center text-zinc-400">No branches have been published yet. The main address is {settings.address || "available from the restaurant"}.</div> : <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">{branches.map(branch=><button key={branch.id} type="button" onClick={()=>setActiveId(branch.id)} className={`w-full rounded-2xl border p-5 text-left transition ${branch.id===activeBranch?.id?'border-amber-500 bg-amber-950/25':'border-zinc-800 bg-zinc-900 hover:border-zinc-700'}`}><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase text-amber-400">{branch.area || "Branch"}</p><h3 className="mt-1 text-xl font-bold">{branch.name}</h3></div>{branch.opening_hours&&<span className="rounded-full border border-zinc-700 px-2 py-1 text-[10px] text-zinc-400"><Clock className="mr-1 inline h-3 w-3"/>{branch.opening_hours}</span>}</div><p className="mt-2 text-sm text-zinc-400">{branch.address}</p></button>)}</div>
        {activeBranch&&<article className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 lg:col-span-7"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase text-amber-400">Selected branch</p><h3 className="mt-1 text-2xl font-bold">{activeBranch.name}</h3><p className="mt-2 text-zinc-400">{activeBranch.address}</p></div>{activeBranch.google_maps_url&&<a href={activeBranch.google_maps_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 font-bold text-zinc-950">Open map<ExternalLink className="h-4 w-4"/></a>}</div><div className="mt-5 flex flex-wrap gap-3">{activeBranch.phone&&<a href={`tel:${activeBranch.phone}`} className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 px-4 py-2"><Phone className="h-4 w-4"/>{activeBranch.phone}</a>}{activeBranch.whatsapp&&<a href={`https://wa.me/${activeBranch.whatsapp.replace(/\D/g,"")}`} target="_blank" rel="noreferrer" className="rounded-xl border border-emerald-700 px-4 py-2 text-emerald-300">WhatsApp</a>}</div>{activeBranch.map_embed_url&&<iframe title={`${activeBranch.name} map`} src={activeBranch.map_embed_url} loading="lazy" className="mt-6 h-80 w-full rounded-xl border-0"/>}</article>}
      </div>}
    </div>
  </section>;
}
