import React, { useState, useMemo, useEffect } from 'react';
import { 
  UtensilsCrossed, 
  Search, 
  Flame, 
  Plus, 
  Check, 
  Sparkles, 
  Clock, 
  X, 
  ShoppingBag,
  Info
} from 'lucide-react';
import { MenuItem, CuisineCategory, CartItem } from '../types';
import { MENU_ITEMS } from '../data/restaurantData';
import { supabase } from '../lib/supabase';
import type { MenuCategoryRecord, MenuItemRecord } from '../types/menu';

interface MenuSectionProps {
  onAddToCart: (item: CartItem) => void;
  onOpenAIModal: () => void;
  menuItems?: MenuItem[];
}

export const MenuSection: React.FC<MenuSectionProps> = ({
  onAddToCart,
  onOpenAIModal,
  menuItems: propMenuItems
}) => {
  const [itemsList, setItemsList] = useState<MenuItem[]>(propMenuItems || MENU_ITEMS);
  const [dynamicCategories, setDynamicCategories] = useState<MenuCategoryRecord[]>([]);

  useEffect(() => {
    if (propMenuItems && propMenuItems.length > 0) {
      setItemsList(propMenuItems);
      return;
    }
    const loadMenu = async () => {
      const [categoryResult, itemResult] = await Promise.all([
        supabase.from('menu_categories').select('*').eq('is_active', true).order('sort_order').order('name'),
        supabase.from('menu_items').select('*, menu_categories(name,slug,icon)').eq('is_available', true).order('sort_order').order('name'),
      ]);
      if (categoryResult.data) setDynamicCategories(categoryResult.data as MenuCategoryRecord[]);
      if (itemResult.data && itemResult.data.length > 0) {
        const mapped = (itemResult.data as MenuItemRecord[]).map((item) => ({
          id: item.id,
          name: item.name,
          urduName: item.urdu_name ?? undefined,
          category: (item.menu_categories?.slug ?? 'all') as CuisineCategory,
          price: Number(item.discount_price ?? item.price),
          description: item.description,
          image: item.image_url || MENU_ITEMS[0]?.image || '',
          spiceLevel: item.spice_level,
          isHalal: item.is_halal,
          isChefSpecial: item.is_featured,
          isVegetarian: item.is_vegetarian,
          isGlutenFree: item.is_gluten_free,
          portionSize: item.portion_size,
          prepTimeMinutes: item.preparation_time_minutes,
          tags: item.tags,
        }));
        setItemsList(mapped);
      }
    };
    void loadMenu();
  }, [propMenuItems]);

  const [selectedCategory, setSelectedCategory] = useState<CuisineCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dietaryFilter, setDietaryFilter] = useState<'all' | 'chef' | 'spicy' | 'vegetarian'>('all');

  // Customize modal state
  const [activeModalItem, setActiveModalItem] = useState<MenuItem | null>(null);
  const [selectedSpice, setSelectedSpice] = useState<string>('Karachi Medium');
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [itemQuantity, setItemQuantity] = useState<number>(1);
  const [addedToast, setAddedToast] = useState<string | null>(null);

  const categories: { id: CuisineCategory; label: string; icon: string }[] = dynamicCategories.length > 0
    ? [{ id: 'all', label: 'All Specialties', icon: '🍽️' }, ...dynamicCategories.map((category) => ({ id: category.slug as CuisineCategory, label: category.name, icon: category.icon }))]
    : [
      { id: 'all', label: 'All Specialties', icon: '🍽️' },
      { id: 'karahi-handi', label: 'Karahi & Handi', icon: '🍲' },
      { id: 'charcoal-bbq', label: 'Charcoal BBQ', icon: '🍢' },
      { id: 'biryani-rice', label: 'Biryani & Rice', icon: '🍚' },
      { id: 'street-chaat', label: 'Street & Chaat', icon: '🥙' },
      { id: 'fusion-continental', label: 'Fusion & Pizza', icon: '🍕' },
      { id: 'desserts-mithai', label: 'Desserts & Mithai', icon: '🍰' },
      { id: 'drinks-chai', label: 'Karak Chai & Drinks', icon: '☕' },
    ];

  const extraAddonsList = [
    { name: 'Piping Hot Garlic Naan', price: 120 },
    { name: 'Traditional Roghani Naan', price: 140 },
    { name: 'Fresh Mint & Zeera Raita', price: 150 },
    { name: 'Fresh Salad & Green Chillies Basket', price: 150 },
    { name: 'Extra Desi Ghee Drizzle', price: 200 }
  ];

  const filteredItems = useMemo(() => {
    return itemsList.filter((item) => {
      // Category match
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }
      // Search match
      if (
        searchQuery.trim() !== '' &&
        !item.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !item.description.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !(item.urduName && item.urduName.includes(searchQuery))
      ) {
        return false;
      }
      // Dietary filter
      if (dietaryFilter === 'chef' && !item.isChefSpecial) return false;
      if (dietaryFilter === 'spicy' && item.spiceLevel < 2) return false;
      if (dietaryFilter === 'vegetarian' && !item.isVegetarian) return false;

      return true;
    });
  }, [itemsList, selectedCategory, searchQuery, dietaryFilter]);

  const handleOpenCustomizeModal = (item: MenuItem) => {
    setActiveModalItem(item);
    setSelectedSpice(item.spiceLevel === 3 ? 'Karachi Fire (Spicy)' : item.spiceLevel === 1 ? 'Mild Spice' : 'Karachi Medium');
    setSelectedOptions([]);
    setSpecialInstructions('');
    setItemQuantity(1);
  };

  const toggleOption = (optName: string) => {
    if (selectedOptions.includes(optName)) {
      setSelectedOptions(selectedOptions.filter(o => o !== optName));
    } else {
      setSelectedOptions([...selectedOptions, optName]);
    }
  };

  const handleConfirmAddToCart = () => {
    if (!activeModalItem) return;

    let optionsPrice = 0;
    selectedOptions.forEach(optName => {
      const match = extraAddonsList.find(e => e.name === optName);
      if (match) optionsPrice += match.price;
    });

    const singleUnitPrice = activeModalItem.price + optionsPrice;
    const itemTotal = singleUnitPrice * itemQuantity;

    const cartItem: CartItem = {
      menuItem: activeModalItem,
      quantity: itemQuantity,
      selectedSpice,
      options: selectedOptions,
      specialInstructions: specialInstructions.trim(),
      totalPrice: itemTotal
    };

    onAddToCart(cartItem);

    setAddedToast(`Added ${itemQuantity}x ${activeModalItem.name} to takeaway cart!`);
    setTimeout(() => setAddedToast(null), 3500);

    setActiveModalItem(null);
  };

  return (
    <section id="menu" className="py-16 bg-zinc-950 text-white scroll-mt-20 border-t border-zinc-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center space-y-3 max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold">
            <UtensilsCrossed className="w-3.5 h-3.5" />
            <span>CATEGORIZED MOBILE MENU</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold font-serif text-white">
            Karachi Heritage & Contemporary Menu
          </h2>
          <p className="text-zinc-400 text-sm sm:text-base">
            Prepared fresh to order using premium halal meats, pure Desi Ghee, and charcoal smoking techniques. Prices in PKR (Rs.).
          </p>
        </div>

        {/* Added Toast Alert */}
        {addedToast && (
          <div className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-emerald-400 animate-in fade-in slide-in-from-bottom duration-300">
            <Check className="w-5 h-5 bg-white text-emerald-600 rounded-full p-0.5" />
            <span className="font-semibold text-sm">{addedToast}</span>
          </div>
        )}

        {/* Search & Dietary Controls */}
        <div className="bg-zinc-900/90 p-4 rounded-2xl border border-amber-900/30 mb-8 shadow-lg space-y-4">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            
            {/* Search Input */}
            <div className="relative w-full md:w-96">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="Search Karahi, Biryani, Behari Kabab..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none transition"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-3 text-zinc-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Quick Filter Buttons */}
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <span className="text-xs text-zinc-400 font-medium mr-1">Filter:</span>
              <button
                onClick={() => setDietaryFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  dietaryFilter === 'all'
                    ? 'bg-amber-500 text-zinc-950 font-bold'
                    : 'bg-zinc-950 text-zinc-300 hover:bg-zinc-800'
                }`}
              >
                All Dishes
              </button>
              <button
                onClick={() => setDietaryFilter('chef')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1 ${
                  dietaryFilter === 'chef'
                    ? 'bg-amber-500 text-zinc-950 font-bold'
                    : 'bg-zinc-950 text-amber-400 border border-amber-500/30'
                }`}
              >
                <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" /> Chef's Special
              </button>
              <button
                onClick={() => setDietaryFilter('spicy')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  dietaryFilter === 'spicy'
                    ? 'bg-amber-500 text-zinc-950 font-bold'
                    : 'bg-zinc-950 text-red-400 border border-red-500/30'
                }`}
              >
                🌶️ Extra Spicy
              </button>
              <button
                onClick={() => setDietaryFilter('vegetarian')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  dietaryFilter === 'vegetarian'
                    ? 'bg-amber-500 text-zinc-950 font-bold'
                    : 'bg-zinc-950 text-emerald-400 border border-emerald-500/30'
                }`}
              >
                🥬 Vegetarian
              </button>
            </div>

          </div>

          {/* Mobile-Friendly Category Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-t border-zinc-800/80 pt-3">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-200 shrink-0 ${
                    isActive
                      ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-lg shadow-amber-950 border border-amber-400/40'
                      : 'bg-zinc-950 text-zinc-300 hover:text-white hover:bg-zinc-800 border border-zinc-800'
                  }`}
                >
                  <span className="text-base">{cat.icon}</span>
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* AI Food Recommendation Prompt Callout */}
        <div className="mb-8 p-4 rounded-2xl bg-gradient-to-r from-amber-950/40 via-zinc-900 to-amber-950/40 border border-amber-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/20 rounded-xl text-amber-400 border border-amber-500/30">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">Not sure what to order for your family tonight?</p>
              <p className="text-xs text-zinc-300">Let Zaiqa AI analyze your group size & spice preference to curate the perfect meal spread.</p>
            </div>
          </div>
          <button
            onClick={onOpenAIModal}
            className="w-full sm:w-auto bg-amber-500 hover:bg-amber-400 text-zinc-950 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap"
          >
            Ask AI Assistant
          </button>
        </div>

        {/* Menu Items Grid */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-16 bg-zinc-900/40 rounded-3xl border border-zinc-800 space-y-4">
            <UtensilsCrossed className="w-12 h-12 text-zinc-600 mx-auto" />
            <h3 className="text-xl font-bold text-zinc-300">No dishes match your filter</h3>
            <p className="text-zinc-500 text-sm">Try clearing your search keyword or switching cuisine category tabs.</p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
                setDietaryFilter('all');
              }}
              className="bg-amber-600 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-amber-500 transition"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="bg-zinc-900/90 rounded-2xl border border-amber-900/30 hover:border-amber-500/50 overflow-hidden shadow-xl hover:shadow-2xl hover:shadow-amber-950/30 transition duration-300 flex flex-col justify-between group"
              >
                {/* Image Container */}
                <div className="relative h-48 sm:h-52 overflow-hidden bg-zinc-950">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent opacity-80" />
                  
                  {/* Badges Overlay */}
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    {item.isChefSpecial && (
                      <span className="bg-amber-500 text-zinc-950 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full shadow-md flex items-center gap-1">
                        <Flame className="w-3 h-3 fill-zinc-950" /> Chef's Special
                      </span>
                    )}
                    {item.isVegetarian && (
                      <span className="bg-emerald-600 text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded-full shadow-md">
                        🥬 Veg
                      </span>
                    )}
                  </div>

                  {/* Spice Level indicator */}
                  <div className="absolute top-3 right-3 bg-zinc-950/80 backdrop-blur-md px-2.5 py-1 rounded-full text-[11px] text-amber-300 border border-amber-800/40 font-semibold flex items-center gap-1">
                    {item.spiceLevel === 0 ? 'Mild' : '🌶️'.repeat(item.spiceLevel)}
                  </div>

                  {/* Price Tag Overlay bottom right */}
                  <div className="absolute bottom-3 right-3 bg-zinc-950/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-amber-500/40">
                    <span className="text-amber-400 font-bold text-sm">Rs. {item.price.toLocaleString()}</span>
                  </div>
                </div>

                {/* Content Details */}
                <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-lg font-bold text-white font-serif leading-snug group-hover:text-amber-400 transition">
                        {item.name}
                      </h3>
                      {item.urduName && (
                        <span className="text-amber-400/90 font-serif text-sm font-medium whitespace-nowrap">
                          {item.urduName}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  {/* Portion & Prep specs */}
                  <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-400">
                    <span className="flex items-center gap-1">
                      <Info className="w-3.5 h-3.5 text-amber-500" /> {item.portionSize}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-amber-500" /> {item.prepTimeMinutes} mins prep
                    </span>
                  </div>

                  {/* Add / Customize Button */}
                  <button
                    onClick={() => handleOpenCustomizeModal(item)}
                    className="w-full mt-3 flex items-center justify-center gap-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold py-2.5 rounded-xl text-xs transition shadow-md shadow-amber-950 active:scale-95"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Customize & Order</span>
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}

      </div>

      {/* Item Customization Modal */}
      {activeModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-zinc-900 border border-amber-500/40 rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 text-white shadow-2xl relative">
            
            {/* Close Modal Button */}
            <button
              onClick={() => setActiveModalItem(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header info */}
            <div className="flex gap-4 items-center border-b border-zinc-800 pb-4">
              <img
                src={activeModalItem.image}
                alt={activeModalItem.name}
                className="w-20 h-20 rounded-2xl object-cover border border-amber-500/30"
                referrerPolicy="no-referrer"
              />
              <div>
                <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider">CUSTOMIZE YOUR ORDER</span>
                <h3 className="text-xl font-bold font-serif text-white">{activeModalItem.name}</h3>
                <p className="text-amber-400 font-bold text-base">Rs. {activeModalItem.price.toLocaleString()}</p>
              </div>
            </div>

            {/* Spice Preference */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Select Spice Level:</label>
              <div className="grid grid-cols-3 gap-2">
                {['Mild Spice', 'Karachi Medium', 'Karachi Fire (Spicy)'].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSelectedSpice(lvl)}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border transition ${
                      selectedSpice === lvl
                        ? 'bg-amber-600 text-white border-amber-400'
                        : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            {/* Extra Addons */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Pair with Fresh Breads & Side Sauces:</label>
              <div className="space-y-2">
                {extraAddonsList.map((addon) => {
                  const isChecked = selectedOptions.includes(addon.name);
                  return (
                    <div
                      key={addon.name}
                      onClick={() => toggleOption(addon.name)}
                      className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition ${
                        isChecked
                          ? 'bg-amber-950/40 border-amber-500/60 text-white'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-xs font-medium">
                        <div className={`w-4 h-4 rounded flex items-center justify-center border ${isChecked ? 'bg-amber-500 border-amber-400 text-zinc-950' : 'border-zinc-700'}`}>
                          {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                        <span>{addon.name}</span>
                      </div>
                      <span className="text-xs text-amber-400 font-semibold">+Rs. {addon.price}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Special Instructions */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Special Chef Request:</label>
              <input
                type="text"
                placeholder="e.g. Extra ginger, low oil, extra crisp naan..."
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* Quantity Selector & Confirm CTA */}
            <div className="pt-3 border-t border-zinc-800 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 bg-zinc-950 p-1.5 rounded-xl border border-zinc-800">
                <button
                  type="button"
                  onClick={() => setItemQuantity(Math.max(1, itemQuantity - 1))}
                  className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center font-bold text-lg text-white"
                >
                  -
                </button>
                <span className="font-bold text-sm px-2 text-amber-400">{itemQuantity}</span>
                <button
                  type="button"
                  onClick={() => setItemQuantity(itemQuantity + 1)}
                  className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center font-bold text-lg text-white"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleConfirmAddToCart}
                className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-zinc-950 font-bold py-3 rounded-xl text-sm transition shadow-lg"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Takeaway Cart</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </section>
  );
};
