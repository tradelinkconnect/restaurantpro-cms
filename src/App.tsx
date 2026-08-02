import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { MenuSection } from './components/MenuSection';
import { BookingSection } from './components/BookingSection';
import { LocationSection } from './components/LocationSection';
import { GallerySection } from './components/GallerySection';
import { SocialSection } from './components/SocialSection';
import { AdminPanel } from './components/AdminPanel';
import { AIAssistantModal } from './components/AIAssistantModal';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { CartItem, MenuItem, RestaurantBranch, GalleryItem } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('menu');
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('kolachi_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);

  // Dynamic stores for admin edits
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [branches, setBranches] = useState<RestaurantBranch[]>([]);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);

  const fetchAppData = async () => {
    try {
      const [m, b, g] = await Promise.all([
        fetch('/api/menu').then(r => r.json()),
        fetch('/api/branches').then(r => r.json()),
        fetch('/api/gallery').then(r => r.json())
      ]);
      if (Array.isArray(m)) setMenuItems(m);
      if (Array.isArray(b)) setBranches(b);
      if (Array.isArray(g)) setGalleryItems(g);
    } catch (err) {
      console.error('Error syncing app data:', err);
    }
  };

  useEffect(() => {
    fetchAppData();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('kolachi_cart', JSON.stringify(cartItems));
    } catch (e) {
      console.error('Failed to save cart state');
    }
  }, [cartItems]);

  const handleAddToCart = (newItem: CartItem) => {
    setCartItems(prev => [...prev, newItem]);
  };

  const handleUpdateCartQuantity = (index: number, newQty: number) => {
    if (newQty <= 0) {
      handleRemoveCartItem(index);
      return;
    }
    setCartItems(prev => {
      const copy = [...prev];
      const singlePrice = copy[index].totalPrice / copy[index].quantity;
      copy[index].quantity = newQty;
      copy[index].totalPrice = singlePrice * newQty;
      return copy;
    });
  };

  const handleRemoveCartItem = (index: number) => {
    setCartItems(prev => prev.filter((_, i) => i !== index));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handleSelectDishToOrder = (dishName: string) => {
    setActiveTab('menu');
    const menuEl = document.getElementById('menu');
    if (menuEl) {
      menuEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white font-sans selection:bg-amber-500 selection:text-zinc-950">
      
      {/* Top Header Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        cartItems={cartItems}
        onOpenCart={() => setCartDrawerOpen(true)}
        onOpenAIModal={() => setAiModalOpen(true)}
        onOpenBooking={() => {
          setActiveTab('booking');
          const el = document.getElementById('booking');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* Main Content Sections */}
      <main>
        {activeTab === 'admin' ? (
          <AdminPanel
            onDataChanged={fetchAppData}
            onExitAdmin={() => {
              setActiveTab('menu');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : (
          <>
            {/* Hero Banner */}
            <Hero
              onExploreMenu={() => {
                setActiveTab('menu');
                const el = document.getElementById('menu');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              onBookTable={() => {
                setActiveTab('booking');
                const el = document.getElementById('booking');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              onOpenAIModal={() => setAiModalOpen(true)}
            />

            {/* Categorized Mobile Responsive Menu */}
            <MenuSection
              menuItems={menuItems}
              onAddToCart={handleAddToCart}
              onOpenAIModal={() => setAiModalOpen(true)}
            />

            {/* Online Table Booking */}
            <BookingSection />

            {/* Locations & Karachi Delivery Zone Checker */}
            <LocationSection branches={branches} />

            {/* Interactive Food & Rooftop Gallery */}
            <GallerySection
              galleryItems={galleryItems}
              onSelectDishToOrder={handleSelectDishToOrder}
            />

            {/* Real-time Customer Feedback & Social Wall */}
            <SocialSection />

            {/* Admin Panel Section Embedded at Bottom */}
            <div className="border-t border-zinc-900 bg-zinc-950">
              <AdminPanel
                onDataChanged={fetchAppData}
                onExitAdmin={() => {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </div>
          </>
        )}
      </main>

      {/* Footer */}
      <Footer
        onNavigate={(tab) => {
          setActiveTab(tab);
          const el = document.getElementById(tab);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* Slide-over Takeaway Cart Drawer */}
      <CartDrawer
        isOpen={cartDrawerOpen}
        onClose={() => setCartDrawerOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
      />

      {/* Zaiqa AI Culinary Bot Assistant Modal */}
      <AIAssistantModal
        isOpen={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        onSelectDishToOrder={handleSelectDishToOrder}
      />

    </div>
  );
}
