export interface GalleryCategoryRecord {
  id: string;
  name: string;
  slug: string;
  description: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface GalleryImageRecord {
  id: string;
  category_id: string;
  title: string;
  caption: string;
  alt_text: string;
  image_url: string;
  storage_path: string | null;
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  gallery_categories?: Pick<GalleryCategoryRecord, 'id' | 'name' | 'slug'> | null;
}
