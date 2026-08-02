import React from 'react';
import { 
  Flame, 
  Sparkles, 
  CalendarCheck, 
  UtensilsCrossed, 
  Award, 
  ShieldCheck, 
  Compass, 
  Star 
} from 'lucide-react';
import { heroFeastImage } from '../data/restaurantData';

interface HeroProps {
  onExploreMenu: () => void;
  onBookTable: () => void;
  onOpenAIModal: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  onExploreMenu,
  onBookTable,
  onOpenAIModal
}) => {
  return (
    <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden bg-zinc-950 text-white pt-6 pb-16">
      {/* Background Hero Image with Dark Gradient Layer */}
      <div className="absolute inset-0 z-0">
        <img
          src={heroFeastImage}
          alt="Kolachi Karachi Culinary Feast"
          className="w-full h-full object-cover object-center opacity-40 scale-105 transition duration-1000"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/80 to-zinc-950/40" />
        <div className="absolute inset-0 bg-radial-at-c from-transparent via-zinc-950/50 to-zinc-950" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:text-left">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Main Copy Column */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Top Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs sm:text-sm font-semibold tracking-wide">
              <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span>Karachi's Premier Barbecue & Karahi House</span>
              <span className="hidden sm:inline text-amber-400/50">•</span>
              <span className="hidden sm:inline text-amber-200">Clifton & DHA Branches</span>
            </div>

            {/* Display Headline */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white font-serif leading-[1.15]">
              Savor the True Flavors of <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-500 to-red-500">Karachi Culinary Art</span>
            </h1>

            {/* Subtext description */}
            <p className="text-base sm:text-xl text-zinc-300 max-w-2xl font-light leading-relaxed">
              Experience sizzling Shinwari Karahis in pure Desi Ghee, melt-in-mouth Charcoal Behari Kababs, and authentic layered Chicken Dum Biryani served with Karachi’s sea breeze atmosphere.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <button
                onClick={onExploreMenu}
                className="flex items-center justify-center gap-2.5 bg-gradient-to-r from-amber-500 via-orange-600 to-red-600 hover:from-amber-400 hover:to-red-500 text-zinc-950 font-bold px-7 py-4 rounded-xl text-base shadow-xl shadow-amber-950/60 transition transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <UtensilsCrossed className="w-5 h-5 text-zinc-950" />
                <span>Explore Full Menu</span>
              </button>

              <button
                onClick={onBookTable}
                className="flex items-center justify-center gap-2.5 bg-zinc-900/90 hover:bg-zinc-800 text-amber-100 font-semibold px-7 py-4 rounded-xl text-base border border-amber-500/40 hover:border-amber-400 transition shadow-lg"
              >
                <CalendarCheck className="w-5 h-5 text-amber-400" />
                <span>Reserve Table</span>
              </button>

              <button
                onClick={onOpenAIModal}
                className="flex items-center justify-center gap-2 bg-amber-950/40 hover:bg-amber-900/50 text-amber-300 px-5 py-4 rounded-xl text-sm font-medium border border-amber-500/20 transition"
              >
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Smart Food Guide</span>
              </button>
            </div>

            {/* Trust Markers */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-zinc-800/80">
              <div className="flex items-center gap-2.5 text-zinc-300">
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                <div className="text-xs">
                  <p className="font-bold text-white">100% Halal</p>
                  <p className="text-zinc-400">Fresh Meat Daily</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-zinc-300">
                <Flame className="w-5 h-5 text-amber-500 shrink-0" />
                <div className="text-xs">
                  <p className="font-bold text-white">Charcoal Smoked</p>
                  <p className="text-zinc-400">Authentic Taste</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-zinc-300">
                <Compass className="w-5 h-5 text-blue-400 shrink-0" />
                <div className="text-xs">
                  <p className="font-bold text-white">Seaview Rooftop</p>
                  <p className="text-zinc-400">Clifton Coastal Deck</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-zinc-300">
                <Award className="w-5 h-5 text-amber-400 shrink-0" />
                <div className="text-xs">
                  <p className="font-bold text-white">4.9/5 Rating</p>
                  <p className="text-zinc-400">2,400+ Reviews</p>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column Highlights Card */}
          <div className="lg:col-span-5 relative">
            <div className="bg-gradient-to-b from-zinc-900/90 to-zinc-950/95 p-6 rounded-3xl border border-amber-500/30 shadow-2xl backdrop-blur-md space-y-5">
              
              <div className="flex justify-between items-center border-b border-zinc-800 pb-4">
                <div>
                  <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">TODAY'S KARACHI SPECIAL</span>
                  <h3 className="text-xl font-bold text-white font-serif">Shinwari Mutton Karahi</h3>
                </div>
                <div className="bg-amber-500/20 text-amber-300 text-xs font-bold px-3 py-1 rounded-full border border-amber-500/30">
                  Rs. 2,850 / kg
                </div>
              </div>

              <p className="text-xs text-zinc-300 leading-relaxed">
                Slow-cooked tender mutton in real Desi Ghee with crushed tomatoes, green chillies & fresh julienned ginger in a heavy iron wok.
              </p>

              {/* Customer Rating snippet */}
              <div className="flex items-center gap-3 bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-xs text-zinc-300">
                  <span className="font-bold text-white">"Best Karahi in Karachi!"</span> — Foodies KHI
                </p>
              </div>

              {/* Quick Branch Availability */}
              <div className="space-y-2 text-xs">
                <p className="text-zinc-400 font-medium">Available Seating Tonight:</p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-300">
                    ✓ Clifton Rooftop (Open)
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-300">
                    ✓ DHA Phase 6 Courtyard
                  </span>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
