import React from 'react';
import { 
  Flame, 
  MapPin, 
  Phone, 
  Clock, 
  Instagram, 
  Facebook, 
  MessageCircle,
  Heart
} from 'lucide-react';
import type { WebsiteSettings } from '../types/websiteSettings';

interface FooterProps {
  onNavigate: (tab: string) => void;
  settings: WebsiteSettings;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, settings }) => {
  return (
    <footer className="bg-zinc-950 text-white border-t border-amber-900/40 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-zinc-800/80">
          
          {/* Brand Info */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-red-600 flex items-center justify-center text-zinc-950 shadow-md">
                <Flame className="w-6 h-6 text-zinc-950 fill-zinc-950" />
              </div>
              <span className="text-xl font-bold font-serif tracking-tight text-white">
                {settings.restaurantName}
              </span>
            </div>

            <p className="text-xs text-zinc-400 leading-relaxed">
              {settings.description}
            </p>

            <div className="flex items-center gap-3 pt-2">
              <a
                href={settings.instagramUrl || "#"}
                target="_blank"
                rel="noreferrer"
                className="p-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-amber-400 border border-amber-900/40 transition"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={settings.facebookUrl || "#"}
                target="_blank"
                rel="noreferrer"
                className="p-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-amber-400 border border-amber-900/40 transition"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`}
                target="_blank"
                rel="noreferrer"
                className="p-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-emerald-400 border border-amber-900/40 transition"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold text-amber-400 uppercase tracking-widest">Navigation</h4>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li>
                <button onClick={() => onNavigate('menu')} className="hover:text-amber-300 transition">
                  Categorized Menu
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('booking')} className="hover:text-amber-300 transition">
                  Table Reservations
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('locations')} className="hover:text-amber-300 transition">
                  Karachi Outlets
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('locations')} className="hover:text-amber-300 transition">
                  Delivery Coverage
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('gallery')} className="hover:text-amber-300 transition">
                  Food & Rooftop Gallery
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('social')} className="hover:text-amber-300 transition">
                  Customer Social Wall
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('admin')} className="text-amber-400 font-bold hover:text-amber-300 transition flex items-center gap-1">
                  ⚡ Manager Admin Panel
                </button>
              </li>
            </ul>
          </div>

          {/* Outlets Summary */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold text-amber-400 uppercase tracking-widest">Karachi Outlets</h4>
            <ul className="space-y-2.5 text-xs text-zinc-400">
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span><strong>Clifton Seaview:</strong> Plot 4/1, Beach Ave, Block 4, Clifton, Karachi</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span><strong>DHA Phase 6:</strong> Khayaban-e-Seher, Phase 6 Commercial, Karachi</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span><strong>SMCHS PECHS:</strong> Main SMCHS Commercial Street, Block B</span>
              </li>
            </ul>
          </div>

          {/* Hours & Contact */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold text-amber-400 uppercase tracking-widest">Hours & Contact</h4>
            <div className="space-y-2 text-xs text-zinc-400">
              <p className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span>{settings.openingHours}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-amber-400" />
                <span>Helpline: {settings.phone}</span>
              </p>
              <p className="flex items-center gap-2">
                <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span>WhatsApp: {settings.whatsapp}</span>
              </p>
            </div>

            <div className="pt-2 bg-amber-950/30 p-3 rounded-xl border border-amber-500/20 text-[11px] text-amber-300">
              ✦ 100% Certified Halal Meats • Fresh Desi Ghee • Open Charcoal Pit
            </div>
          </div>

        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-500 gap-4">
          <p>© {new Date().getFullYear()} {settings.restaurantName}. {settings.footerText}</p>
          <p className="flex items-center gap-1">
            Crafted with <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" /> for Karachi Foodies
          </p>
        </div>

      </div>
    </footer>
  );
};
