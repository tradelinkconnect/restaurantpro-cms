import { useEffect, useMemo, useState } from 'react';
import { Image as ImageIcon, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { GalleryCategoryRecord, GalleryImageRecord } from '../types/gallery';

interface GallerySectionProps {
  onSelectDishToOrder?: (dishName: string) => void;
  galleryItems?: unknown[];
}

export function GallerySection(_props: GallerySectionProps) {
  const [categories, setCategories] = useState<GalleryCategoryRecord[]>([]);
  const [images, setImages] = useState<GalleryImageRecord[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeImage, setActiveImage] = useState<GalleryImageRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function loadGallery() {
      const [categoryResult, imageResult] = await Promise.all([
        supabase.from('gallery_categories').select('*').eq('is_active', true).order('sort_order').order('name'),
        supabase.from('gallery_images').select('*, gallery_categories(id,name,slug)').eq('is_active', true).order('is_featured', { ascending: false }).order('sort_order').order('created_at', { ascending: false }),
      ]);
      if (!mounted) return;
      if (!categoryResult.error) setCategories((categoryResult.data ?? []) as GalleryCategoryRecord[]);
      if (!imageResult.error) setImages((imageResult.data ?? []) as GalleryImageRecord[]);
      setLoading(false);
    }
    void loadGallery();
    return () => { mounted = false; };
  }, []);

  const filteredImages = useMemo(() => selectedCategory === 'all'
    ? images
    : images.filter((image) => image.gallery_categories?.slug === selectedCategory), [images, selectedCategory]);

  if (!loading && images.length === 0) return null;

  return <section id="gallery" className="scroll-mt-20 border-t border-zinc-900 bg-zinc-950 py-16 text-white">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="mx-auto mb-10 max-w-3xl space-y-3 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold text-amber-400"><ImageIcon className="w-4"/>RESTAURANT GALLERY</div>
        <h2 className="font-serif text-3xl font-extrabold sm:text-4xl">Experience Our Food and Ambiance</h2>
        <p className="text-sm text-zinc-400 sm:text-base">Explore signature dishes, live cooking and memorable dining moments.</p>
        <div className="flex flex-wrap justify-center gap-2 pt-4"><button onClick={()=>setSelectedCategory('all')} className={`rounded-full px-4 py-2 text-xs font-semibold ${selectedCategory==='all'?'bg-amber-500 text-zinc-950':'border border-zinc-800 bg-zinc-900 text-zinc-300'}`}>All</button>{categories.map(category=><button key={category.id} onClick={()=>setSelectedCategory(category.slug)} className={`rounded-full px-4 py-2 text-xs font-semibold ${selectedCategory===category.slug?'bg-amber-500 text-zinc-950':'border border-zinc-800 bg-zinc-900 text-zinc-300'}`}>{category.name}</button>)}</div>
      </div>

      {loading ? <div className="grid min-h-52 place-items-center text-zinc-500">Loading gallery…</div> : <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{filteredImages.map(image=><button key={image.id} onClick={()=>setActiveImage(image)} className="group relative h-72 overflow-hidden rounded-3xl border border-amber-900/30 bg-zinc-900 text-left shadow-xl transition hover:-translate-y-1 hover:border-amber-500/50"><img src={image.image_url} alt={image.alt_text || image.title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110"/><div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/10 to-transparent"/><div className="absolute inset-x-0 bottom-0 p-5"><span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">{image.gallery_categories?.name}</span><h3 className="font-serif text-lg font-bold">{image.title}</h3>{image.caption && <p className="mt-1 line-clamp-2 text-xs text-zinc-300">{image.caption}</p>}</div></button>)}</div>}
    </div>

    {activeImage && <div className="fixed inset-0 z-50 grid place-items-center bg-zinc-950/95 p-4 backdrop-blur-md" role="dialog" aria-modal="true" aria-label={activeImage.title}><div className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-amber-500/30 bg-zinc-900 shadow-2xl"><button onClick={()=>setActiveImage(null)} className="absolute right-4 top-4 z-10 rounded-full bg-zinc-950/80 p-2.5"><X className="w-5"/></button><img src={activeImage.image_url} alt={activeImage.alt_text || activeImage.title} className="max-h-[70vh] w-full object-contain bg-black"/><div className="p-6"><p className="text-xs font-bold uppercase text-amber-400">{activeImage.gallery_categories?.name}</p><h3 className="mt-1 text-2xl font-bold">{activeImage.title}</h3>{activeImage.caption && <p className="mt-2 text-zinc-300">{activeImage.caption}</p>}</div></div></div>}
  </section>;
}
