import React, { useState, useEffect } from 'react';
import { 
  Image as ImageIcon, 
  Heart, 
  X, 
  Sparkles, 
  UtensilsCrossed 
} from 'lucide-react';
import { GalleryItem } from '../types';
import { GALLERY_ITEMS } from '../data/restaurantData';

interface GallerySectionProps {
  onSelectDishToOrder?: (dishName: string) => void;
  galleryItems?: GalleryItem[];
}

export const GallerySection: React.FC<GallerySectionProps> = ({ onSelectDishToOrder, galleryItems: propGalleryItems }) => {
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'dishes' | 'ambiance' | 'grill' | 'customers'>('all');
  const [activeLightbox, setActiveLightbox] = useState<GalleryItem | null>(null);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(propGalleryItems || GALLERY_ITEMS);

  useEffect(() => {
    if (propGalleryItems && propGalleryItems.length > 0) {
      setGalleryItems(propGalleryItems);
    } else {
      fetch('/api/gallery')
        .then(r => r.json())
        .then(data => {
          if (Array.isArray(data) && data.length > 0) setGalleryItems(data);
        })
        .catch(() => {});
    }
  }, [propGalleryItems]);

  const filterTabs = [
    { id: 'all', label: 'All Showcase' },
    { id: 'dishes', label: 'Signature Dishes' },
    { id: 'ambiance', label: 'Rooftop Ambiance' },
    { id: 'grill', label: 'Live Grill & Kitchen' },
  ];

  const filteredItems = galleryItems.filter((item) => {
    if (selectedFilter === 'all') return true;
    return item.category === selectedFilter;
  });

  const handleLike = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setGalleryItems(items =>
      items.map(i => (i.id === id ? { ...i, likes: i.likes + 1 } : i))
    );
    if (activeLightbox && activeLightbox.id === id) {
      setActiveLightbox(prev => (prev ? { ...prev, likes: prev.likes + 1 } : null));
    }
  };

  return (
    <section id="gallery" className="py-16 bg-zinc-950 text-white scroll-mt-20 border-t border-zinc-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center space-y-3 max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold">
            <ImageIcon className="w-4 h-4" />
            <span>INTERACTIVE FOOD & AMBIANCE GALLERY</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold font-serif text-white">
            Experience the Kolachi Ambiance
          </h2>
          <p className="text-zinc-400 text-sm sm:text-base">
            Take a visual journey through our charcoal flames, sizzling cast iron handis, coastal ocean breeze dining decks, and unforgettable culinary craftsmanship.
          </p>

          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedFilter(tab.id as any)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition ${
                  selectedFilter === tab.id
                    ? 'bg-amber-500 text-zinc-950 shadow-md font-bold'
                    : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800 border border-zinc-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Masonry / Grid Layout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              onClick={() => setActiveLightbox(item)}
              className="group relative h-72 rounded-3xl overflow-hidden cursor-pointer bg-zinc-900 border border-amber-900/30 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-amber-500/50"
            >
              <img
                src={item.image}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-110 transition duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent opacity-80 group-hover:opacity-90 transition" />

              {/* Bottom Info Bar Overlay */}
              <div className="absolute bottom-0 inset-x-0 p-5 space-y-2 flex flex-col justify-end">
                <div className="flex justify-between items-end">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider">
                      {item.category.toUpperCase()}
                    </span>
                    <h3 className="text-lg font-bold font-serif text-white leading-tight">
                      {item.title}
                    </h3>
                  </div>

                  {/* Likes Button */}
                  <button
                    onClick={(e) => handleLike(item.id, e)}
                    className="p-2 rounded-full bg-zinc-950/80 backdrop-blur-md text-red-400 hover:scale-110 transition flex items-center gap-1 border border-zinc-800 text-xs"
                  >
                    <Heart className="w-4 h-4 fill-red-500 text-red-500" />
                    <span className="font-bold text-white text-[11px]">{item.likes}</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Lightbox Modal */}
      {activeLightbox && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/95 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-zinc-900 border border-amber-500/40 rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl relative text-white space-y-4">
            
            <button
              onClick={() => setActiveLightbox(null)}
              className="absolute top-4 right-4 z-10 p-2.5 rounded-full bg-zinc-950/80 hover:bg-zinc-800 text-zinc-300 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative h-80 sm:h-96 bg-zinc-950">
              <img
                src={activeLightbox.image}
                alt={activeLightbox.title}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="p-6 space-y-3">
              <div className="flex justify-between items-center">
                <div>
                  <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">{activeLightbox.category}</span>
                  <h3 className="text-2xl font-bold font-serif text-white">{activeLightbox.title}</h3>
                </div>

                <button
                  onClick={(e) => handleLike(activeLightbox.id, e)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-950/60 border border-red-500/40 text-red-400 font-bold text-xs"
                >
                  <Heart className="w-4 h-4 fill-red-500" />
                  <span>{activeLightbox.likes} Likes</span>
                </button>
              </div>

              <p className="text-sm text-zinc-300 leading-relaxed">{activeLightbox.description}</p>

              {activeLightbox.featuredDish && (
                <div className="pt-2 border-t border-zinc-800 flex justify-between items-center">
                  <span className="text-xs text-zinc-400">Featured Menu Dish: <strong className="text-amber-300">{activeLightbox.featuredDish}</strong></span>
                  {onSelectDishToOrder && (
                    <button
                      onClick={() => {
                        onSelectDishToOrder(activeLightbox.featuredDish!);
                        setActiveLightbox(null);
                      }}
                      className="inline-flex items-center gap-1.5 bg-amber-500 text-zinc-950 font-bold px-4 py-2 rounded-xl text-xs hover:bg-amber-400 transition"
                    >
                      <UtensilsCrossed className="w-3.5 h-3.5" />
                      <span>Order This Dish</span>
                    </button>
                  )}
                </div>
              )}
            </div>

          </div>
        </div>
      )}

    </section>
  );
};
