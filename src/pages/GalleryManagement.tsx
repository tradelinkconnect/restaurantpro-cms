import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Edit3, ImagePlus, Loader2, Plus, Search, Star, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { supabase } from '../lib/supabase';
import type { GalleryCategoryRecord, GalleryImageRecord } from '../types/gallery';

type CategoryDraft = Pick<GalleryCategoryRecord, 'name' | 'slug' | 'description' | 'is_active' | 'sort_order'>;
type ImageDraft = Pick<GalleryImageRecord, 'category_id' | 'title' | 'caption' | 'alt_text' | 'image_url' | 'storage_path' | 'is_featured' | 'is_active' | 'sort_order'>;

const emptyCategory: CategoryDraft = { name: '', slug: '', description: '', is_active: true, sort_order: 0 };
const emptyImage: ImageDraft = { category_id: '', title: '', caption: '', alt_text: '', image_url: '', storage_path: null, is_featured: false, is_active: true, sort_order: 0 };
const slugify = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export default function GalleryManagement() {
  const [categories, setCategories] = useState<GalleryCategoryRecord[]>([]);
  const [images, setImages] = useState<GalleryImageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [showImageForm, setShowImageForm] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editingImageId, setEditingImageId] = useState<string | null>(null);
  const [categoryDraft, setCategoryDraft] = useState<CategoryDraft>(emptyCategory);
  const [imageDraft, setImageDraft] = useState<ImageDraft>(emptyImage);

  async function loadData() {
    setLoading(true);
    const [categoryResult, imageResult] = await Promise.all([
      supabase.from('gallery_categories').select('*').order('sort_order').order('name'),
      supabase.from('gallery_images').select('*, gallery_categories(id,name,slug)').order('sort_order').order('created_at', { ascending: false }),
    ]);
    if (categoryResult.error) toast.error(categoryResult.error.message);
    if (imageResult.error) toast.error(imageResult.error.message);
    setCategories((categoryResult.data ?? []) as GalleryCategoryRecord[]);
    setImages((imageResult.data ?? []) as GalleryImageRecord[]);
    setLoading(false);
  }

  useEffect(() => { void loadData(); }, []);

  const filteredImages = useMemo(() => images.filter((image) => {
    const matchesCategory = categoryFilter === 'all' || image.category_id === categoryFilter;
    const term = query.trim().toLowerCase();
    const matchesQuery = !term || image.title.toLowerCase().includes(term) || image.caption.toLowerCase().includes(term) || image.alt_text.toLowerCase().includes(term);
    return matchesCategory && matchesQuery;
  }), [images, categoryFilter, query]);

  async function saveCategory(event: FormEvent) {
    event.preventDefault();
    if (!categoryDraft.name.trim()) return toast.error('Category name is required.');
    const payload = { ...categoryDraft, name: categoryDraft.name.trim(), slug: slugify(categoryDraft.slug || categoryDraft.name) };
    setSaving(true);
    const result = editingCategoryId
      ? await supabase.from('gallery_categories').update(payload).eq('id', editingCategoryId)
      : await supabase.from('gallery_categories').insert(payload);
    setSaving(false);
    if (result.error) return toast.error(result.error.message);
    toast.success(editingCategoryId ? 'Category updated.' : 'Category created.');
    setShowCategoryForm(false); setEditingCategoryId(null); setCategoryDraft(emptyCategory); await loadData();
  }

  async function saveImage(event: FormEvent) {
    event.preventDefault();
    if (!imageDraft.category_id) return toast.error('Select a category.');
    if (!imageDraft.title.trim()) return toast.error('Image title is required.');
    if (!imageDraft.image_url) return toast.error('Upload an image.');
    const payload = { ...imageDraft, title: imageDraft.title.trim(), alt_text: imageDraft.alt_text.trim() || imageDraft.title.trim() };
    setSaving(true);
    const result = editingImageId
      ? await supabase.from('gallery_images').update(payload).eq('id', editingImageId)
      : await supabase.from('gallery_images').insert(payload);
    setSaving(false);
    if (result.error) return toast.error(result.error.message);
    toast.success(editingImageId ? 'Gallery image updated.' : 'Gallery image added.');
    setShowImageForm(false); setEditingImageId(null); setImageDraft(emptyImage); await loadData();
  }

  async function uploadImage(file?: File) {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return toast.error('Use JPG, PNG or WebP.');
    if (file.size > 8 * 1024 * 1024) return toast.error('Image must be 8 MB or smaller.');
    setUploading(true);
    const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage.from('gallery-images').upload(path, file, { cacheControl: '3600', upsert: false });
    if (error) { setUploading(false); return toast.error(error.message); }
    const { data } = supabase.storage.from('gallery-images').getPublicUrl(path);
    setImageDraft((old) => ({ ...old, image_url: data.publicUrl, storage_path: path }));
    setUploading(false); toast.success('Image uploaded.');
  }

  async function deleteCategory(category: GalleryCategoryRecord) {
    if (!confirm(`Delete category "${category.name}"? It must contain no images.`)) return;
    const { error } = await supabase.from('gallery_categories').delete().eq('id', category.id);
    if (error) return toast.error(error.message);
    toast.success('Category deleted.'); await loadData();
  }

  async function deleteImage(image: GalleryImageRecord) {
    if (!confirm(`Delete "${image.title}"?`)) return;
    const { error } = await supabase.from('gallery_images').delete().eq('id', image.id);
    if (error) return toast.error(error.message);
    if (image.storage_path) await supabase.storage.from('gallery-images').remove([image.storage_path]);
    toast.success('Image deleted.'); await loadData();
  }

  function editCategory(category: GalleryCategoryRecord) {
    setCategoryDraft(category); setEditingCategoryId(category.id); setShowCategoryForm(true);
  }
  function editImage(image: GalleryImageRecord) {
    const { id: _id, created_at: _c, updated_at: _u, gallery_categories: _g, ...draft } = image;
    setImageDraft(draft); setEditingImageId(image.id); setShowImageForm(true);
  }

  const inputClass = 'w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-white outline-none focus:border-amber-500';

  return <div className="space-y-8">
    <section className="flex flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-6 md:flex-row md:items-center md:justify-between">
      <div><p className="text-sm font-bold uppercase tracking-wider text-amber-400">Module 4</p><h1 className="mt-1 text-3xl font-bold">Gallery Management</h1><p className="mt-2 text-zinc-400">Organize categories, upload images and control the public gallery.</p></div>
      <div className="flex gap-2"><button onClick={() => { setCategoryDraft(emptyCategory); setEditingCategoryId(null); setShowCategoryForm(true); }} className="flex items-center gap-2 rounded-xl border border-zinc-700 px-4 py-2"><Plus className="w-4"/>Category</button><button onClick={() => { setImageDraft({ ...emptyImage, category_id: categories[0]?.id ?? '' }); setEditingImageId(null); setShowImageForm(true); }} className="flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 font-bold text-zinc-950"><ImagePlus className="w-4"/>Add Image</button></div>
    </section>

    {showCategoryForm && <form onSubmit={saveCategory} className="grid gap-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-6 md:grid-cols-2"><div className="md:col-span-2 flex justify-between"><h2 className="text-xl font-bold">{editingCategoryId ? 'Edit Category' : 'New Category'}</h2><button type="button" onClick={() => setShowCategoryForm(false)}><X/></button></div><label>Name<input className={inputClass} value={categoryDraft.name} onChange={(e)=>setCategoryDraft({...categoryDraft,name:e.target.value,slug:editingCategoryId?categoryDraft.slug:slugify(e.target.value)})}/></label><label>Slug<input className={inputClass} value={categoryDraft.slug} onChange={(e)=>setCategoryDraft({...categoryDraft,slug:e.target.value})}/></label><label className="md:col-span-2">Description<textarea className={inputClass} value={categoryDraft.description} onChange={(e)=>setCategoryDraft({...categoryDraft,description:e.target.value})}/></label><label>Sort order<input type="number" min="0" className={inputClass} value={categoryDraft.sort_order} onChange={(e)=>setCategoryDraft({...categoryDraft,sort_order:Number(e.target.value)})}/></label><label className="flex items-center gap-2"><input type="checkbox" checked={categoryDraft.is_active} onChange={(e)=>setCategoryDraft({...categoryDraft,is_active:e.target.checked})}/>Active</label><button disabled={saving} className="md:col-span-2 rounded-xl bg-amber-500 px-4 py-3 font-bold text-zinc-950">{saving?'Saving…':'Save Category'}</button></form>}

    {showImageForm && <form onSubmit={saveImage} className="grid gap-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-6 md:grid-cols-2"><div className="md:col-span-2 flex justify-between"><h2 className="text-xl font-bold">{editingImageId ? 'Edit Image' : 'New Gallery Image'}</h2><button type="button" onClick={() => setShowImageForm(false)}><X/></button></div><label>Category<select className={inputClass} value={imageDraft.category_id} onChange={(e)=>setImageDraft({...imageDraft,category_id:e.target.value})}>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Title<input className={inputClass} value={imageDraft.title} onChange={(e)=>setImageDraft({...imageDraft,title:e.target.value})}/></label><label className="md:col-span-2">Caption<textarea className={inputClass} value={imageDraft.caption} onChange={(e)=>setImageDraft({...imageDraft,caption:e.target.value})}/></label><label>Alt text<input className={inputClass} value={imageDraft.alt_text} onChange={(e)=>setImageDraft({...imageDraft,alt_text:e.target.value})}/></label><label>Sort order<input type="number" min="0" className={inputClass} value={imageDraft.sort_order} onChange={(e)=>setImageDraft({...imageDraft,sort_order:Number(e.target.value)})}/></label><div className="md:col-span-2 flex flex-wrap items-center gap-4"><label className="cursor-pointer rounded-xl border border-zinc-700 px-4 py-2"><input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e)=>void uploadImage(e.target.files?.[0])}/><span className="flex items-center gap-2"><ImagePlus className="w-4"/>{uploading?'Uploading…':'Upload image'}</span></label>{imageDraft.image_url && <img src={imageDraft.image_url} alt="Preview" className="h-28 w-44 rounded-xl object-cover"/>}</div><div className="md:col-span-2 flex gap-5"><label className="flex gap-2"><input type="checkbox" checked={imageDraft.is_active} onChange={(e)=>setImageDraft({...imageDraft,is_active:e.target.checked})}/>Active</label><label className="flex gap-2"><input type="checkbox" checked={imageDraft.is_featured} onChange={(e)=>setImageDraft({...imageDraft,is_featured:e.target.checked})}/>Featured</label></div><button disabled={saving||uploading} className="md:col-span-2 rounded-xl bg-amber-500 px-4 py-3 font-bold text-zinc-950">{saving?'Saving…':'Save Image'}</button></form>}

    <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6"><div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-bold">Categories</h2><span className="text-sm text-zinc-400">{categories.length} total</span></div><div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">{categories.map(c=><article key={c.id} className="rounded-xl border border-zinc-800 bg-zinc-950 p-4"><div className="flex justify-between"><div><h3 className="font-bold">{c.name}</h3><p className="text-xs text-zinc-500">/{c.slug} · order {c.sort_order}</p></div><div className="flex gap-2"><button onClick={()=>editCategory(c)}><Edit3 className="w-4"/></button><button onClick={()=>void deleteCategory(c)} className="text-red-400"><Trash2 className="w-4"/></button></div></div></article>)}</div></section>

    <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6"><div className="mb-4 flex flex-col gap-3 md:flex-row"><div className="relative flex-1"><Search className="absolute left-3 top-3 w-4 text-zinc-500"/><input className={`${inputClass} pl-9`} placeholder="Search gallery" value={query} onChange={(e)=>setQuery(e.target.value)}/></div><select className={inputClass} value={categoryFilter} onChange={(e)=>setCategoryFilter(e.target.value)}><option value="all">All categories</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>{loading?<div className="grid place-items-center p-12"><Loader2 className="animate-spin text-amber-400"/></div>:<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{filteredImages.map(image=><article key={image.id} className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950"><div className="relative"><img src={image.image_url} alt={image.alt_text || image.title} className="h-56 w-full object-cover"/>{image.is_featured && <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-amber-500 px-2 py-1 text-xs font-bold text-zinc-950"><Star className="w-3 fill-current"/>Featured</span>}</div><div className="p-4"><div className="flex justify-between gap-4"><div><p className="text-xs text-amber-400">{image.gallery_categories?.name}</p><h3 className="font-bold">{image.title}</h3></div><div className="flex gap-2"><button onClick={()=>editImage(image)}><Edit3 className="w-4"/></button><button onClick={()=>void deleteImage(image)} className="text-red-400"><Trash2 className="w-4"/></button></div></div><p className="mt-2 line-clamp-2 text-sm text-zinc-400">{image.caption || image.alt_text}</p><p className={`mt-3 text-xs ${image.is_active?'text-green-400':'text-red-400'}`}>{image.is_active?'Active':'Hidden'} · order {image.sort_order}</p></div></article>)}</div>}</section>
  </div>;
}
