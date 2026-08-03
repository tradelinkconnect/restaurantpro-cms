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

function text(row: Record<string, unknown>, key: string, fallback = "") {
  const value = row[key];
  return value === null || value === undefined ? fallback : String(value);
}

function mapRow(row: Record<string, unknown>): WebsiteSettings {
  return {
    id: Number(row.id ?? 1),
    restaurantName: text(row, "restaurant_name", defaultWebsiteSettings.restaurantName),
    tagline: text(row, "tagline", defaultWebsiteSettings.tagline),
    description: text(row, "description", defaultWebsiteSettings.description),
    logoUrl: text(row, "logo_url"), faviconUrl: text(row, "favicon_url"), heroImageUrl: text(row, "hero_image_url"),
    phone: text(row, "phone"), whatsapp: text(row, "whatsapp"), email: text(row, "email"), address: text(row, "address"),
    googleMapsUrl: text(row, "google_maps_url"), openingHours: text(row, "opening_hours"),
    currency: text(row, "currency", defaultWebsiteSettings.currency), timezone: text(row, "timezone", defaultWebsiteSettings.timezone),
    facebookUrl: text(row, "facebook_url"), instagramUrl: text(row, "instagram_url"), tiktokUrl: text(row, "tiktok_url"), youtubeUrl: text(row, "youtube_url"),
    seoTitle: text(row, "seo_title", defaultWebsiteSettings.seoTitle), seoDescription: text(row, "seo_description", defaultWebsiteSettings.seoDescription),
    footerText: text(row, "footer_text", defaultWebsiteSettings.footerText),
    maintenanceMode: Boolean(row.maintenance_mode), reservationsEnabled: row.reservations_enabled !== false,
    primaryColor: text(row, "primary_color", defaultWebsiteSettings.primaryColor),
    secondaryColor: text(row, "secondary_color", defaultWebsiteSettings.secondaryColor),
    accentColor: text(row, "accent_color", defaultWebsiteSettings.accentColor),
    backgroundColor: text(row, "background_color", defaultWebsiteSettings.backgroundColor),
    textColor: text(row, "text_color", defaultWebsiteSettings.textColor),
    headingFont: text(row, "heading_font", defaultWebsiteSettings.headingFont),
    bodyFont: text(row, "body_font", defaultWebsiteSettings.bodyFont),
    buttonRadius: Number(row.button_radius ?? defaultWebsiteSettings.buttonRadius),
    aiEnabled: row.ai_enabled !== false,
    aiAssistantName: text(row, "ai_assistant_name", defaultWebsiteSettings.aiAssistantName),
    aiWelcomeMessage: text(row, "ai_welcome_message", defaultWebsiteSettings.aiWelcomeMessage),
    aiTone: text(row, "ai_tone", defaultWebsiteSettings.aiTone),
    aiUseLiveMenu: row.ai_use_live_menu !== false,
    aiMaxRecommendations: Number(row.ai_max_recommendations ?? defaultWebsiteSettings.aiMaxRecommendations),
    aiFallbackMessage: text(row, "ai_fallback_message", defaultWebsiteSettings.aiFallbackMessage),
    menuBadge: text(row, "menu_badge", defaultWebsiteSettings.menuBadge),
    menuTitle: text(row, "menu_title", defaultWebsiteSettings.menuTitle),
    menuSubtitle: text(row, "menu_subtitle", defaultWebsiteSettings.menuSubtitle),
    menuSearchPlaceholder: text(row, "menu_search_placeholder", defaultWebsiteSettings.menuSearchPlaceholder),
    locationsBadge: text(row, "locations_badge", defaultWebsiteSettings.locationsBadge),
    locationsTitle: text(row, "locations_title", defaultWebsiteSettings.locationsTitle),
    locationsSubtitle: text(row, "locations_subtitle", defaultWebsiteSettings.locationsSubtitle),
    deliveryCheckerTitle: text(row, "delivery_checker_title", defaultWebsiteSettings.deliveryCheckerTitle),
    deliveryCheckerDescription: text(row, "delivery_checker_description", defaultWebsiteSettings.deliveryCheckerDescription),
    reviewsBadge: text(row, "reviews_badge", defaultWebsiteSettings.reviewsBadge),
    reviewsTitle: text(row, "reviews_title", defaultWebsiteSettings.reviewsTitle),
    reviewsSubtitle: text(row, "reviews_subtitle", defaultWebsiteSettings.reviewsSubtitle),
    reviewsEnabled: row.reviews_enabled !== false,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

function applyBranding(settings: WebsiteSettings) {
  const root = document.documentElement;
  root.style.setProperty("--brand-primary", settings.primaryColor);
  root.style.setProperty("--brand-secondary", settings.secondaryColor);
  root.style.setProperty("--brand-accent", settings.accentColor);
  root.style.setProperty("--brand-background", settings.backgroundColor);
  root.style.setProperty("--brand-text", settings.textColor);
  root.style.setProperty("--brand-heading-font", settings.headingFont);
  root.style.setProperty("--brand-body-font", settings.bodyFont);
  root.style.setProperty("--brand-button-radius", `${Math.max(0, Math.min(40, settings.buttonRadius))}px`);

  let favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!favicon) {
    favicon = document.createElement("link");
    favicon.rel = "icon";
    document.head.appendChild(favicon);
  }
  if (settings.faviconUrl) favicon.href = settings.faviconUrl;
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
    } else {
      setSettings(data ? mapRow(data) : defaultWebsiteSettings);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => { void refreshSettings(); }, [refreshSettings]);
  useEffect(() => { applyBranding(settings); }, [settings]);

  const value = useMemo(() => ({ settings, isLoading, error, refreshSettings }), [settings, isLoading, error, refreshSettings]);
  return <WebsiteSettingsContext.Provider value={value}>{children}</WebsiteSettingsContext.Provider>;
}
