import { useEffect } from "react";
import { Globe2, Images, MenuSquare, CalendarCheck, ShieldCheck } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

const modules = [
  { title: "Website Settings", icon: Globe2, description: "Restaurant identity, contact information, hours and branding." },
  { title: "Menu Management", icon: MenuSquare, description: "Categories, products, pricing and availability." },
  { title: "Gallery", icon: Images, description: "Restaurant images and display order." },
  { title: "Reservations", icon: CalendarCheck, description: "Customer booking requests and status management." },
];

export default function Dashboard() {
  const { user, adminProfile } = useAuth();
  useEffect(() => { document.title = "Dashboard | RestaurantPro"; }, []);
  return <div className="space-y-8">
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6"><p className="text-sm font-semibold uppercase tracking-wider text-amber-400">RestaurantPro CMS</p><h1 className="mt-2 text-3xl font-bold">Welcome, {adminProfile?.displayName || user?.email}</h1><p className="mt-2 text-zinc-400">Your secure administration dashboard is ready.</p></section>
    <section className="grid gap-4 md:grid-cols-3"><div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5"><ShieldCheck className="text-green-400"/><h2 className="mt-4 font-bold">Authentication Active</h2><p className="text-sm text-zinc-400">Supabase session verified</p></div><div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5"><ShieldCheck className="text-green-400"/><h2 className="mt-4 font-bold">Admin Authorized</h2><p className="text-sm text-zinc-400">Database role verified</p></div><div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5"><ShieldCheck className="text-amber-400"/><h2 className="mt-4 font-bold">Module 1 Complete</h2><p className="text-sm text-zinc-400">Login, routes, dashboard, logout</p></div></section>
    <section><h2 className="text-2xl font-bold mb-4">Upcoming Modules</h2><div className="grid gap-4 md:grid-cols-2">{modules.map(({title,icon:Icon,description})=><article key={title} className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5"><div className="flex items-center justify-between"><Icon className="text-amber-400"/><span className="rounded-full bg-amber-950 px-3 py-1 text-xs text-amber-300">Upcoming</span></div><h3 className="mt-4 text-lg font-bold">{title}</h3><p className="mt-2 text-sm text-zinc-400">{description}</p></article>)}</div></section>
  </div>;
}
