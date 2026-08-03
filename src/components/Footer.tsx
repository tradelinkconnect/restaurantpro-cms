import React from 'react';
import { Flame, MapPin, Phone, Clock, Instagram, Facebook, MessageCircle, Heart, Mail } from 'lucide-react';
import type { WebsiteSettings } from '../types/websiteSettings';

interface FooterProps { onNavigate: (tab: string) => void; settings: WebsiteSettings; }

export const Footer: React.FC<FooterProps> = ({ onNavigate, settings }) => (
  <footer className="border-t border-white/10 py-14 text-white" style={{backgroundColor:settings.secondaryColor}}>
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="grid gap-10 border-b border-white/10 pb-10 md:grid-cols-2 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-4"><div className="flex items-center gap-3"><div className="grid h-12 w-12 place-items-center overflow-hidden rounded-xl" style={{backgroundColor:settings.primaryColor}}>{settings.logoUrl?<img src={settings.logoUrl} alt={`${settings.restaurantName} logo`} className="h-full w-full object-contain p-1"/>:<Flame className="w-6 h-6"/>}</div><span className="text-xl font-bold" style={{fontFamily:settings.headingFont}}>{settings.restaurantName}</span></div><p className="text-sm leading-relaxed text-zinc-400">{settings.description}</p><div className="flex gap-3">{settings.instagramUrl&&<Social href={settings.instagramUrl}><Instagram/></Social>}{settings.facebookUrl&&<Social href={settings.facebookUrl}><Facebook/></Social>}{settings.whatsapp&&<Social href={`https://wa.me/${settings.whatsapp.replace(/\D/g,'')}`}><MessageCircle/></Social>}</div></div>
        <div className="space-y-3 lg:col-span-2"><h4 className="text-xs font-bold uppercase tracking-widest" style={{color:settings.accentColor}}>Navigation</h4><ul className="space-y-2 text-sm text-zinc-400"><li><button onClick={()=>onNavigate('menu')}>Menu</button></li>{settings.reservationsEnabled&&<li><button onClick={()=>onNavigate('booking')}>Reservations</button></li>}<li><button onClick={()=>onNavigate('locations')}>Location</button></li><li><button onClick={()=>onNavigate('gallery')}>Gallery</button></li><li><button onClick={()=>onNavigate('admin')}>Administration</button></li></ul></div>
        <div className="space-y-3 lg:col-span-3"><h4 className="text-xs font-bold uppercase tracking-widest" style={{color:settings.accentColor}}>Visit us</h4><p className="flex gap-2 text-sm text-zinc-400"><MapPin className="mt-0.5 h-4 w-4 shrink-0"/>{settings.address||'Address available soon'}</p>{settings.googleMapsUrl&&<a href={settings.googleMapsUrl} target="_blank" rel="noreferrer" className="inline-block text-sm underline" style={{color:settings.accentColor}}>Open in Google Maps</a>}</div>
        <div className="space-y-3 lg:col-span-3"><h4 className="text-xs font-bold uppercase tracking-widest" style={{color:settings.accentColor}}>Hours & contact</h4><div className="space-y-2 text-sm text-zinc-400"><p className="flex gap-2"><Clock className="h-4 w-4"/>{settings.openingHours||'Contact us for opening hours'}</p>{settings.phone&&<p className="flex gap-2"><Phone className="h-4 w-4"/><a href={`tel:${settings.phone.replace(/[^+\d]/g,'')}`}>{settings.phone}</a></p>}{settings.email&&<p className="flex gap-2"><Mail className="h-4 w-4"/><a href={`mailto:${settings.email}`}>{settings.email}</a></p>}</div></div>
      </div>
      <div className="flex flex-col items-center justify-between gap-4 pt-8 text-xs text-zinc-500 sm:flex-row"><p>© {new Date().getFullYear()} {settings.restaurantName}. {settings.footerText}</p><p className="flex items-center gap-1">Powered with <Heart className="h-3.5 w-3.5 fill-red-500 text-red-500"/> by RestaurantPro</p></div>
    </div>
  </footer>
);

function Social({href,children}:{href:string;children:React.ReactNode}) { return <a href={href} target="_blank" rel="noreferrer" className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 [&_svg]:h-4 [&_svg]:w-4">{children}</a>; }
