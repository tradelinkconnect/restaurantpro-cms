import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { Save, RotateCcw, Globe2, Loader2, Upload, Palette, Bot, Image as ImageIcon } from "lucide-react";
import toast from "react-hot-toast";
import { supabase } from "../lib/supabase";
import { useWebsiteSettings } from "../hooks/useWebsiteSettings";
import type { WebsiteSettings as WebsiteSettingsType } from "../types/websiteSettings";

type StringKey = { [K in keyof WebsiteSettingsType]: WebsiteSettingsType[K] extends string ? K : never }[keyof WebsiteSettingsType];

const textFields: Array<{ key: StringKey; label: string; type?: string; section: string; wide?: boolean; required?: boolean }> = [
  { key: "restaurantName", label: "Restaurant name", section: "Identity", required: true },
  { key: "tagline", label: "Tagline", section: "Identity" },
  { key: "description", label: "Business description", section: "Identity", wide: true },
  { key: "phone", label: "Phone", type: "tel", section: "Contact", required: true },
  { key: "whatsapp", label: "WhatsApp", type: "tel", section: "Contact" },
  { key: "email", label: "Email", type: "email", section: "Contact", required: true },
  { key: "address", label: "Address", section: "Contact", wide: true },
  { key: "googleMapsUrl", label: "Google Maps URL", type: "url", section: "Contact", wide: true },
  { key: "openingHours", label: "Opening hours", section: "Operations" },
  { key: "currency", label: "Currency code", section: "Operations", required: true },
  { key: "timezone", label: "Timezone", section: "Operations", required: true },
  { key: "facebookUrl", label: "Facebook URL", type: "url", section: "Social media" },
  { key: "instagramUrl", label: "Instagram URL", type: "url", section: "Social media" },
  { key: "tiktokUrl", label: "TikTok URL", type: "url", section: "Social media" },
  { key: "youtubeUrl", label: "YouTube URL", type: "url", section: "Social media" },
  { key: "seoTitle", label: "SEO title", section: "SEO", required: true },
  { key: "seoDescription", label: "SEO description", section: "SEO", wide: true },
  { key: "footerText", label: "Footer copyright text", section: "SEO", wide: true },
  { key: "menuBadge", label: "Menu badge", section: "Public sections" },
  { key: "menuTitle", label: "Menu title", section: "Public sections" },
  { key: "menuSubtitle", label: "Menu description", section: "Public sections", wide: true },
  { key: "menuSearchPlaceholder", label: "Menu search placeholder", section: "Public sections" },
  { key: "locationsBadge", label: "Locations badge", section: "Public sections" },
  { key: "locationsTitle", label: "Locations title", section: "Public sections" },
  { key: "locationsSubtitle", label: "Locations description", section: "Public sections", wide: true },
  { key: "deliveryCheckerTitle", label: "Delivery checker title", section: "Public sections" },
  { key: "deliveryCheckerDescription", label: "Delivery checker description", section: "Public sections", wide: true },
  { key: "reviewsBadge", label: "Reviews badge", section: "Public sections" },
  { key: "reviewsTitle", label: "Reviews title", section: "Public sections" },
  { key: "reviewsSubtitle", label: "Reviews description", section: "Public sections", wide: true },
];

const colorFields: Array<{ key: StringKey; label: string }> = [
  { key: "primaryColor", label: "Primary colour" }, { key: "secondaryColor", label: "Secondary colour" },
  { key: "accentColor", label: "Accent colour" }, { key: "backgroundColor", label: "Background colour" },
  { key: "textColor", label: "Text colour" },
];

function safeName(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/^-|-$/g, "");
}

export default function WebsiteSettings() {
  const { settings, isLoading, refreshSettings } = useWebsiteSettings();
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<"logo" | "favicon" | "hero" | null>(null);
  useEffect(() => { setForm(settings); }, [settings]);
  useEffect(() => { document.title = "Website Settings | RestaurantPro"; }, []);
  const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(settings), [form, settings]);
  const sections = [...new Set(textFields.map(field => field.section))];

  async function uploadBranding(kind: "logo" | "favicon" | "hero", event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!(["image/jpeg", "image/png", "image/webp", "image/svg+xml", "image/x-icon"].includes(file.type))) {
      toast.error("Use JPG, PNG, WebP, SVG or ICO files."); return;
    }
    if (file.size > 5 * 1024 * 1024) { toast.error("Image must be 5 MB or smaller."); return; }
    setUploading(kind);
    const path = `${kind}/${Date.now()}-${safeName(file.name)}`;
    const { error } = await supabase.storage.from("website-branding").upload(path, file, { upsert: false, cacheControl: "3600" });
    if (error) { setUploading(null); toast.error(error.message); return; }
    const { data } = supabase.storage.from("website-branding").getPublicUrl(path);
    const key = kind === "logo" ? "logoUrl" : kind === "favicon" ? "faviconUrl" : "heroImageUrl";
    setForm(prev => ({ ...prev, [key]: data.publicUrl }));
    setUploading(null);
    toast.success(`${kind[0].toUpperCase() + kind.slice(1)} uploaded. Save changes to publish it.`);
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!form.restaurantName.trim() || !form.email.trim() || !form.phone.trim()) {
      toast.error("Restaurant name, email and phone are required."); return;
    }
    setSaving(true);
    const payload = {
      id: 1,
      restaurant_name: form.restaurantName.trim(), tagline: form.tagline.trim(), description: form.description.trim(),
      logo_url: form.logoUrl.trim() || null, favicon_url: form.faviconUrl.trim() || null, hero_image_url: form.heroImageUrl.trim() || null,
      phone: form.phone.trim(), whatsapp: form.whatsapp.trim(), email: form.email.trim().toLowerCase(), address: form.address.trim(),
      google_maps_url: form.googleMapsUrl.trim() || null, opening_hours: form.openingHours.trim(), currency: form.currency.trim().toUpperCase(), timezone: form.timezone.trim(),
      facebook_url: form.facebookUrl.trim() || null, instagram_url: form.instagramUrl.trim() || null, tiktok_url: form.tiktokUrl.trim() || null, youtube_url: form.youtubeUrl.trim() || null,
      seo_title: form.seoTitle.trim(), seo_description: form.seoDescription.trim(), footer_text: form.footerText.trim(),
      maintenance_mode: form.maintenanceMode, reservations_enabled: form.reservationsEnabled,
      primary_color: form.primaryColor, secondary_color: form.secondaryColor, accent_color: form.accentColor,
      background_color: form.backgroundColor, text_color: form.textColor, heading_font: form.headingFont.trim(), body_font: form.bodyFont.trim(), button_radius: form.buttonRadius,
      ai_enabled: form.aiEnabled, ai_assistant_name: form.aiAssistantName.trim(), ai_welcome_message: form.aiWelcomeMessage.trim(), ai_tone: form.aiTone.trim(),
      ai_use_live_menu: form.aiUseLiveMenu, ai_max_recommendations: form.aiMaxRecommendations, ai_fallback_message: form.aiFallbackMessage.trim(),
      menu_badge: form.menuBadge.trim(), menu_title: form.menuTitle.trim(), menu_subtitle: form.menuSubtitle.trim(), menu_search_placeholder: form.menuSearchPlaceholder.trim(),
      locations_badge: form.locationsBadge.trim(), locations_title: form.locationsTitle.trim(), locations_subtitle: form.locationsSubtitle.trim(),
      delivery_checker_title: form.deliveryCheckerTitle.trim(), delivery_checker_description: form.deliveryCheckerDescription.trim(),
      reviews_badge: form.reviewsBadge.trim(), reviews_title: form.reviewsTitle.trim(), reviews_subtitle: form.reviewsSubtitle.trim(), reviews_enabled: form.reviewsEnabled,
    };
    const { error } = await supabase.from("website_settings").upsert(payload, { onConflict: "id" });
    setSaving(false);
    if (error) { console.error(error); toast.error(error.message); return; }
    await refreshSettings();
    toast.success("Website, theme and AI settings saved.");
  }

  if (isLoading) return <div className="flex items-center gap-3 text-zinc-400"><Loader2 className="animate-spin"/>Loading website settings…</div>;

  return <form onSubmit={save} className="space-y-6">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div><p className="text-sm font-semibold uppercase tracking-wider text-amber-400">Production Branding</p><h1 className="text-3xl font-bold">Website, Theme & AI</h1><p className="mt-1 text-zinc-400">Control the restaurant identity without changing source code.</p></div>
      <div className="flex gap-2"><button type="button" disabled={!dirty || saving} onClick={() => setForm(settings)} className="flex items-center gap-2 rounded-xl border border-zinc-700 px-4 py-2 disabled:opacity-40"><RotateCcw className="w-4"/>Reset</button><button type="submit" disabled={!dirty || saving || Boolean(uploading)} className="flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-2 font-bold text-white disabled:opacity-40">{saving?<Loader2 className="w-4 animate-spin"/>:<Save className="w-4"/>}Save changes</button></div>
    </div>

    <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5"><h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><ImageIcon className="w-5 text-amber-400"/>Brand images</h2><div className="grid gap-5 lg:grid-cols-3">{([
      ["logo", "Logo", form.logoUrl], ["favicon", "Favicon", form.faviconUrl], ["hero", "Hero image", form.heroImageUrl]
    ] as const).map(([kind,label,url]) => <div key={kind} className="rounded-xl border border-zinc-800 bg-zinc-950 p-4"><div className="mb-3 h-32 overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900 grid place-items-center">{url?<img src={url} alt={label} className="max-h-full max-w-full object-contain"/>:<span className="text-sm text-zinc-500">No {label.toLowerCase()}</span>}</div><label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-sm font-semibold hover:border-amber-500"><Upload className="w-4"/>{uploading===kind?"Uploading…":`Upload ${label}`}<input className="hidden" type="file" accept="image/*,.ico" onChange={e=>void uploadBranding(kind,e)} disabled={Boolean(uploading)}/></label></div>)}</div></section>

    {sections.map(section => <section key={section} className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5"><h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><Globe2 className="w-5 text-amber-400"/>{section}</h2><div className="grid gap-4 md:grid-cols-2">{textFields.filter(f=>f.section===section).map(field => <label key={field.key} className={`grid gap-2 ${field.wide?'md:col-span-2':''}`}><span className="text-sm font-semibold text-zinc-300">{field.label}{field.required?' *':''}</span>{field.wide?<textarea rows={3} value={form[field.key]} onChange={e=>setForm(prev=>({...prev,[field.key]:e.target.value}))} className="rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 outline-none focus:border-amber-500"/>:<input type={field.type ?? "text"} required={field.required} value={form[field.key]} onChange={e=>setForm(prev=>({...prev,[field.key]:e.target.value}))} className="rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 outline-none focus:border-amber-500"/>}</label>)}</div></section>)}

    <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5"><h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><Palette className="w-5 text-amber-400"/>Theme</h2><div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{colorFields.map(field=><label key={field.key} className="grid gap-2"><span className="text-sm font-semibold text-zinc-300">{field.label}</span><div className="flex gap-2"><input type="color" value={form[field.key]} onChange={e=>setForm(prev=>({...prev,[field.key]:e.target.value}))} className="h-11 w-14 rounded border border-zinc-700 bg-zinc-950"/><input value={form[field.key]} onChange={e=>setForm(prev=>({...prev,[field.key]:e.target.value}))} className="min-w-0 flex-1 rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2"/></div></label>)}<label className="grid gap-2"><span className="text-sm font-semibold">Heading font CSS</span><input value={form.headingFont} onChange={e=>setForm(p=>({...p,headingFont:e.target.value}))} className="rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2"/></label><label className="grid gap-2"><span className="text-sm font-semibold">Body font CSS</span><input value={form.bodyFont} onChange={e=>setForm(p=>({...p,bodyFont:e.target.value}))} className="rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2"/></label><label className="grid gap-2"><span className="text-sm font-semibold">Button radius: {form.buttonRadius}px</span><input type="range" min="0" max="40" value={form.buttonRadius} onChange={e=>setForm(p=>({...p,buttonRadius:Number(e.target.value)}))}/></label></div></section>

    <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5"><h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><Bot className="w-5 text-amber-400"/>AI Assistant</h2><div className="grid gap-4 md:grid-cols-2"><label className="grid gap-2"><span className="text-sm font-semibold">Assistant name</span><input value={form.aiAssistantName} onChange={e=>setForm(p=>({...p,aiAssistantName:e.target.value}))} className="rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2"/></label><label className="grid gap-2"><span className="text-sm font-semibold">Tone</span><input value={form.aiTone} onChange={e=>setForm(p=>({...p,aiTone:e.target.value}))} className="rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2"/></label><label className="grid gap-2 md:col-span-2"><span className="text-sm font-semibold">Welcome message</span><textarea rows={3} value={form.aiWelcomeMessage} onChange={e=>setForm(p=>({...p,aiWelcomeMessage:e.target.value}))} className="rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2"/></label><label className="grid gap-2 md:col-span-2"><span className="text-sm font-semibold">Fallback message</span><textarea rows={2} value={form.aiFallbackMessage} onChange={e=>setForm(p=>({...p,aiFallbackMessage:e.target.value}))} className="rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2"/></label><label className="grid gap-2"><span className="text-sm font-semibold">Maximum recommendations</span><input type="number" min="1" max="8" value={form.aiMaxRecommendations} onChange={e=>setForm(p=>({...p,aiMaxRecommendations:Number(e.target.value)}))} className="rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2"/></label><Toggle label="Enable AI assistant" checked={form.aiEnabled} onChange={v=>setForm(p=>({...p,aiEnabled:v}))}/><Toggle label="Use only live available menu" checked={form.aiUseLiveMenu} onChange={v=>setForm(p=>({...p,aiUseLiveMenu:v}))}/></div></section>

    <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5"><h2 className="mb-4 text-lg font-bold">Availability</h2><div className="grid gap-4 md:grid-cols-2"><Toggle label="Reservations enabled" checked={form.reservationsEnabled} onChange={v=>setForm(p=>({...p,reservationsEnabled:v}))}/><Toggle label="Reviews enabled" checked={form.reviewsEnabled} onChange={v=>setForm(p=>({...p,reviewsEnabled:v}))}/><Toggle label="Maintenance mode" checked={form.maintenanceMode} onChange={v=>setForm(p=>({...p,maintenanceMode:v}))}/></div></section>
  </form>;
}

function Toggle({label,checked,onChange}:{label:string;checked:boolean;onChange:(value:boolean)=>void}) {
  return <label className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950 p-4"><strong>{label}</strong><input type="checkbox" checked={checked} onChange={e=>onChange(e.target.checked)}/></label>;
}
