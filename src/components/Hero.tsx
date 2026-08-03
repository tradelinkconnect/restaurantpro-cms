import React from 'react';
import { Sparkles, CalendarCheck, UtensilsCrossed, Clock, MapPin, Phone, ShieldCheck } from 'lucide-react';
import type { WebsiteSettings } from '../types/websiteSettings';

interface HeroProps { onExploreMenu: () => void; onBookTable: () => void; onOpenAIModal: () => void; settings: WebsiteSettings; }

export const Hero: React.FC<HeroProps> = ({ onExploreMenu, onBookTable, onOpenAIModal, settings }) => (
  <section className="relative min-h-[85vh] flex items-center overflow-hidden py-20 text-white" style={{backgroundColor:settings.backgroundColor}}>
    <div className="absolute inset-0"><img src={settings.heroImageUrl || "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1600' height='900'%3E%3Crect width='100%25' height='100%25' fill='%2318181b'/%3E%3C/svg%3E"} alt={`${settings.restaurantName} restaurant`} className="h-full w-full object-cover opacity-35"/><div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/65 to-black/35"/></div>
    <div className="relative z-10 mx-auto grid max-w-7xl gap-10 px-4 lg:grid-cols-12 lg:px-8">
      <div className="space-y-6 lg:col-span-8">
        <div className="inline-flex rounded-full border px-4 py-2 text-sm font-semibold" style={{borderColor:`${settings.primaryColor}80`,color:settings.accentColor,backgroundColor:`${settings.primaryColor}18`}}>{settings.tagline}</div>
        <h1 className="text-4xl font-extrabold leading-tight sm:text-6xl" style={{fontFamily:settings.headingFont}}>{settings.restaurantName}</h1>
        <p className="max-w-2xl text-lg leading-relaxed text-zinc-200">{settings.description}</p>
        <div className="flex flex-col gap-3 sm:flex-row"><button onClick={onExploreMenu} className="flex items-center justify-center gap-2 px-7 py-4 font-bold text-white" style={{backgroundColor:settings.primaryColor,borderRadius:settings.buttonRadius}}><UtensilsCrossed className="w-5 h-5"/>Explore Menu</button>{settings.reservationsEnabled&&<button onClick={onBookTable} className="flex items-center justify-center gap-2 border border-white/30 bg-black/30 px-7 py-4 font-semibold" style={{borderRadius:settings.buttonRadius}}><CalendarCheck className="w-5 h-5"/>Reserve Table</button>}{settings.aiEnabled&&<button onClick={onOpenAIModal} className="flex items-center justify-center gap-2 border px-6 py-4 font-semibold" style={{borderColor:settings.primaryColor,color:settings.accentColor,borderRadius:settings.buttonRadius}}><Sparkles className="w-5 h-5"/>{settings.aiAssistantName}</button>}</div>
        <div className="grid gap-3 border-t border-white/15 pt-6 sm:grid-cols-3"><Info icon={<Clock/>} title="Opening hours" value={settings.openingHours||'Contact us for hours'}/><Info icon={<MapPin/>} title="Location" value={settings.address||'Address available soon'}/><Info icon={<Phone/>} title="Contact" value={settings.phone||settings.email}/></div>
      </div>
      <aside className="self-center rounded-3xl border border-white/15 bg-black/50 p-6 backdrop-blur lg:col-span-4"><ShieldCheck className="mb-4 h-10 w-10" style={{color:settings.accentColor}}/><h2 className="text-2xl font-bold" style={{fontFamily:settings.headingFont}}>Live restaurant information</h2><p className="mt-3 text-sm leading-relaxed text-zinc-300">Menu items, prices, availability, branding and assistant recommendations are loaded from the RestaurantPro CMS.</p><button onClick={onExploreMenu} className="mt-6 w-full px-4 py-3 font-bold text-white" style={{backgroundColor:settings.primaryColor,borderRadius:settings.buttonRadius}}>View available items</button></aside>
    </div>
  </section>
);

function Info({icon,title,value}:{icon:React.ReactNode;title:string;value:string}) { return <div className="flex gap-3 text-sm"><span className="h-5 w-5 shrink-0 text-amber-400">{icon}</span><div><strong className="block text-white">{title}</strong><span className="text-zinc-400">{value}</span></div></div>; }
