import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Flame, 
  UtensilsCrossed, 
  CalendarCheck, 
  MapPin, 
  Image as ImageIcon, 
  MessageSquareHeart, 
  ShoppingBag, 
  Sparkles, 
  Phone, 
  Menu, 
  X,
  Clock,
  ShieldCheck
} from 'lucide-react';
import { CartItem } from '../types';
import type { WebsiteSettings } from '../types/websiteSettings';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  cartItems: CartItem[];
  onOpenCart: () => void;
  onOpenAIModal: () => void;
  onOpenBooking: () => void;
  settings: WebsiteSettings;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  cartItems,
  onOpenCart,
  onOpenAIModal,
  onOpenBooking,
  settings
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const navLinks = [
    { id: 'menu', label: 'Menu', icon: UtensilsCrossed },
    { id: 'booking', label: 'Table Booking', icon: CalendarCheck },
    { id: 'locations', label: 'Locations & Delivery', icon: MapPin },
    { id: 'gallery', label: 'Gallery', icon: ImageIcon },
    { id: 'social', label: 'Reviews & Social', icon: MessageSquareHeart },
    { id: 'admin', label: 'Admin Panel', icon: ShieldCheck },
  ];

  const handleNavClick = (id: string) => {
    if (id === 'admin') {
      setMobileMenuOpen(false);
      navigate('/admin/login');
      return;
    }
    setActiveTab(id);
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-zinc-950/90 backdrop-blur-md border-b border-amber-900/30 text-amber-50">
      {/* Top Banner Bar */}
      <div className="bg-gradient-to-r from-amber-950 via-red-950 to-amber-950 px-4 py-1.5 text-xs text-amber-200 border-b border-amber-800/20">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1 font-semibold text-amber-400">
              <Flame className="w-3.5 h-3.5 text-amber-500 animate-pulse" /> {settings.restaurantName}
            </span>
            <span className="hidden sm:inline text-amber-300/60">•</span>
            <span className="hidden sm:inline text-amber-200/90 flex items-center gap-1">
              <Clock className="w-3 h-3 text-amber-400" /> {settings.openingHours}
            </span>
          </div>

          <div className="flex items-center gap-4">
            {settings.aiEnabled ? <button 
              onClick={onOpenAIModal}
              className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs transition border font-medium"
              style={{borderColor:settings.primaryColor,color:settings.accentColor,backgroundColor:`${settings.primaryColor}22`}}
            >
              <Sparkles className="w-3 h-3" />
              <span>Ask {settings.aiAssistantName}</span>
            </button> : null}
            <a 
              href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`} 
              className="hidden md:flex items-center gap-1 text-amber-200 hover:text-white transition"
            >
              <Phone className="w-3 h-3 text-amber-400" />
              <span>{settings.phone}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navbar Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Brand Logo */}
          <div 
            onClick={() => handleNavClick('menu')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center overflow-hidden shadow-lg group-hover:scale-105 transition duration-300 border border-white/20" style={{backgroundColor:settings.primaryColor}}>
              {settings.logoUrl ? <img src={settings.logoUrl} alt={`${settings.restaurantName} logo`} className="h-full w-full object-contain p-1" /> : <Flame className="w-6 h-6 sm:w-7 sm:h-7 text-white" />}
            </div>
            <div>
              <span className="text-lg sm:text-2xl font-bold tracking-tight text-white flex items-center gap-1 font-serif">
                {settings.restaurantName}
              </span>
              <p className="text-[10px] sm:text-xs text-amber-400/80 tracking-widest uppercase font-medium">
                {settings.tagline}
              </p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 bg-zinc-900/80 p-1.5 rounded-full border border-amber-900/40">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = activeTab === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleNavClick(link.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-md shadow-amber-950'
                      : 'text-amber-200/80 hover:text-white hover:bg-zinc-800/70'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-100' : 'text-amber-400/70'}`} />
                  <span>{link.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Action Buttons: Booking CTA & Cart Drawer */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={onOpenBooking}
              className="hidden sm:flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-zinc-950 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-md shadow-amber-950/40 transition active:scale-95 border border-amber-300/30"
            >
              <CalendarCheck className="w-4 h-4 text-zinc-950" />
              <span>Book Table</span>
            </button>

            <button
              onClick={onOpenCart}
              className="relative p-2.5 sm:p-3 rounded-xl bg-zinc-900 border border-amber-800/40 hover:border-amber-500/60 text-amber-200 hover:text-white transition group"
              aria-label="View Order Cart"
            >
              <ShoppingBag className="w-5 h-5 group-hover:scale-110 transition" />
              {totalCartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-[11px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center border-2 border-zinc-950 animate-bounce">
                  {totalCartCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Toggle Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2.5 rounded-xl bg-zinc-900 border border-amber-900/40 text-amber-200 hover:text-white"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-zinc-950 border-b border-amber-900/50 px-4 py-4 space-y-2 animate-in slide-in-from-top duration-200">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = activeTab === link.id;
            return (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? 'bg-amber-600 text-white font-bold'
                    : 'text-zinc-300 hover:bg-zinc-900'
                }`}
              >
                <Icon className="w-4 h-4 text-amber-400" />
                <span>{link.label}</span>
              </button>
            );
          })}

          <div className="pt-2 flex flex-col gap-2">
            <button
              onClick={() => {
                onOpenBooking();
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-orange-600 text-zinc-950 font-bold py-3 rounded-xl text-sm"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>Book Table Online</span>
            </button>

            <button
              onClick={() => {
                onOpenAIModal();
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 bg-zinc-900 text-amber-300 border border-amber-500/30 py-2.5 rounded-xl text-sm font-medium"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Ask Zaiqa AI Culinary Guide</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
