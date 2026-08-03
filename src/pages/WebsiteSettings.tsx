import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Save, RotateCcw, Globe2, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { supabase } from "../lib/supabase";
import { useWebsiteSettings } from "../hooks/useWebsiteSettings";
import type { WebsiteSettings as WebsiteSettingsType } from "../types/websiteSettings";

type StringFieldKey = Exclude<keyof WebsiteSettingsType, "id" | "maintenanceMode" | "reservationsEnabled" | "updatedAt">;

const fields: Array<{ key: StringFieldKey; label: string; type?: string; section: string; required?: boolean }> = [
  { key: "restaurantName", label: "Restaurant name", section: "Identity", required: true },
  { key: "tagline", label: "Tagline", section: "Identity" },
  { key: "description", label: "Business description", section: "Identity" },
  { key: "logoUrl", label: "Logo URL", type: "url", section: "Branding" },
  { key: "heroImageUrl", label: "Hero image URL", type: "url", section: "Branding" },
  { key: "phone", label: "Phone", type: "tel", section: "Contact", required: true },
  { key: "whatsapp", label: "WhatsApp", type: "tel", section: "Contact" },
  { key: "email", label: "Email", type: "email", section: "Contact", required: true },
  { key: "address", label: "Address", section: "Contact" },
  { key: "googleMapsUrl", label: "Google Maps URL", type: "url", section: "Contact" },
  { key: "openingHours", label: "Opening hours", section: "Operations" },
  { key: "currency", label: "Currency code", section: "Operations", required: true },
  { key: "timezone", label: "Timezone", section: "Operations", required: true },
  { key: "facebookUrl", label: "Facebook URL", type: "url", section: "Social media" },
  { key: "instagramUrl", label: "Instagram URL", type: "url", section: "Social media" },
  { key: "tiktokUrl", label: "TikTok URL", type: "url", section: "Social media" },
  { key: "youtubeUrl", label: "YouTube URL", type: "url", section: "Social media" },
  { key: "seoTitle", label: "SEO title", section: "SEO", required: true },
  { key: "seoDescription", label: "SEO description", section: "SEO" },
  { key: "footerText", label: "Footer copyright text", section: "SEO" },
];

export default function WebsiteSettings() {
  const { settings, isLoading, refreshSettings } = useWebsiteSettings();
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);
  useEffect(() => { setForm(settings); }, [settings]);
  useEffect(() => { document.title = "Website Settings | RestaurantPro"; }, []);
  const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(settings), [form, settings]);
  const sections = [...new Set(fields.map(field => field.section))];

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!form.restaurantName.trim() || !form.email.trim() || !form.phone.trim()) {
      toast.error("Restaurant name, email and phone are required.");
      return;
    }
    setSaving(true);
    const payload = {
      id: 1,
      restaurant_name: form.restaurantName.trim(), tagline: form.tagline.trim(), description: form.description.trim(),
      logo_url: form.logoUrl.trim() || null, hero_image_url: form.heroImageUrl.trim() || null,
      phone: form.phone.trim(), whatsapp: form.whatsapp.trim(), email: form.email.trim().toLowerCase(), address: form.address.trim(),
      google_maps_url: form.googleMapsUrl.trim() || null, opening_hours: form.openingHours.trim(), currency: form.currency.trim().toUpperCase(), timezone: form.timezone.trim(),
      facebook_url: form.facebookUrl.trim() || null, instagram_url: form.instagramUrl.trim() || null, tiktok_url: form.tiktokUrl.trim() || null, youtube_url: form.youtubeUrl.trim() || null,
      seo_title: form.seoTitle.trim(), seo_description: form.seoDescription.trim(), footer_text: form.footerText.trim(),
      maintenance_mode: form.maintenanceMode, reservations_enabled: form.reservationsEnabled,
    };
    const { error } = await supabase.from("website_settings").upsert(payload, { onConflict: "id" });
    setSaving(false);
    if (error) { console.error(error); toast.error(error.message); return; }
    await refreshSettings();
    toast.success("Website settings saved.");
  }

  if (isLoading) return <div className="flex items-center gap-3 text-zinc-400"><Loader2 className="animate-spin"/>Loading website settings…</div>;

  return <form onSubmit={save} className="space-y-6">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div><p className="text-sm font-semibold uppercase tracking-wider text-amber-400">Module 2</p><h1 className="text-3xl font-bold">Website Settings</h1><p className="mt-1 text-zinc-400">Manage public branding, contact information, operations and SEO.</p></div>
      <div className="flex gap-2"><button type="button" disabled={!dirty || saving} onClick={() => setForm(settings)} className="flex items-center gap-2 rounded-xl border border-zinc-700 px-4 py-2 disabled:opacity-40"><RotateCcw className="w-4"/>Reset</button><button type="submit" disabled={!dirty || saving} className="flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-2 font-bold text-white disabled:opacity-40">{saving?<Loader2 className="w-4 animate-spin"/>:<Save className="w-4"/>}Save changes</button></div>
    </div>

    {sections.map(section => <section key={section} className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5"><h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><Globe2 className="w-5 text-amber-400"/>{section}</h2><div className="grid gap-4 md:grid-cols-2">{fields.filter(f=>f.section===section).map(field => {
      const value = form[field.key];
      const wide = field.key === "description" || field.key === "address" || field.key === "seoDescription";
      return <label key={field.key} className={`grid gap-2 ${wide?'md:col-span-2':''}`}><span className="text-sm font-semibold text-zinc-300">{field.label}{field.required?' *':''}</span>{wide?<textarea rows={3} value={String(value)} onChange={e=>setForm(prev=>({...prev,[field.key]:e.target.value}))} className="rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 outline-none focus:border-amber-500"/>:<input type={field.type ?? "text"} required={field.required} value={String(value)} onChange={e=>setForm(prev=>({...prev,[field.key]:e.target.value}))} className="rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 outline-none focus:border-amber-500"/>}</label>
    })}</div></section>)}

    <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5"><h2 className="mb-4 text-lg font-bold">Availability</h2><div className="grid gap-4 md:grid-cols-2"><label className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950 p-4"><span><strong>Reservations</strong><small className="block text-zinc-500">Allow customers to access booking features.</small></span><input type="checkbox" checked={form.reservationsEnabled} onChange={e=>setForm(prev=>({...prev,reservationsEnabled:e.target.checked}))}/></label><label className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950 p-4"><span><strong>Maintenance mode</strong><small className="block text-zinc-500">Show a maintenance notice on the public site.</small></span><input type="checkbox" checked={form.maintenanceMode} onChange={e=>setForm(prev=>({...prev,maintenanceMode:e.target.checked}))}/></label></div></section>
  </form>;
}
