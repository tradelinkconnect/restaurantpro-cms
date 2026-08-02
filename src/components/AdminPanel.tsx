import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  UtensilsCrossed, 
  CalendarCheck, 
  MapPin, 
  MessageSquareHeart, 
  Image as ImageIcon, 
  Plus, 
  Edit3, 
  Trash2, 
  Check, 
  X, 
  Search, 
  Lock, 
  Unlock, 
  RefreshCw, 
  ShieldCheck, 
  Flame, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  DollarSign, 
  Phone,
  Eye,
  Sparkles
} from 'lucide-react';
import { MenuItem, RestaurantBranch, GalleryItem, Reservation, Review, CuisineCategory } from '../types';

interface AdminPanelProps {
  onDataChanged?: () => void;
  onExitAdmin: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ onDataChanged, onExitAdmin }) => {
  // Authentication PIN state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true); // Default unlocked for seamless management
  const [inputPin, setInputPin] = useState<string>('');
  const [pinError, setPinError] = useState<string>('');

  // Active sub tab
  const [activeAdminTab, setActiveAdminTab] = useState<'menu' | 'reservations' | 'branches' | 'reviews' | 'gallery'>('menu');

  // Server Data Stores
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [branches, setBranches] = useState<RestaurantBranch[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);

  const [loading, setLoading] = useState<boolean>(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Modal States
  const [menuModalOpen, setMenuModalOpen] = useState(false);
  const [editingMenuItem, setEditingMenuItem] = useState<MenuItem | null>(null);

  const [reservationModalOpen, setReservationModalOpen] = useState(false);
  const [editingReservation, setEditingReservation] = useState<Reservation | null>(null);

  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<RestaurantBranch | null>(null);

  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<Review | null>(null);

  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [editingGalleryItem, setEditingGalleryItem] = useState<GalleryItem | null>(null);

  // Initial Form Inputs State
  const [menuForm, setMenuForm] = useState<{
    name: string;
    urduName: string;
    category: CuisineCategory;
    price: number;
    description: string;
    image: string;
    spiceLevel: 0 | 1 | 2 | 3;
    portionSize: string;
    prepTimeMinutes: number;
    tags: string;
    isHalal: boolean;
    isChefSpecial: boolean;
    isVegetarian: boolean;
    isGlutenFree: boolean;
  }>({
    name: '',
    urduName: '',
    category: 'karahi-handi',
    price: 1500,
    description: '',
    image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=600&q=80',
    spiceLevel: 2,
    portionSize: 'Serves 2-3',
    prepTimeMinutes: 25,
    tags: 'Karachi Favorite, Cast Iron',
    isHalal: true,
    isChefSpecial: false,
    isVegetarian: false,
    isGlutenFree: false
  });

  const [reservationForm, setReservationForm] = useState<{
    name: string;
    email: string;
    phone: string;
    guests: number;
    date: string;
    time: string;
    branch: string;
    seating: string;
    occasion: string;
    specialRequests: string;
    status: 'Confirmed' | 'Pending' | 'Cancelled';
  }>({
    name: '',
    email: '',
    phone: '+92 300 ',
    guests: 4,
    date: new Date().toISOString().split('T')[0],
    time: '20:00',
    branch: 'Clifton Seaview Rooftop',
    seating: 'Rooftop Ocean Breeze',
    occasion: 'Family Dinner',
    specialRequests: '',
    status: 'Confirmed'
  });

  const [branchForm, setBranchForm] = useState<{
    name: string;
    address: string;
    area: string;
    phone: string;
    whatsapp: string;
    hours: string;
    mapEmbedUrl: string;
    googleMapsUrl: string;
    image: string;
    seatingTypes: string;
    features: string;
  }>({
    name: '',
    address: '',
    area: 'Karachi',
    phone: '+92 21 3584 ',
    whatsapp: '+92 300 ',
    hours: '12:00 PM – 2:00 AM Daily',
    mapEmbedUrl: 'https://maps.google.com/maps?q=Karachi&t=&z=15&ie=UTF8&iwloc=&output=embed',
    googleMapsUrl: 'https://maps.google.com/?q=Karachi',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
    seatingTypes: 'Outdoor Garden Courtyard, Air-Conditioned VIP Deck',
    features: 'Valet Parking, Charcoal Grill, Kids Play Area'
  });

  const [reviewForm, setReviewForm] = useState<{
    author: string;
    handle: string;
    rating: number;
    comment: string;
    dishRecommended: string;
    branchVisited: string;
    verified: boolean;
    platform: 'Google' | 'Instagram' | 'Zomato' | 'Direct';
  }>({
    author: '',
    handle: '@',
    rating: 5,
    comment: '',
    dishRecommended: 'Shinwari Mutton Karahi',
    branchVisited: 'Clifton Seaview Rooftop',
    verified: true,
    platform: 'Direct'
  });

  const [galleryForm, setGalleryForm] = useState<{
    title: string;
    category: 'dishes' | 'ambiance' | 'grill' | 'customers';
    image: string;
    description: string;
    likes: number;
    featuredDish: string;
  }>({
    title: '',
    category: 'dishes',
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80',
    description: '',
    likes: 150,
    featuredDish: ''
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Fetch all data from Backend APIs
  const fetchAllAdminData = async () => {
    setLoading(true);
    try {
      const [resMenu, resRes, resBranches, resReviews, resGallery] = await Promise.all([
        fetch('/api/menu').then(r => r.json()),
        fetch('/api/reservations').then(r => r.json()),
        fetch('/api/branches').then(r => r.json()),
        fetch('/api/reviews').then(r => r.json()),
        fetch('/api/gallery').then(r => r.json())
      ]);

      if (Array.isArray(resMenu)) setMenuItems(resMenu);
      if (Array.isArray(resRes)) setReservations(resRes);
      if (Array.isArray(resBranches)) setBranches(resBranches);
      if (Array.isArray(resReviews)) setReviews(resReviews);
      if (Array.isArray(resGallery)) setGalleryItems(resGallery);

      if (onDataChanged) onDataChanged();
    } catch (err) {
      console.error('Error loading admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllAdminData();
  }, []);

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputPin === '1234' || inputPin === '7860') {
      setIsAuthenticated(true);
      setPinError('');
      showToast('Manager credentials verified! Welcome to Admin Panel.');
    } else {
      setPinError('Invalid PIN code. Try 1234 or click Quick Demo Access.');
    }
  };

  // ================= MENU HANDLERS =================
  const handleOpenAddMenuModal = () => {
    setEditingMenuItem(null);
    setMenuForm({
      name: '',
      urduName: '',
      category: 'karahi-handi',
      price: 1500,
      description: '',
      image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=600&q=80',
      spiceLevel: 2,
      portionSize: 'Serves 2-3',
      prepTimeMinutes: 25,
      tags: 'Chef Special, Desi Ghee',
      isHalal: true,
      isChefSpecial: false,
      isVegetarian: false,
      isGlutenFree: false
    });
    setMenuModalOpen(true);
  };

  const handleOpenEditMenuModal = (item: MenuItem) => {
    setEditingMenuItem(item);
    setMenuForm({
      name: item.name,
      urduName: item.urduName || '',
      category: item.category,
      price: item.price,
      description: item.description,
      image: item.image,
      spiceLevel: item.spiceLevel,
      portionSize: item.portionSize,
      prepTimeMinutes: item.prepTimeMinutes,
      tags: item.tags ? item.tags.join(', ') : '',
      isHalal: item.isHalal,
      isChefSpecial: Boolean(item.isChefSpecial),
      isVegetarian: Boolean(item.isVegetarian),
      isGlutenFree: Boolean(item.isGlutenFree)
    });
    setMenuModalOpen(true);
  };

  const handleSaveMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...menuForm,
      tags: menuForm.tags.split(',').map(t => t.trim()).filter(Boolean)
    };

    try {
      if (editingMenuItem) {
        // PUT update
        const res = await fetch(`/api/menu/${editingMenuItem.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.success) {
          showToast(`Updated "${payload.name}" in menu!`);
        }
      } else {
        // POST add
        const res = await fetch('/api/menu', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.success) {
          showToast(`Added new dish "${payload.name}" to menu!`);
        }
      }
      setMenuModalOpen(false);
      fetchAllAdminData();
    } catch (err) {
      console.error(err);
      showToast('Failed to save menu item');
    }
  };

  const handleDeleteMenuItem = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to remove "${name}" from the live menu?`)) return;
    try {
      const res = await fetch(`/api/menu/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        showToast(`Deleted dish "${name}".`);
        fetchAllAdminData();
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to delete dish');
    }
  };

  // ================= RESERVATION HANDLERS =================
  const handleOpenAddReservationModal = () => {
    setEditingReservation(null);
    setReservationForm({
      name: '',
      email: '',
      phone: '+92 300 ',
      guests: 4,
      date: new Date().toISOString().split('T')[0],
      time: '20:00',
      branch: 'Clifton Seaview Rooftop',
      seating: 'Rooftop Ocean Breeze',
      occasion: 'Family Feast',
      specialRequests: '',
      status: 'Confirmed'
    });
    setReservationModalOpen(true);
  };

  const handleOpenEditReservationModal = (resItem: Reservation) => {
    setEditingReservation(resItem);
    setReservationForm({
      name: resItem.name,
      email: resItem.email,
      phone: resItem.phone,
      guests: resItem.guests,
      date: resItem.date,
      time: resItem.time,
      branch: resItem.branch,
      seating: resItem.seating,
      occasion: resItem.occasion,
      specialRequests: resItem.specialRequests || '',
      status: resItem.status
    });
    setReservationModalOpen(true);
  };

  const handleSaveReservation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingReservation) {
        const res = await fetch(`/api/reservations/${editingReservation.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(reservationForm)
        });
        const data = await res.json();
        if (data.success) {
          showToast(`Updated booking for ${reservationForm.name}!`);
        }
      } else {
        const res = await fetch('/api/reservations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(reservationForm)
        });
        const data = await res.json();
        if (data.success) {
          showToast(`Created booking reference ${data.reservation?.refCode}!`);
        }
      }
      setReservationModalOpen(false);
      fetchAllAdminData();
    } catch (err) {
      console.error(err);
      showToast('Failed to save reservation');
    }
  };

  const handleUpdateReservationStatus = async (id: string, newStatus: 'Confirmed' | 'Pending' | 'Cancelled') => {
    try {
      const res = await fetch(`/api/reservations/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Reservation status updated to ${newStatus}`);
        fetchAllAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteReservation = async (id: string, refCode: string) => {
    if (!window.confirm(`Delete reservation record ${refCode}?`)) return;
    try {
      const res = await fetch(`/api/reservations/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        showToast(`Removed booking ${refCode}`);
        fetchAllAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // ================= BRANCH HANDLERS =================
  const handleOpenAddBranchModal = () => {
    setEditingBranch(null);
    setBranchForm({
      name: '',
      address: '',
      area: 'Karachi Central',
      phone: '+92 21 3584 ',
      whatsapp: '+92 300 ',
      hours: '12:00 PM – 2:00 AM Daily',
      mapEmbedUrl: 'https://maps.google.com/maps?q=Karachi&t=&z=15&ie=UTF8&iwloc=&output=embed',
      googleMapsUrl: 'https://maps.google.com/?q=Karachi',
      image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
      seatingTypes: 'Outdoor Ocean Terrace, Air-Conditioned Family Dining',
      features: 'Charcoal BBQ Pit, Valet Parking, Prayer Room'
    });
    setBranchModalOpen(true);
  };

  const handleOpenEditBranchModal = (branch: RestaurantBranch) => {
    setEditingBranch(branch);
    setBranchForm({
      name: branch.name,
      address: branch.address,
      area: branch.area,
      phone: branch.phone,
      whatsapp: branch.whatsapp,
      hours: branch.hours,
      mapEmbedUrl: branch.mapEmbedUrl,
      googleMapsUrl: branch.googleMapsUrl,
      image: branch.image,
      seatingTypes: branch.seatingTypes.join(', '),
      features: branch.features.join(', ')
    });
    setBranchModalOpen(true);
  };

  const handleSaveBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...branchForm,
      seatingTypes: branchForm.seatingTypes.split(',').map(s => s.trim()).filter(Boolean),
      features: branchForm.features.split(',').map(f => f.trim()).filter(Boolean)
    };

    try {
      if (editingBranch) {
        const res = await fetch(`/api/branches/${editingBranch.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.success) showToast(`Updated outlet "${branchForm.name}"`);
      } else {
        const res = await fetch('/api/branches', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.success) showToast(`Created outlet "${branchForm.name}"`);
      }
      setBranchModalOpen(false);
      fetchAllAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteBranch = async (id: string, name: string) => {
    if (!window.confirm(`Delete outlet branch "${name}"?`)) return;
    try {
      const res = await fetch(`/api/branches/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        showToast(`Deleted branch "${name}"`);
        fetchAllAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // ================= REVIEWS HANDLERS =================
  const handleToggleReviewVerified = async (rev: Review) => {
    try {
      const res = await fetch(`/api/reviews/${rev.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ verified: !rev.verified })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Review verification toggled!`);
        fetchAllAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteReview = async (id: string) => {
    if (!window.confirm('Delete this review entry?')) return;
    try {
      const res = await fetch(`/api/reviews/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        showToast('Review deleted!');
        fetchAllAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // ================= GALLERY HANDLERS =================
  const handleOpenAddGalleryModal = () => {
    setEditingGalleryItem(null);
    setGalleryForm({
      title: '',
      category: 'dishes',
      image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80',
      description: '',
      likes: 250,
      featuredDish: 'Shinwari Mutton Karahi'
    });
    setGalleryModalOpen(true);
  };

  const handleSaveGalleryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingGalleryItem) {
        const res = await fetch(`/api/gallery/${editingGalleryItem.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(galleryForm)
        });
        const data = await res.json();
        if (data.success) showToast('Updated gallery photo!');
      } else {
        const res = await fetch('/api/gallery', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(galleryForm)
        });
        const data = await res.json();
        if (data.success) showToast('Added photo to live gallery!');
      }
      setGalleryModalOpen(false);
      fetchAllAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteGalleryItem = async (id: string, title: string) => {
    if (!window.confirm(`Delete photo "${title}"?`)) return;
    try {
      const res = await fetch(`/api/gallery/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        showToast(`Deleted showcase photo "${title}"`);
        fetchAllAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // PIN Protection Screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4">
        <div className="bg-zinc-900 border border-amber-500/30 rounded-3xl max-w-md w-full p-8 shadow-2xl text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 mx-auto flex items-center justify-center shadow-lg shadow-amber-950/50">
            <ShieldCheck className="w-8 h-8 text-zinc-950" />
          </div>

          <div>
            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">SECURE MANAGER PORTAL</span>
            <h2 className="text-2xl font-bold font-serif text-white">Karachi Branch Admin</h2>
            <p className="text-xs text-zinc-400 mt-1">Enter manager security PIN to access live menu, table reservations & outlet settings.</p>
          </div>

          <form onSubmit={handlePinSubmit} className="space-y-4">
            <div>
              <input
                type="password"
                placeholder="Enter PIN (Default: 1234)"
                value={inputPin}
                onChange={(e) => setInputPin(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded-xl px-4 py-3 text-center text-xl tracking-widest text-white focus:outline-none"
              />
              {pinError && <p className="text-red-400 text-xs mt-1.5 font-medium">{pinError}</p>}
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-zinc-950 font-bold py-3 rounded-xl text-sm shadow-lg transition"
            >
              Unlock Manager Portal
            </button>

            <button
              type="button"
              onClick={() => {
                setIsAuthenticated(true);
                showToast('Quick demo access granted!');
              }}
              aria-label="Quick Demo Access"
              className="w-full bg-zinc-950 hover:bg-zinc-800 text-amber-300 border border-zinc-800 text-xs py-2.5 rounded-xl font-medium transition"
            >
              ⚡ Quick Demo Access (Bypass PIN)
            </button>
          </form>

          <button
            onClick={onExitAdmin}
            className="text-xs text-zinc-500 hover:text-zinc-300 transition underline"
          >
            ← Return to Customer Website
          </button>
        </div>
      </div>
    );
  }

  return (
    <div id="admin" className="min-h-screen bg-zinc-950 text-white scroll-mt-20 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Floating Toast Alert */}
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 bg-amber-500 text-zinc-950 px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-amber-300 font-bold text-sm animate-in fade-in slide-in-from-bottom duration-300">
            <CheckCircle2 className="w-5 h-5" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Admin Header */}
        <div className="bg-gradient-to-r from-zinc-900 via-amber-950/30 to-zinc-900 border border-amber-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="bg-amber-500/20 text-amber-400 border border-amber-500/30 px-3 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> LIVE RESTAURANT CONTROLLER
              </span>
              <span className="text-xs text-emerald-400 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" /> Server Online
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-serif text-white">
              Dynamic Admin Management Panel
            </h1>
            <p className="text-zinc-400 text-xs sm:text-sm">
              Real-time control to add, edit, or remove menu items, manage table reservations, update Karachi outlets, and moderate social reviews.
            </p>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <button
              onClick={fetchAllAdminData}
              className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 text-amber-300 px-4 py-2.5 rounded-xl text-xs font-bold border border-zinc-800 transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh Data</span>
            </button>

            <button
              onClick={onExitAdmin}
              className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-zinc-950 px-5 py-2.5 rounded-xl text-xs font-bold transition shadow-md"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>View Customer Site</span>
            </button>
          </div>
        </div>

        {/* High Level Metrics Overview Bar */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-zinc-900/90 p-4 rounded-2xl border border-amber-900/30 space-y-1">
            <div className="flex justify-between items-center text-zinc-400 text-xs font-medium">
              <span>Total Menu Dishes</span>
              <UtensilsCrossed className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-2xl font-extrabold text-white">{menuItems.length}</p>
            <p className="text-[10px] text-amber-400 font-medium">Categorized menu items</p>
          </div>

          <div className="bg-zinc-900/90 p-4 rounded-2xl border border-amber-900/30 space-y-1">
            <div className="flex justify-between items-center text-zinc-400 text-xs font-medium">
              <span>Bookings Logged</span>
              <CalendarCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-2xl font-extrabold text-white">{reservations.length}</p>
            <p className="text-[10px] text-emerald-400 font-medium">{reservations.filter(r => r.status === 'Confirmed').length} Confirmed tables</p>
          </div>

          <div className="bg-zinc-900/90 p-4 rounded-2xl border border-amber-900/30 space-y-1">
            <div className="flex justify-between items-center text-zinc-400 text-xs font-medium">
              <span>Karachi Outlets</span>
              <MapPin className="w-4 h-4 text-orange-400" />
            </div>
            <p className="text-2xl font-extrabold text-white">{branches.length}</p>
            <p className="text-[10px] text-orange-400 font-medium">Clifton, DHA, SMCHS</p>
          </div>

          <div className="bg-zinc-900/90 p-4 rounded-2xl border border-amber-900/30 space-y-1">
            <div className="flex justify-between items-center text-zinc-400 text-xs font-medium">
              <span>Social Reviews</span>
              <MessageSquareHeart className="w-4 h-4 text-red-400" />
            </div>
            <p className="text-2xl font-extrabold text-white">{reviews.length}</p>
            <p className="text-[10px] text-red-400 font-medium">4.9/5 Average Rating</p>
          </div>

          <div className="col-span-2 lg:col-span-1 bg-gradient-to-br from-amber-950/60 to-zinc-900 p-4 rounded-2xl border border-amber-500/40 space-y-1">
            <div className="flex justify-between items-center text-amber-300 text-xs font-medium">
              <span>Showcase Photos</span>
              <ImageIcon className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-2xl font-extrabold text-white">{galleryItems.length}</p>
            <p className="text-[10px] text-amber-300 font-medium">Interactive photo items</p>
          </div>
        </div>

        {/* Tab Navigation Controls */}
        <div className="flex items-center gap-2 border-b border-zinc-800 overflow-x-auto pb-2 scrollbar-none">
          {[
            { id: 'menu', label: '🍲 Menu Manager', count: menuItems.length },
            { id: 'reservations', label: '📅 Table Bookings', count: reservations.length },
            { id: 'branches', label: '📍 Outlets & Branches', count: branches.length },
            { id: 'reviews', label: '💬 Social Reviews', count: reviews.length },
            { id: 'gallery', label: '🖼️ Gallery Showcase', count: galleryItems.length }
          ].map((tab) => {
            const isActive = activeAdminTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveAdminTab(tab.id as any)}
                className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold whitespace-nowrap transition duration-200 ${
                  isActive
                    ? 'bg-amber-500 text-zinc-950 shadow-lg shadow-amber-950/50'
                    : 'bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800 border border-zinc-800/80'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] ${isActive ? 'bg-zinc-950 text-amber-400 font-extrabold' : 'bg-zinc-800 text-zinc-400'}`}>
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: MENU ITEMS MANAGER */}
        {activeAdminTab === 'menu' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-zinc-900/90 p-4 rounded-2xl border border-zinc-800">
              <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto flex-1">
                <div className="relative flex-1 sm:max-w-xs">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder="Search dish name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-amber-500"
                >
                  <option value="all">All Cuisine Categories</option>
                  <option value="karahi-handi">Karahi & Handi</option>
                  <option value="charcoal-bbq">Charcoal BBQ</option>
                  <option value="biryani-rice">Biryani & Rice</option>
                  <option value="street-chaat">Street & Chaat</option>
                  <option value="fusion-continental">Fusion & Pizza</option>
                  <option value="desserts-mithai">Desserts & Mithai</option>
                  <option value="drinks-chai">Karak Chai & Drinks</option>
                </select>
              </div>

              <button
                onClick={handleOpenAddMenuModal}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-zinc-950 font-bold px-4 py-2.5 rounded-xl text-xs shadow-md transition"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Dish</span>
              </button>
            </div>

            {/* Menu Items Table */}
            <div className="bg-zinc-900/90 border border-amber-900/30 rounded-3xl overflow-hidden shadow-2xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-zinc-300">
                  <thead className="bg-zinc-950 text-amber-400 font-bold uppercase tracking-wider border-b border-zinc-800 text-[11px]">
                    <tr>
                      <th className="py-4 px-4">Dish Details</th>
                      <th className="py-4 px-4">Category</th>
                      <th className="py-4 px-4">Price (PKR)</th>
                      <th className="py-4 px-4">Spice & Tags</th>
                      <th className="py-4 px-4">Portion / Prep</th>
                      <th className="py-4 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60">
                    {menuItems
                      .filter(item => {
                        if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
                        if (searchQuery && !item.name.toLowerCase().includes(searchQuery.toLowerCase()) && !item.description.toLowerCase().includes(searchQuery.toLowerCase())) return false;
                        return true;
                      })
                      .map((item) => (
                        <tr key={item.id} className="hover:bg-zinc-800/40 transition">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-12 h-12 rounded-xl object-cover border border-amber-500/30 shrink-0"
                                referrerPolicy="no-referrer"
                              />
                              <div>
                                <p className="font-bold text-white text-sm flex items-center gap-1.5">
                                  <span>{item.name}</span>
                                  {item.isChefSpecial && (
                                    <span className="bg-amber-500 text-zinc-950 text-[9px] font-extrabold px-1.5 py-0.2 rounded">
                                      Chef
                                    </span>
                                  )}
                                </p>
                                {item.urduName && <p className="text-amber-400/80 text-[11px]">{item.urduName}</p>}
                                <p className="text-zinc-400 text-[11px] line-clamp-1 max-w-xs">{item.description}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 font-semibold text-amber-300 uppercase text-[10px]">
                            {item.category}
                          </td>
                          <td className="py-3 px-4 font-bold text-emerald-400 text-sm">
                            Rs. {item.price.toLocaleString()}
                          </td>
                          <td className="py-3 px-4 space-y-1">
                            <div className="text-[11px] font-medium text-amber-300">
                              {item.spiceLevel === 0 ? 'Mild' : '🌶️'.repeat(item.spiceLevel)}
                            </div>
                            <div className="flex flex-wrap gap-1">
                              {item.tags?.map((t) => (
                                <span key={t} className="bg-zinc-950 text-zinc-400 text-[9px] px-1.5 py-0.5 rounded border border-zinc-800">
                                  {t}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-[11px] text-zinc-400">
                            <div>{item.portionSize}</div>
                            <div className="text-zinc-500">{item.prepTimeMinutes} mins prep</div>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleOpenEditMenuModal(item)}
                                className="p-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-amber-300 border border-amber-500/30 transition"
                                title="Edit Dish"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteMenuItem(item.id, item.name)}
                                className="p-2 rounded-xl bg-red-950/60 hover:bg-red-900 text-red-400 border border-red-500/30 transition"
                                title="Delete Dish"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: TABLE RESERVATIONS MANAGER */}
        {activeAdminTab === 'reservations' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-zinc-900/90 p-4 rounded-2xl border border-zinc-800">
              <div className="flex gap-2">
                {['all', 'Confirmed', 'Pending', 'Cancelled'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                      statusFilter === st
                        ? 'bg-amber-500 text-zinc-950'
                        : 'bg-zinc-950 text-zinc-400 hover:text-white border border-zinc-800'
                    }`}
                  >
                    {st === 'all' ? 'All Bookings' : st}
                  </button>
                ))}
              </div>

              <button
                onClick={handleOpenAddReservationModal}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-orange-600 text-zinc-950 font-bold px-4 py-2.5 rounded-xl text-xs shadow-md"
              >
                <Plus className="w-4 h-4" />
                <span>Log Manual Walk-in / Phone Booking</span>
              </button>
            </div>

            {/* Reservations Table */}
            <div className="bg-zinc-900/90 border border-amber-900/30 rounded-3xl overflow-hidden shadow-2xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-zinc-300">
                  <thead className="bg-zinc-950 text-amber-400 font-bold uppercase tracking-wider border-b border-zinc-800 text-[11px]">
                    <tr>
                      <th className="py-4 px-4">Ref & Guest Name</th>
                      <th className="py-4 px-4">Contact</th>
                      <th className="py-4 px-4">Guests / Date & Time</th>
                      <th className="py-4 px-4">Outlet & Seating Deck</th>
                      <th className="py-4 px-4">Status</th>
                      <th className="py-4 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60">
                    {reservations
                      .filter(r => statusFilter === 'all' || r.status === statusFilter)
                      .map((resItem) => (
                        <tr key={resItem.id} className="hover:bg-zinc-800/40 transition">
                          <td className="py-3.5 px-4">
                            <span className="text-[10px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded">
                              {resItem.refCode}
                            </span>
                            <p className="font-bold text-white text-sm mt-1">{resItem.name}</p>
                            <p className="text-zinc-400 text-[11px]">{resItem.occasion}</p>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-[11px]">
                            <div>{resItem.phone}</div>
                            <div className="text-zinc-500 text-[10px]">{resItem.email || 'No email'}</div>
                          </td>
                          <td className="py-3.5 px-4 text-[11px]">
                            <p className="font-bold text-amber-300">{resItem.guests} Guests</p>
                            <p className="text-zinc-400">{resItem.date} at {resItem.time}</p>
                          </td>
                          <td className="py-3.5 px-4 text-[11px]">
                            <p className="font-semibold text-white">{resItem.branch}</p>
                            <p className="text-amber-400/90">{resItem.seating}</p>
                            {resItem.specialRequests && (
                              <p className="text-[10px] text-zinc-400 italic mt-0.5 max-w-xs">"{resItem.specialRequests}"</p>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                              resItem.status === 'Confirmed'
                                ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                                : resItem.status === 'Cancelled'
                                ? 'bg-red-950 text-red-300 border border-red-500/40'
                                : 'bg-amber-950 text-amber-300 border border-amber-500/40'
                            }`}>
                              {resItem.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {resItem.status !== 'Confirmed' && (
                                <button
                                  onClick={() => handleUpdateReservationStatus(resItem.id, 'Confirmed')}
                                  className="px-2 py-1 bg-emerald-950 hover:bg-emerald-900 text-emerald-300 rounded text-[10px] font-bold border border-emerald-500/30"
                                >
                                  Confirm
                                </button>
                              )}
                              {resItem.status !== 'Cancelled' && (
                                <button
                                  onClick={() => handleUpdateReservationStatus(resItem.id, 'Cancelled')}
                                  className="px-2 py-1 bg-red-950 hover:bg-red-900 text-red-300 rounded text-[10px] font-bold border border-red-500/30"
                                >
                                  Cancel
                                </button>
                              )}
                              <button
                                onClick={() => handleOpenEditReservationModal(resItem)}
                                className="p-1.5 bg-zinc-950 hover:bg-zinc-800 text-amber-300 rounded border border-zinc-800"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteReservation(resItem.id, resItem.refCode)}
                                className="p-1.5 bg-red-950/60 hover:bg-red-900 text-red-400 rounded border border-red-500/30"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: RESTAURANT OUTLETS MANAGER */}
        {activeAdminTab === 'branches' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center bg-zinc-900/90 p-4 rounded-2xl border border-zinc-800">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">Manage Karachi Locations</span>
              <button
                onClick={handleOpenAddBranchModal}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-600 text-zinc-950 font-bold px-4 py-2.5 rounded-xl text-xs shadow-md"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Karachi Branch</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {branches.map((b) => (
                <div key={b.id} className="bg-zinc-900 border border-amber-900/30 rounded-3xl overflow-hidden shadow-xl flex flex-col justify-between p-5 space-y-4">
                  <div className="space-y-3">
                    <img src={b.image} alt={b.name} className="w-full h-36 rounded-2xl object-cover border border-amber-500/20" referrerPolicy="no-referrer" />
                    <div>
                      <span className="text-[10px] font-bold uppercase text-amber-400 tracking-wider">{b.area}</span>
                      <h3 className="text-lg font-bold font-serif text-white">{b.name}</h3>
                      <p className="text-xs text-zinc-400 mt-1">{b.address}</p>
                    </div>

                    <div className="space-y-1 text-xs text-zinc-300 pt-2 border-t border-zinc-800">
                      <p className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-amber-400" /> {b.phone}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-amber-400" /> {b.hours}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] text-zinc-500 uppercase font-bold">Amenities:</span>
                      <div className="flex flex-wrap gap-1">
                        {b.features.map(f => (
                          <span key={f} className="bg-zinc-950 text-amber-300 text-[9px] px-2 py-0.5 rounded border border-zinc-800">
                            {f}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-800">
                    <button
                      onClick={() => handleOpenEditBranchModal(b)}
                      className="flex-1 py-2 bg-zinc-950 hover:bg-zinc-800 text-amber-300 rounded-xl text-xs font-bold border border-amber-500/30 flex justify-center items-center gap-1"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit Outlet
                    </button>
                    <button
                      onClick={() => handleDeleteBranch(b.id, b.name)}
                      className="p-2 bg-red-950/60 hover:bg-red-900 text-red-400 rounded-xl border border-red-500/30"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: REVIEWS & SOCIAL WALL MODERATOR */}
        {activeAdminTab === 'reviews' && (
          <div className="space-y-6">
            <div className="bg-zinc-900/90 p-4 rounded-2xl border border-zinc-800 flex justify-between items-center">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">Customer Social Wall Reviews</span>
              <button
                onClick={() => {
                  setEditingReview(null);
                  setReviewForm({
                    author: '',
                    handle: '@',
                    rating: 5,
                    comment: '',
                    dishRecommended: 'Shinwari Mutton Karahi',
                    branchVisited: 'Clifton Seaview Rooftop',
                    verified: true,
                    platform: 'Direct'
                  });
                  setReviewModalOpen(true);
                }}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-600 text-zinc-950 font-bold px-4 py-2.5 rounded-xl text-xs shadow-md"
              >
                <Plus className="w-4 h-4" />
                <span>Add Manager Testimonial</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviews.map((rev) => (
                <div key={rev.id} className="bg-zinc-900 border border-amber-900/30 p-5 rounded-3xl space-y-3 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <img src={rev.avatarUrl} alt={rev.author} className="w-10 h-10 rounded-full bg-zinc-950 border border-amber-500/40" />
                        <div>
                          <h4 className="font-bold text-white text-sm flex items-center gap-1">
                            <span>{rev.author}</span>
                            {rev.verified && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                          </h4>
                          <span className="text-[11px] text-amber-400">{rev.handle} • {rev.platform}</span>
                        </div>
                      </div>

                      <div className="text-amber-400 text-xs font-bold">
                        {'★'.repeat(rev.rating)}
                      </div>
                    </div>

                    <p className="text-xs text-zinc-300 italic">"{rev.comment}"</p>
                    <div className="text-[11px] text-zinc-400">
                      Recommended: <strong className="text-amber-300">{rev.dishRecommended}</strong> at {rev.branchVisited}
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-3 border-t border-zinc-800 text-xs">
                    <button
                      onClick={() => handleToggleReviewVerified(rev)}
                      className={`px-3 py-1 rounded-lg font-bold border ${rev.verified ? 'bg-emerald-950 text-emerald-300 border-emerald-500/40' : 'bg-zinc-950 text-zinc-400 border-zinc-800'}`}
                    >
                      {rev.verified ? '✓ Verified Guest' : 'Mark Verified'}
                    </button>

                    <button
                      onClick={() => handleDeleteReview(rev.id)}
                      className="p-1.5 bg-red-950/60 text-red-400 rounded-lg border border-red-500/30"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: GALLERY SHOWCASE MANAGER */}
        {activeAdminTab === 'gallery' && (
          <div className="space-y-6">
            <div className="bg-zinc-900/90 p-4 rounded-2xl border border-zinc-800 flex justify-between items-center">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">Photo Showcase Gallery</span>
              <button
                onClick={handleOpenAddGalleryModal}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-600 text-zinc-950 font-bold px-4 py-2.5 rounded-xl text-xs shadow-md"
              >
                <Plus className="w-4 h-4" />
                <span>Upload New Showcase Photo</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {galleryItems.map((g) => (
                <div key={g.id} className="bg-zinc-900 border border-amber-900/30 rounded-3xl overflow-hidden p-4 space-y-3">
                  <img src={g.image} alt={g.title} className="w-full h-44 rounded-2xl object-cover" referrerPolicy="no-referrer" />
                  <div>
                    <span className="text-[10px] font-bold text-amber-400 uppercase">{g.category}</span>
                    <h4 className="font-bold text-white text-base">{g.title}</h4>
                    <p className="text-xs text-zinc-400 line-clamp-2">{g.description}</p>
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t border-zinc-800 text-xs">
                    <span className="text-red-400 font-bold">♥ {g.likes} Likes</span>
                    <button
                      onClick={() => handleDeleteGalleryItem(g.id, g.title)}
                      className="p-1.5 bg-red-950/60 text-red-400 rounded-lg border border-red-500/30"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* ================= MODALS ================= */}
      
      {/* 1. Menu Item Modal */}
      {menuModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-zinc-900 border border-amber-500/40 rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 text-white shadow-2xl relative">
            <button onClick={() => setMenuModalOpen(false)} className="absolute top-4 right-4 p-2 rounded-full bg-zinc-800 text-zinc-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold font-serif text-white">
              {editingMenuItem ? 'Edit Menu Dish' : 'Add New Menu Dish'}
            </h3>

            <form onSubmit={handleSaveMenuItem} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-300 font-bold mb-1">Dish Name (English):</label>
                  <input
                    type="text"
                    required
                    value={menuForm.name}
                    onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                    placeholder="e.g. Peshawari Lamb Karahi"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 font-bold mb-1">Name in Urdu (Optional):</label>
                  <input
                    type="text"
                    value={menuForm.urduName}
                    onChange={(e) => setMenuForm({ ...menuForm, urduName: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                    placeholder="e.g. پشاوری لمب کڑاہی"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-300 font-bold mb-1">Cuisine Category:</label>
                  <select
                    value={menuForm.category}
                    onChange={(e) => setMenuForm({ ...menuForm, category: e.target.value as CuisineCategory })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="karahi-handi">Karahi & Handi</option>
                    <option value="charcoal-bbq">Charcoal BBQ</option>
                    <option value="biryani-rice">Biryani & Rice</option>
                    <option value="street-chaat">Street & Chaat</option>
                    <option value="fusion-continental">Fusion & Pizza</option>
                    <option value="desserts-mithai">Desserts & Mithai</option>
                    <option value="drinks-chai">Karak Chai & Drinks</option>
                  </select>
                </div>
                <div>
                  <label className="block text-zinc-300 font-bold mb-1">Price in PKR (Rs.):</label>
                  <input
                    type="number"
                    required
                    value={menuForm.price}
                    onChange={(e) => setMenuForm({ ...menuForm, price: Number(e.target.value) })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500 font-bold text-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-zinc-300 font-bold mb-1">Description:</label>
                <textarea
                  required
                  rows={2}
                  value={menuForm.description}
                  onChange={(e) => setMenuForm({ ...menuForm, description: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  placeholder="Ingredients, preparation style, Desi Ghee or charcoal cooking notes..."
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-zinc-300 font-bold mb-1">Spice Level (0-3):</label>
                  <select
                    value={menuForm.spiceLevel}
                    onChange={(e) => setMenuForm({ ...menuForm, spiceLevel: Number(e.target.value) as any })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white"
                  >
                    <option value={0}>0 - Mild</option>
                    <option value={1}>1 - Medium</option>
                    <option value={2}>2 - Spicy</option>
                    <option value={3}>3 - Karachi Fire</option>
                  </select>
                </div>
                <div>
                  <label className="block text-zinc-300 font-bold mb-1">Portion Size:</label>
                  <input
                    type="text"
                    value={menuForm.portionSize}
                    onChange={(e) => setMenuForm({ ...menuForm, portionSize: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white"
                    placeholder="e.g. 1 kg (Serves 3-4)"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 font-bold mb-1">Prep Time (Mins):</label>
                  <input
                    type="number"
                    value={menuForm.prepTimeMinutes}
                    onChange={(e) => setMenuForm({ ...menuForm, prepTimeMinutes: Number(e.target.value) })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-zinc-300 font-bold mb-1">Image URL:</label>
                <input
                  type="url"
                  required
                  value={menuForm.image}
                  onChange={(e) => setMenuForm({ ...menuForm, image: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex flex-wrap gap-4 pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-amber-300 font-semibold">
                  <input
                    type="checkbox"
                    checked={menuForm.isChefSpecial}
                    onChange={(e) => setMenuForm({ ...menuForm, isChefSpecial: e.target.checked })}
                    className="w-4 h-4 rounded accent-amber-500"
                  />
                  <span>Chef's Special</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-emerald-300 font-semibold">
                  <input
                    type="checkbox"
                    checked={menuForm.isVegetarian}
                    onChange={(e) => setMenuForm({ ...menuForm, isVegetarian: e.target.checked })}
                    className="w-4 h-4 rounded accent-emerald-500"
                  />
                  <span>Vegetarian</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-zinc-950 font-bold py-3 rounded-xl text-sm shadow-lg transition"
              >
                Save Menu Item
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 2. Reservation Modal */}
      {reservationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-zinc-900 border border-amber-500/40 rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 text-white shadow-2xl relative">
            <button onClick={() => setReservationModalOpen(false)} className="absolute top-4 right-4 p-2 rounded-full bg-zinc-800 text-zinc-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold font-serif text-white">
              {editingReservation ? 'Edit Reservation' : 'Log New Walk-In / Phone Booking'}
            </h3>

            <form onSubmit={handleSaveReservation} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-300 font-bold mb-1">Guest Name:</label>
                  <input
                    type="text"
                    required
                    value={reservationForm.name}
                    onChange={(e) => setReservationForm({ ...reservationForm, name: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 font-bold mb-1">Phone Number:</label>
                  <input
                    type="text"
                    required
                    value={reservationForm.phone}
                    onChange={(e) => setReservationForm({ ...reservationForm, phone: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-zinc-300 font-bold mb-1">Guests:</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={reservationForm.guests}
                    onChange={(e) => setReservationForm({ ...reservationForm, guests: Number(e.target.value) })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 font-bold mb-1">Date:</label>
                  <input
                    type="date"
                    required
                    value={reservationForm.date}
                    onChange={(e) => setReservationForm({ ...reservationForm, date: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 font-bold mb-1">Time:</label>
                  <input
                    type="time"
                    required
                    value={reservationForm.time}
                    onChange={(e) => setReservationForm({ ...reservationForm, time: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-300 font-bold mb-1">Outlet Branch:</label>
                  <select
                    value={reservationForm.branch}
                    onChange={(e) => setReservationForm({ ...reservationForm, branch: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="Clifton Seaview Rooftop">Clifton Seaview Rooftop</option>
                    <option value="DHA Phase 6 Courtyard">DHA Phase 6 Courtyard</option>
                    <option value="Sindhi Muslim Society Branch">Sindhi Muslim Society Branch</option>
                  </select>
                </div>
                <div>
                  <label className="block text-zinc-300 font-bold mb-1">Status:</label>
                  <select
                    value={reservationForm.status}
                    onChange={(e) => setReservationForm({ ...reservationForm, status: e.target.value as any })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white font-bold"
                  >
                    <option value="Confirmed">Confirmed</option>
                    <option value="Pending">Pending</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-zinc-300 font-bold mb-1">Special Requests:</label>
                <input
                  type="text"
                  value={reservationForm.specialRequests}
                  onChange={(e) => setReservationForm({ ...reservationForm, specialRequests: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white"
                  placeholder="e.g. Birthday cake presentation, high chair needed..."
                />
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-zinc-950 font-bold py-3 rounded-xl text-sm shadow-lg transition"
              >
                Save Reservation
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 3. Branch Modal */}
      {branchModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-zinc-900 border border-amber-500/40 rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 text-white shadow-2xl relative">
            <button onClick={() => setBranchModalOpen(false)} className="absolute top-4 right-4 p-2 rounded-full bg-zinc-800 text-zinc-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold font-serif text-white">
              {editingBranch ? 'Edit Karachi Outlet' : 'Add New Karachi Outlet'}
            </h3>

            <form onSubmit={handleSaveBranch} className="space-y-4 text-xs">
              <div>
                <label className="block text-zinc-300 font-bold mb-1">Branch Name:</label>
                <input
                  type="text"
                  required
                  value={branchForm.name}
                  onChange={(e) => setBranchForm({ ...branchForm, name: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white"
                  placeholder="e.g. Gulshan-e-Iqbal Branch"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-bold mb-1">Address:</label>
                <input
                  type="text"
                  required
                  value={branchForm.address}
                  onChange={(e) => setBranchForm({ ...branchForm, address: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-300 font-bold mb-1">Phone Number:</label>
                  <input
                    type="text"
                    required
                    value={branchForm.phone}
                    onChange={(e) => setBranchForm({ ...branchForm, phone: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 font-bold mb-1">Hours:</label>
                  <input
                    type="text"
                    required
                    value={branchForm.hours}
                    onChange={(e) => setBranchForm({ ...branchForm, hours: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-zinc-300 font-bold mb-1">Branch Features (Comma separated):</label>
                <input
                  type="text"
                  value={branchForm.features}
                  onChange={(e) => setBranchForm({ ...branchForm, features: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white"
                  placeholder="Ocean Sunset Views, Valet Parking, Prayer Hall"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-zinc-950 font-bold py-3 rounded-xl text-sm shadow-lg transition"
              >
                Save Outlet Branch
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 4. Review Modal */}
      {reviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-zinc-900 border border-amber-500/40 rounded-3xl max-w-lg w-full p-6 space-y-4 text-white shadow-2xl relative">
            <button onClick={() => setReviewModalOpen(false)} className="absolute top-4 right-4 p-2 rounded-full bg-zinc-800 text-zinc-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold font-serif text-white">Add Customer / Staff Testimonial</h3>

            <form onSubmit={async (e) => {
              e.preventDefault();
              await fetch('/api/reviews', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(reviewForm)
              });
              setReviewModalOpen(false);
              showToast('Review posted!');
              fetchAllAdminData();
            }} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold mb-1">Author Name:</label>
                <input type="text" required value={reviewForm.author} onChange={e => setReviewForm({ ...reviewForm, author: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white" />
              </div>

              <div>
                <label className="block font-bold mb-1">Feedback Comment:</label>
                <textarea required rows={3} value={reviewForm.comment} onChange={e => setReviewForm({ ...reviewForm, comment: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Rating (1-5 Stars):</label>
                  <input type="number" min={1} max={5} value={reviewForm.rating} onChange={e => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white" />
                </div>
                <div>
                  <label className="block font-bold mb-1">Recommended Dish:</label>
                  <input type="text" value={reviewForm.dishRecommended} onChange={e => setReviewForm({ ...reviewForm, dishRecommended: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white" />
                </div>
              </div>

              <button type="submit" className="w-full bg-amber-500 text-zinc-950 font-bold py-2.5 rounded-xl text-xs">
                Post Testimonial
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 5. Gallery Modal */}
      {galleryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-zinc-900 border border-amber-500/40 rounded-3xl max-w-lg w-full p-6 space-y-4 text-white shadow-2xl relative">
            <button onClick={() => setGalleryModalOpen(false)} className="absolute top-4 right-4 p-2 rounded-full bg-zinc-800 text-zinc-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold font-serif text-white">Upload Showcase Photo</h3>

            <form onSubmit={handleSaveGalleryItem} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold mb-1">Photo Title:</label>
                <input type="text" required value={galleryForm.title} onChange={e => setGalleryForm({ ...galleryForm, title: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white" />
              </div>

              <div>
                <label className="block font-bold mb-1">Image URL:</label>
                <input type="url" required value={galleryForm.image} onChange={e => setGalleryForm({ ...galleryForm, image: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white" />
              </div>

              <div>
                <label className="block font-bold mb-1">Description:</label>
                <textarea rows={2} value={galleryForm.description} onChange={e => setGalleryForm({ ...galleryForm, description: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white" />
              </div>

              <button type="submit" className="w-full bg-amber-500 text-zinc-950 font-bold py-2.5 rounded-xl text-xs">
                Save Showcase Photo
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
