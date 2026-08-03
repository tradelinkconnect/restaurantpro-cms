export interface WebsiteSettings {
  id: number;
  restaurantName: string;
  tagline: string;
  description: string;
  logoUrl: string;
  faviconUrl: string;
  heroImageUrl: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  googleMapsUrl: string;
  openingHours: string;
  currency: string;
  timezone: string;
  facebookUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
  youtubeUrl: string;
  seoTitle: string;
  seoDescription: string;
  footerText: string;
  maintenanceMode: boolean;
  reservationsEnabled: boolean;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  headingFont: string;
  bodyFont: string;
  buttonRadius: number;
  aiEnabled: boolean;
  aiAssistantName: string;
  aiWelcomeMessage: string;
  aiTone: string;
  aiUseLiveMenu: boolean;
  aiMaxRecommendations: number;
  aiFallbackMessage: string;
  updatedAt?: string;
}

export const defaultWebsiteSettings: WebsiteSettings = {
  id: 1,
  restaurantName: "Your Restaurant",
  tagline: "Fresh food, warm hospitality",
  description: "Welcome to our restaurant. Update this description from Website Settings.",
  logoUrl: "",
  faviconUrl: "",
  heroImageUrl: "",
  phone: "",
  whatsapp: "",
  email: "",
  address: "",
  googleMapsUrl: "",
  openingHours: "",
  currency: "PKR",
  timezone: "Asia/Karachi",
  facebookUrl: "",
  instagramUrl: "",
  tiktokUrl: "",
  youtubeUrl: "",
  seoTitle: "Your Restaurant",
  seoDescription: "Restaurant menu, reservations and online ordering.",
  footerText: "All rights reserved.",
  maintenanceMode: false,
  reservationsEnabled: true,
  primaryColor: "#d97706",
  secondaryColor: "#18181b",
  accentColor: "#f59e0b",
  backgroundColor: "#09090b",
  textColor: "#ffffff",
  headingFont: "Georgia, serif",
  bodyFont: "Inter, system-ui, sans-serif",
  buttonRadius: 12,
  aiEnabled: true,
  aiAssistantName: "Restaurant Assistant",
  aiWelcomeMessage: "Welcome! Tell me how many guests you have or ask for menu recommendations.",
  aiTone: "Warm, concise and helpful",
  aiUseLiveMenu: true,
  aiMaxRecommendations: 4,
  aiFallbackMessage: "I’m sorry, I could not prepare a recommendation right now. Please explore our current menu.",
};
