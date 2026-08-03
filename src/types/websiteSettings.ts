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
  menuBadge: string;
  menuTitle: string;
  menuSubtitle: string;
  menuSearchPlaceholder: string;
  locationsBadge: string;
  locationsTitle: string;
  locationsSubtitle: string;
  deliveryCheckerTitle: string;
  deliveryCheckerDescription: string;
  reviewsBadge: string;
  reviewsTitle: string;
  reviewsSubtitle: string;
  reviewsEnabled: boolean;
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
  currency: "USD",
  timezone: "UTC",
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
  menuBadge: "Our menu",
  menuTitle: "Explore our menu",
  menuSubtitle: "Browse current dishes, prices and availability.",
  menuSearchPlaceholder: "Search menu items...",
  locationsBadge: "Locations & delivery",
  locationsTitle: "Visit us or check delivery coverage",
  locationsSubtitle: "Find a branch, contact us or check whether delivery is available in your area.",
  deliveryCheckerTitle: "Check your delivery area",
  deliveryCheckerDescription: "Enter your neighborhood or area name.",
  reviewsBadge: "Customer reviews",
  reviewsTitle: "What our customers say",
  reviewsSubtitle: "Read approved customer feedback or share your experience.",
  reviewsEnabled: true,
};
