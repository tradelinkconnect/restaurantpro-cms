import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Flame, LayoutDashboard, LogOut, Globe2, MenuSquare, Images, CalendarCheck, ShoppingBag, ChevronDown, Settings, History, ClipboardList, Users, BarChart3, ShieldCheck, PanelsTopLeft, Navigation, PanelBottom } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useAuth } from "../hooks/useAuth";

const linkClass = ({isActive}:{isActive:boolean}) => `flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm ${isActive?'bg-amber-600 text-white':'text-zinc-400 hover:bg-zinc-800'}`;

export default function AdminLayout() {
  const navigate = useNavigate();
  const { user, adminProfile, logout, hasPermission } = useAuth();
  const [open, setOpen] = useState<Record<string, boolean>>({ website:true, menu:true, orders:true });
  const handleLogout = async () => { await logout(); navigate("/admin/login", { replace: true }); };
  const toggle = (key:string) => setOpen(current => ({...current,[key]:!current[key]}));
  return <div className="min-h-screen bg-zinc-950 text-white md:grid md:grid-cols-[280px_1fr]">
    <aside className="border-r border-zinc-800 bg-zinc-900 p-5 md:min-h-screen"><div className="flex items-center gap-3 border-b border-zinc-800 pb-5"><div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-red-700 grid place-items-center"><Flame className="w-5"/></div><div><strong>RestaurantPro</strong><p className="text-xs text-zinc-500">Commercial Admin</p></div></div>
      <nav className="mt-5 space-y-2">
        {hasPermission("dashboard.view")&&<NavLink to="/admin/dashboard" className={linkClass}><LayoutDashboard className="w-5"/>Dashboard</NavLink>}
        {(hasPermission("website.manage")||hasPermission("gallery.manage")||hasPermission("reservations.manage"))&&<Group label="Website" icon={<Globe2 className="w-5"/>} open={open.website} onToggle={()=>toggle('website')}>
          {hasPermission("website.manage")&&<><NavLink to="/admin/website-settings" className={linkClass}>Website & Theme</NavLink><NavLink to="/admin/business-content" className={linkClass}>Branches, Delivery & Reviews</NavLink></>}
          {hasPermission("gallery.manage")&&<NavLink to="/admin/gallery" className={linkClass}><Images className="w-4"/>Gallery</NavLink>}
          {hasPermission("reservations.manage")&&<NavLink to="/admin/reservations" className={linkClass}><CalendarCheck className="w-4"/>Reservations</NavLink>}
        </Group>}
        {hasPermission("menu.manage")&&<Group label="Menu" icon={<MenuSquare className="w-5"/>} open={open.menu} onToggle={()=>toggle('menu')}>
          <NavLink to="/admin/menu" className={linkClass}>Categories & Items</NavLink>
          <Disabled label="Add-ons" />
        </Group>}
        {hasPermission("orders.manage")&&<Group label="Orders" icon={<ShoppingBag className="w-5"/>} open={open.orders} onToggle={()=>toggle('orders')}>
          <NavLink to="/admin/orders/active" className={linkClass}><ClipboardList className="w-4"/>Active Orders</NavLink>
          <NavLink to="/admin/orders/history" className={linkClass}><History className="w-4"/>Order History</NavLink>
          {hasPermission("order_settings.manage")&&<NavLink to="/admin/orders/settings" className={linkClass}><Settings className="w-4"/>Order Settings</NavLink>}
        </Group>}
        {hasPermission("customers.manage")&&<NavLink to="/admin/customers" className={linkClass}><Users className="w-5"/>Customers</NavLink>}
        {hasPermission("reports.view")&&<NavLink to="/admin/reports" className={linkClass}><BarChart3 className="w-5"/>Reports</NavLink>}
        {hasPermission("users.manage")&&<NavLink to="/admin/users" className={linkClass}><ShieldCheck className="w-5"/>Users & Roles</NavLink>}
        {hasPermission("pages.manage")&&<NavLink to="/admin/cms/pages" className={linkClass}><PanelsTopLeft className="w-5"/>Page Builder</NavLink>}
        {hasPermission("navigation.manage")&&<NavLink to="/admin/cms/navigation" className={linkClass}><Navigation className="w-5"/>Navigation</NavLink>}
        {hasPermission("layout.manage")&&<NavLink to="/admin/cms/layout" className={linkClass}><PanelBottom className="w-5"/>Header & Footer</NavLink>}
      </nav>
    </aside>
    <section className="min-w-0"><header className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900 px-6 py-4"><div><p className="text-xs uppercase text-zinc-500">Signed in as</p><strong>{adminProfile?.displayName || user?.email}</strong><p className="text-xs text-amber-500">{adminProfile?.role.name}</p></div><button onClick={handleLogout} className="flex items-center gap-2 rounded-xl border border-zinc-700 px-4 py-2 hover:bg-zinc-800"><LogOut className="w-4"/>Logout</button></header><main className="p-6"><Outlet/></main></section>
  </div>;
}
function Group({label,icon,open,onToggle,children}:{label:string;icon:ReactNode;open:boolean;onToggle:()=>void;children:ReactNode}) { return <div><button type="button" onClick={onToggle} className="flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-zinc-300 hover:bg-zinc-800"><span className="flex items-center gap-3">{icon}{label}</span><ChevronDown className={`w-4 transition ${open?'rotate-180':''}`}/></button>{open&&<div className="ml-5 mt-1 space-y-1 border-l border-zinc-800 pl-3">{children}</div>}</div>; }
function Disabled({label,icon}:{label:string;icon?:ReactNode}) { return <div className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm text-zinc-600" title="Coming in a future module">{icon}{label}<span className="ml-auto text-[10px] uppercase">Soon</span></div>; }
