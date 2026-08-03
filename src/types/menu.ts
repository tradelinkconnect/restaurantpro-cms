export interface MenuCategoryRecord {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface MenuItemRecord {
  id: string;
  category_id: string;
  name: string;
  urdu_name: string | null;
  description: string;
  price: number;
  discount_price: number | null;
  image_url: string | null;
  spice_level: 0 | 1 | 2 | 3;
  is_halal: boolean;
  is_featured: boolean;
  is_vegetarian: boolean;
  is_gluten_free: boolean;
  is_available: boolean;
  portion_size: string;
  preparation_time_minutes: number;
  tags: string[];
  sort_order: number;
  created_at: string;
  updated_at: string;
  menu_categories?: Pick<MenuCategoryRecord, 'name' | 'slug' | 'icon'> | null;
}
