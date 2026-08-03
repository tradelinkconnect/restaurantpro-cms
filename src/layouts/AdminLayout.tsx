import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Flame, LayoutDashboard, LogOut, Globe2 } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

export default function AdminLayout() {
  const navigate = useNavigate();
  const { user, adminProfile, logout } = useAuth();
  const handleLogout = async () => { await logout(); navigate("/admin/login", { replace: true }); };
  return <div className="min-h-screen bg-zinc-950 text-white md:grid md:grid-cols-[260px_1fr]">
    <aside className="border-r border-zinc-800 bg-zinc-900 p-5"><div className="flex items-center gap-3 border-b border-zinc-800 pb-5"><div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-red-700 grid place-items-center"><Flame className="w-5"/></div><div><strong>RestaurantPro</strong><p className="text-xs text-zinc-500">Admin Panel</p></div></div><nav className="mt-6"><NavLink to="/admin/dashboard" className={({isActive})=>`flex items-center gap-3 rounded-xl px-4 py-3 ${isActive?'bg-amber-600 text-white':'text-zinc-400 hover:bg-zinc-800'}`}><LayoutDashboard className="w-5"/>Dashboard</NavLink><NavLink to="/admin/website-settings" className={({isActive})=>`mt-2 flex items-center gap-3 rounded-xl px-4 py-3 ${isActive?'bg-amber-600 text-white':'text-zinc-400 hover:bg-zinc-800'}`}><Globe2 className="w-5"/>Website Settings</NavLink></nav></aside>
    <section><header className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900 px-6 py-4"><div><p className="text-xs uppercase text-zinc-500">Signed in as</p><strong>{adminProfile?.displayName || user?.email}</strong></div><button onClick={handleLogout} className="flex items-center gap-2 rounded-xl border border-zinc-700 px-4 py-2 hover:bg-zinc-800"><LogOut className="w-4"/>Logout</button></header><main className="p-6"><Outlet/></main></section>
  </div>;
}
