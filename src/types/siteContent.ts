export interface PublicSectionContent {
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
}

export interface BranchRecord {
  id: string;
  name: string;
  area: string;
  address: string;
  phone: string;
  whatsapp: string;
  opening_hours: string;
  map_embed_url: string | null;
  google_maps_url: string | null;
  image_url: string | null;
  is_active: boolean;
  sort_order: number;
}

export interface DeliveryZoneRecord {
  id: string;
  branch_id: string | null;
  area_name: string;
  estimated_minutes: number;
  delivery_fee: number;
  minimum_order: number;
  is_active: boolean;
  sort_order: number;
  restaurant_branches?: { name: string } | null;
}

export interface ReviewRecord {
  id: string;
  author_name: string;
  rating: number;
  comment: string;
  dish_recommended: string | null;
  branch_id: string | null;
  is_approved: boolean;
  is_featured: boolean;
  likes: number;
  created_at: string;
  restaurant_branches?: { name: string } | null;
}
