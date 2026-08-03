import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { Edit3, ImagePlus, Loader2, Plus, Search, Trash2, UtensilsCrossed, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { supabase } from '../lib/supabase';
import type { MenuCategoryRecord, MenuItemRecord } from '../types/menu';

type CategoryDraft = Pick<MenuCategoryRecord, 'name' | 'slug' | 'icon' | 'description' | 'is_active' | 'sort_order'>;
type ItemDraft = Pick<MenuItemRecord, 'category_id' | 'name' | 'urdu_name' | 'description' | 'price' | 'discount_price' | 'image_url' | 'spice_level' | 'is_halal' | 'is_featured' | 'is_vegetarian' | 'is_gluten_free' | 'is_available' | 'portion_size' | 'preparation_time_minutes' | 'tags' | 'sort_order'>;

const emptyCategory: CategoryDraft = { name: '', slug: '', icon: '🍽️', description: '', is_active: true, sort_order: 0 };
const emptyItem: ItemDraft = { category_id: '', name: '', urdu_name: '', description: '', price: 0, discount_price: null, image_url: '', spice_level: 0, is_halal: true, is_featured: false, is_vegetarian: false, is_gluten_free: false, is_available: true, portion_size: '', preparation_time_minutes: 20, tags: [], sort_order: 0 };
const slugify = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export default function MenuManagement() {
  const [categories, setCategories] = useState<MenuCategoryRecord[]>([]);
  const [items, setItems] = useState<MenuItemRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [categoryDraft, setCategoryDraft] = useState<CategoryDraft>(emptyCategory);
  const [itemDraft, setItemDraft] = useState<ItemDraft>(emptyItem);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [showItemForm, setShowItemForm] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    const [categoryResult, itemResult] = await Promise.all([
      supabase.from('menu_categories').select('*').order('sort_order').order('name'),
      supabase.from('menu_items').select('*, menu_categories(name,slug,icon)').order('sort_order').order('name'),
    ]);
    if (categoryResult.error) toast.error(categoryResult.error.message);
    if (itemResult.error) toast.error(itemResult.error.message);
    setCategories((categoryResult.data ?? []) as MenuCategoryRecord[]);
    setItems((itemResult.data ?? []) as MenuItemRecord[]);
    setLoading(false);
  }, []);

  useEffect(() => { document.title = 'Menu Management | RestaurantPro'; void loadData(); }, [loadData]);
  useEffect(() => { if (!itemDraft.category_id && categories[0]) setItemDraft((old) => ({ ...old, category_id: categories[0].id })); }, [categories, itemDraft.category_id]);

  const filteredItems = useMemo(() => items.filter((item) => {
    const matchesQuery = `${item.name} ${item.description} ${item.urdu_name ?? ''}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (categoryFilter === 'all' || item.category_id === categoryFilter);
  }), [items, query, categoryFilter]);

  async function saveCategory(event: FormEvent) {
    event.preventDefault();
    const payload = { ...categoryDraft, name: categoryDraft.name.trim(), slug: slugify(categoryDraft.slug || categoryDraft.name) };
    if (!payload.name || !payload.slug) return toast.error('Category name is required.');
    setSaving(true);
    const result = editingCategoryId
      ? await supabase.from('menu_categories').update(payload).eq('id', editingCategoryId)
      : await supabase.from('menu_categories').insert(payload);
    setSaving(false);
    if (result.error) return toast.error(result.error.message);
    toast.success(editingCategoryId ? 'Category updated.' : 'Category created.');
    setCategoryDraft(emptyCategory); setEditingCategoryId(null); setShowCategoryForm(false); await loadData();
  }

  async function deleteCategory(category: MenuCategoryRecord) {
    if (!window.confirm(`Delete category “${category.name}”? It must have no menu items.`)) return;
    const { error } = await supabase.from('menu_categories').delete().eq('id', category.id);
    if (error) return toast.error(error.message);
    toast.success('Category deleted.'); await loadData();
  }

  async function saveItem(event: FormEvent) {
    event.preventDefault();
    if (!itemDraft.category_id || !itemDraft.name.trim() || itemDraft.price < 0) return toast.error('Category, item name and valid price are required.');
    if (itemDraft.discount_price !== null && itemDraft.discount_price >= itemDraft.price) return toast.error('Discount price must be lower than regular price.');
    setSaving(true);
    const payload = { ...itemDraft, name: itemDraft.name.trim(), urdu_name: itemDraft.urdu_name?.trim() || null, description: itemDraft.description.trim(), image_url: itemDraft.image_url?.trim() || null };
    const result = editingItemId ? await supabase.from('menu_items').update(payload).eq('id', editingItemId) : await supabase.from('menu_items').insert(payload);
    setSaving(false);
    if (result.error) return toast.error(result.error.message);
    toast.success(editingItemId ? 'Menu item updated.' : 'Menu item created.');
    setItemDraft({ ...emptyItem, category_id: categories[0]?.id ?? '' }); setEditingItemId(null); setShowItemForm(false); await loadData();
  }

  async function deleteItem(item: MenuItemRecord) {
    if (!window.confirm(`Delete “${item.name}”?`)) return;
    const { error } = await supabase.from('menu_items').delete().eq('id', item.id);
    if (error) return toast.error(error.message);
    toast.success('Menu item deleted.'); await loadData();
  }

  async function uploadImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]; if (!file) return;
    if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) return toast.error('Use JPG, PNG or WebP up to 5 MB.');
    setUploading(true);
    const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const path = `${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage.from('menu-images').upload(path, file, { cacheControl: '3600', upsert: false });
    if (error) { setUploading(false); return toast.error(error.message); }
    const { data } = supabase.storage.from('menu-images').getPublicUrl(path);
    setItemDraft((old) => ({ ...old, image_url: data.publicUrl })); setUploading(false); toast.success('Image uploaded.');
  }

  const startEditCategory = (category: MenuCategoryRecord) => { setCategoryDraft(category); setEditingCategoryId(category.id); setShowCategoryForm(true); };
  const startEditItem = (item: MenuItemRecord) => {
    const { id: _id, created_at: _createdAt, updated_at: _updatedAt, menu_categories: _category, ...draft } = item;
    setItemDraft(draft);
    setEditingItemId(item.id);
    setShowItemForm(true);
  };
  const inputClass = 'w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-white outline-none focus:border-amber-500';

  return <div className="space-y-8">
    <section className="flex flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-6 md:flex-row md:items-center md:justify-between"><div><p className="text-sm font-bold uppercase tracking-wider text-amber-400">Module 3</p><h1 className="mt-1 text-3xl font-bold">Menu Management</h1><p className="mt-2 text-zinc-400">Manage categories, dishes, pricing, images and availability.</p></div><div className="flex gap-2"><button onClick={() => { setCategoryDraft(emptyCategory); setEditingCategoryId(null); setShowCategoryForm(true); }} className="flex items-center gap-2 rounded-xl border border-zinc-700 px-4 py-2"><Plus className="w-4"/>Category</button><button onClick={() => { setItemDraft({ ...emptyItem, category_id: categories[0]?.id ?? '' }); setEditingItemId(null); setShowItemForm(true); }} className="flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 font-bold text-zinc-950"><Plus className="w-4"/>Menu Item</button></div></section>

    {showCategoryForm && <form onSubmit={saveCategory} className="grid gap-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-6 md:grid-cols-2"><div className="md:col-span-2 flex justify-between"><h2 className="text-xl font-bold">{editingCategoryId ? 'Edit Category' : 'New Category'}</h2><button type="button" onClick={() => setShowCategoryForm(false)}><X/></button></div><label>Name<input className={inputClass} value={categoryDraft.name} onChange={(e)=>setCategoryDraft({...categoryDraft,name:e.target.value,slug:editingCategoryId?categoryDraft.slug:slugify(e.target.value)})}/></label><label>Slug<input className={inputClass} value={categoryDraft.slug} onChange={(e)=>setCategoryDraft({...categoryDraft,slug:e.target.value})}/></label><label>Icon<input className={inputClass} value={categoryDraft.icon} onChange={(e)=>setCategoryDraft({...categoryDraft,icon:e.target.value})}/></label><label>Sort order<input type="number" min="0" className={inputClass} value={categoryDraft.sort_order} onChange={(e)=>setCategoryDraft({...categoryDraft,sort_order:Number(e.target.value)})}/></label><label className="md:col-span-2">Description<textarea className={inputClass} value={categoryDraft.description} onChange={(e)=>setCategoryDraft({...categoryDraft,description:e.target.value})}/></label><label className="flex gap-2"><input type="checkbox" checked={categoryDraft.is_active} onChange={(e)=>setCategoryDraft({...categoryDraft,is_active:e.target.checked})}/>Active</label><button disabled={saving} className="rounded-xl bg-amber-500 px-4 py-2 font-bold text-zinc-950">{saving?'Saving…':'Save Category'}</button></form>}

    {showItemForm && <form onSubmit={saveItem} className="grid gap-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-6 md:grid-cols-2"><div className="md:col-span-2 flex justify-between"><h2 className="text-xl font-bold">{editingItemId ? 'Edit Menu Item' : 'New Menu Item'}</h2><button type="button" onClick={() => setShowItemForm(false)}><X/></button></div><label>Category<select className={inputClass} value={itemDraft.category_id} onChange={(e)=>setItemDraft({...itemDraft,category_id:e.target.value})}>{categories.map(c=><option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}</select></label><label>Name<input className={inputClass} value={itemDraft.name} onChange={(e)=>setItemDraft({...itemDraft,name:e.target.value})}/></label><label>Urdu name<input className={inputClass} value={itemDraft.urdu_name ?? ''} onChange={(e)=>setItemDraft({...itemDraft,urdu_name:e.target.value})}/></label><label>Portion size<input className={inputClass} value={itemDraft.portion_size} onChange={(e)=>setItemDraft({...itemDraft,portion_size:e.target.value})}/></label><label>Price<input type="number" min="0" step="0.01" className={inputClass} value={itemDraft.price} onChange={(e)=>setItemDraft({...itemDraft,price:Number(e.target.value)})}/></label><label>Discount price<input type="number" min="0" step="0.01" className={inputClass} value={itemDraft.discount_price ?? ''} onChange={(e)=>setItemDraft({...itemDraft,discount_price:e.target.value===''?null:Number(e.target.value)})}/></label><label>Spice level<select className={inputClass} value={itemDraft.spice_level} onChange={(e)=>setItemDraft({...itemDraft,spice_level:Number(e.target.value) as 0|1|2|3})}><option value="0">Mild</option><option value="1">Medium</option><option value="2">Spicy</option><option value="3">Karachi Fire</option></select></label><label>Prep minutes<input type="number" min="0" className={inputClass} value={itemDraft.preparation_time_minutes} onChange={(e)=>setItemDraft({...itemDraft,preparation_time_minutes:Number(e.target.value)})}/></label><label>Sort order<input type="number" min="0" className={inputClass} value={itemDraft.sort_order} onChange={(e)=>setItemDraft({...itemDraft,sort_order:Number(e.target.value)})}/></label><label>Tags (comma separated)<input className={inputClass} value={itemDraft.tags.join(', ')} onChange={(e)=>setItemDraft({...itemDraft,tags:e.target.value.split(',').map(v=>v.trim()).filter(Boolean)})}/></label><label className="md:col-span-2">Description<textarea className={inputClass} rows={3} value={itemDraft.description} onChange={(e)=>setItemDraft({...itemDraft,description:e.target.value})}/></label><div className="md:col-span-2 flex flex-wrap items-center gap-3"><label className="cursor-pointer rounded-xl border border-zinc-700 px-4 py-2"><input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={uploadImage}/><span className="flex items-center gap-2"><ImagePlus className="w-4"/>{uploading?'Uploading…':'Upload image'}</span></label>{itemDraft.image_url && <img src={itemDraft.image_url} className="h-20 w-28 rounded-lg object-cover"/>}</div><div className="md:col-span-2 flex flex-wrap gap-4">{[['is_available','Available'],['is_featured','Featured'],['is_halal','Halal'],['is_vegetarian','Vegetarian'],['is_gluten_free','Gluten free']].map(([key,label])=><label key={key} className="flex gap-2"><input type="checkbox" checked={Boolean(itemDraft[key as keyof ItemDraft])} onChange={(e)=>setItemDraft({...itemDraft,[key]:e.target.checked})}/>{label}</label>)}</div><button disabled={saving||uploading} className="md:col-span-2 rounded-xl bg-amber-500 px-4 py-3 font-bold text-zinc-950">{saving?'Saving…':'Save Menu Item'}</button></form>}

    <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6"><div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-bold">Categories</h2><span className="text-sm text-zinc-400">{categories.length} total</span></div><div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{categories.map(c=><article key={c.id} className="rounded-xl border border-zinc-800 bg-zinc-950 p-4"><div className="flex justify-between"><div><h3 className="font-bold">{c.icon} {c.name}</h3><p className="text-xs text-zinc-500">/{c.slug} · order {c.sort_order}</p></div><div className="flex gap-2"><button onClick={()=>startEditCategory(c)}><Edit3 className="w-4"/></button><button onClick={()=>void deleteCategory(c)} className="text-red-400"><Trash2 className="w-4"/></button></div></div></article>)}</div></section>

    <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6"><div className="mb-4 flex flex-col gap-3 md:flex-row"><div className="relative flex-1"><Search className="absolute left-3 top-3 w-4 text-zinc-500"/><input className={`${inputClass} pl-9`} placeholder="Search menu items" value={query} onChange={(e)=>setQuery(e.target.value)}/></div><select className={inputClass} value={categoryFilter} onChange={(e)=>setCategoryFilter(e.target.value)}><option value="all">All categories</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>{loading?<div className="grid place-items-center p-12"><Loader2 className="animate-spin text-amber-400"/></div>:<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{filteredItems.map(item=><article key={item.id} className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950">{item.image_url?<img src={item.image_url} className="h-40 w-full object-cover"/>:<div className="grid h-40 place-items-center bg-zinc-900"><UtensilsCrossed className="text-zinc-700"/></div>}<div className="p-4"><div className="flex justify-between gap-4"><div><p className="text-xs text-amber-400">{item.menu_categories?.name}</p><h3 className="font-bold">{item.name}</h3></div><div className="flex gap-2"><button onClick={()=>startEditItem(item)}><Edit3 className="w-4"/></button><button onClick={()=>void deleteItem(item)} className="text-red-400"><Trash2 className="w-4"/></button></div></div><p className="mt-2 line-clamp-2 text-sm text-zinc-400">{item.description}</p><div className="mt-4 flex justify-between text-sm"><strong className="text-amber-400">Rs. {Number(item.discount_price ?? item.price).toLocaleString()}</strong><span className={item.is_available?'text-green-400':'text-red-400'}>{item.is_available?'Available':'Unavailable'}</span></div></div></article>)}</div>}</section>
  </div>;
}
