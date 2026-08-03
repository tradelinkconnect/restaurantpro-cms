export interface WebsiteSettings {
  id: number;
  restaurantName: string;
  tagline: string;
  description: string;
  logoUrl: string;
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
  updatedAt?: string;
}

export const defaultWebsiteSettings: WebsiteSettings = {
  id: 1,
  restaurantName: "Kolachi Flame & Spice House",
  tagline: "Grill & Spice House • Karachi",
  description: "Karachi’s premier destination for authentic Shinwari Karahis, charcoal-smoked Behari Kababs and rooftop dining.",
  logoUrl: "",
  heroImageUrl: "",
  phone: "+92 21 3584 9901",
  whatsapp: "+92 300 8299100",
  email: "info@kolachiflame.com",
  address: "Clifton, Karachi, Pakistan",
  googleMapsUrl: "https://maps.google.com",
  openingHours: "Mon – Sun: 12:00 PM – 2:00 AM",
  currency: "PKR",
  timezone: "Asia/Karachi",
  facebookUrl: "https://facebook.com",
  instagramUrl: "https://instagram.com",
  tiktokUrl: "",
  youtubeUrl: "",
  seoTitle: "Kolachi Flame & Spice House Karachi",
  seoDescription: "Authentic Karachi barbecue, karahi, biryani and rooftop dining.",
  footerText: "All rights reserved.",
  maintenanceMode: false,
  reservationsEnabled: true,
};
