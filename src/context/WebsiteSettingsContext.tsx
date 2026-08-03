import { createContext, useCallback, useEffect, useMemo, useState, type PropsWithChildren } from "react";
import { supabase } from "../lib/supabase";
import { defaultWebsiteSettings, type WebsiteSettings } from "../types/websiteSettings";

interface WebsiteSettingsContextValue {
  settings: WebsiteSettings;
  isLoading: boolean;
  error: string | null;
  refreshSettings: () => Promise<void>;
}

export const WebsiteSettingsContext = createContext<WebsiteSettingsContextValue | undefined>(undefined);

function mapRow(row: Record<string, unknown>): WebsiteSettings {
  return {
    id: Number(row.id ?? 1),
    restaurantName: String(row.restaurant_name ?? defaultWebsiteSettings.restaurantName),
    tagline: String(row.tagline ?? defaultWebsiteSettings.tagline),
    description: String(row.description ?? defaultWebsiteSettings.description),
    logoUrl: String(row.logo_url ?? ""),
    heroImageUrl: String(row.hero_image_url ?? ""),
    phone: String(row.phone ?? defaultWebsiteSettings.phone),
    whatsapp: String(row.whatsapp ?? defaultWebsiteSettings.whatsapp),
    email: String(row.email ?? defaultWebsiteSettings.email),
    address: String(row.address ?? defaultWebsiteSettings.address),
    googleMapsUrl: String(row.google_maps_url ?? defaultWebsiteSettings.googleMapsUrl),
    openingHours: String(row.opening_hours ?? defaultWebsiteSettings.openingHours),
    currency: String(row.currency ?? defaultWebsiteSettings.currency),
    timezone: String(row.timezone ?? defaultWebsiteSettings.timezone),
    facebookUrl: String(row.facebook_url ?? ""),
    instagramUrl: String(row.instagram_url ?? ""),
    tiktokUrl: String(row.tiktok_url ?? ""),
    youtubeUrl: String(row.youtube_url ?? ""),
    seoTitle: String(row.seo_title ?? defaultWebsiteSettings.seoTitle),
    seoDescription: String(row.seo_description ?? defaultWebsiteSettings.seoDescription),
    footerText: String(row.footer_text ?? defaultWebsiteSettings.footerText),
    maintenanceMode: Boolean(row.maintenance_mode),
    reservationsEnabled: row.reservations_enabled !== false,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export function WebsiteSettingsProvider({ children }: PropsWithChildren) {
  const [settings, setSettings] = useState(defaultWebsiteSettings);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshSettings = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const { data, error: queryError } = await supabase.from("website_settings").select("*").eq("id", 1).maybeSingle();
    if (queryError) {
      console.error("Website settings could not be loaded:", queryError.message);
      setError(queryError.message);
      setSettings(defaultWebsiteSettings);
    } else if (data) {
      setSettings(mapRow(data));
    } else {
      setSettings(defaultWebsiteSettings);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => { void refreshSettings(); }, [refreshSettings]);

  const value = useMemo(() => ({ settings, isLoading, error, refreshSettings }), [settings, isLoading, error, refreshSettings]);
  return <WebsiteSettingsContext.Provider value={value}>{children}</WebsiteSettingsContext.Provider>;
}
