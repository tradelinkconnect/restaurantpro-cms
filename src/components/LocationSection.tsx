import React, { useState, useEffect } from 'react';
import { 
  MapPin, 
  Phone, 
  Clock, 
  ExternalLink, 
  Compass, 
  Truck, 
  CheckCircle2, 
  XCircle, 
  Search,
  MessageCircle
} from 'lucide-react';
import { RESTAURANT_BRANCHES, DELIVERY_ZONES } from '../data/restaurantData';
import { RestaurantBranch } from '../types';
import type { WebsiteSettings } from '../types/websiteSettings';

interface LocationSectionProps {
  branches?: RestaurantBranch[];
  settings: WebsiteSettings;
}

export const LocationSection: React.FC<LocationSectionProps> = ({ branches: propBranches, settings }) => {
  const [branchList, setBranchList] = useState<RestaurantBranch[]>(propBranches || RESTAURANT_BRANCHES);
  const [activeBranchId, setActiveBranchId] = useState<string>('b1');
  const [areaSearch, setAreaSearch] = useState<string>('');
  const [selectedAreaResult, setSelectedAreaResult] = useState<any | null>(null);

  useEffect(() => {
    if (propBranches && propBranches.length > 0) {
      setBranchList(propBranches);
    } else {
      fetch('/api/branches')
        .then(r => r.json())
        .then(data => {
          if (Array.isArray(data) && data.length > 0) setBranchList(data);
        })
        .catch(() => {});
    }
  }, [propBranches]);

  const activeBranch = branchList.find(b => b.id === activeBranchId) || branchList[0] || RESTAURANT_BRANCHES[0];

  const handleAreaCheck = (areaName: string) => {
    const match = DELIVERY_ZONES.find(d => d.area.toLowerCase().includes(areaName.toLowerCase()));
    if (match) {
      setSelectedAreaResult(match);
    } else {
      setSelectedAreaResult({
        area: areaName,
        isCovered: false,
        estMinutes: 0,
        feePKR: 0,
        minOrderPKR: 0,
        assignedBranch: 'Contact Call Center'
      });
    }
  };

  return (
    <section id="locations" className="py-16 bg-zinc-950 text-white scroll-mt-20 border-t border-zinc-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center space-y-3 max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold">
            <MapPin className="w-4 h-4" />
            <span>LOCATIONS & DELIVERY ZONES</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold font-serif text-white">
            Find Us in Karachi & Delivery Coverage
          </h2>
          <p className="text-zinc-400 text-sm sm:text-base">
            {settings.address ? `Visit us at ${settings.address}.` : "View our restaurant location and delivery information."}
          </p>
        </div>

        {/* Karachi Delivery Zone Checker Tool */}
        <div className="bg-gradient-to-r from-amber-950/40 via-zinc-900 to-amber-950/40 p-6 rounded-3xl border border-amber-500/40 shadow-2xl mb-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            
            <div className="md:col-span-5 space-y-2">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-amber-400 animate-bounce" /> INSTANT DELIVERY CHECKER
              </span>
              <h3 className="text-xl font-bold font-serif text-white">Check Your Karachi Neighborhood</h3>
              <p className="text-xs text-zinc-300">
                Enter your area (e.g. Clifton, PECHS, Gulshan, DHA) to see if we deliver to your doorstep!
              </p>
            </div>

            <div className="md:col-span-7 space-y-3">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    placeholder="e.g. Clifton, PECHS, Gulshan, DHA Phase 5..."
                    value={areaSearch}
                    onChange={(e) => {
                      setAreaSearch(e.target.value);
                      if (e.target.value.trim().length >= 2) {
                        handleAreaCheck(e.target.value);
                      } else {
                        setSelectedAreaResult(null);
                      }
                    }}
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white"
                  />
                </div>
              </div>

              {/* Sample Area Badges */}
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="text-zinc-400 font-medium">Quick Select:</span>
                {['Clifton', 'DHA', 'PECHS', 'Gulshan', 'North Nazimabad'].map((a) => (
                  <button
                    key={a}
                    onClick={() => {
                      setAreaSearch(a);
                      handleAreaCheck(a);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-amber-300 border border-zinc-800 text-[11px] font-medium"
                  >
                    {a}
                  </button>
                ))}
              </div>

              {/* Result Feedback */}
              {selectedAreaResult && (
                <div className={`p-4 rounded-2xl border transition animate-in fade-in duration-200 ${
                  selectedAreaResult.isCovered
                    ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-100'
                    : 'bg-red-950/60 border-red-500/50 text-red-100'
                }`}>
                  {selectedAreaResult.isCovered ? (
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                      <div className="flex items-center gap-2.5">
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                        <div>
                          <p className="text-xs font-bold text-white">We Deliver to {selectedAreaResult.area}!</p>
                          <p className="text-[11px] text-emerald-200">Hub: {selectedAreaResult.assignedBranch}</p>
                        </div>
                      </div>
                      <div className="flex gap-4 text-xs font-semibold">
                        <div>
                          <span className="text-emerald-300 block text-[10px]">EST TIME</span>
                          <span>~{selectedAreaResult.estMinutes} Mins</span>
                        </div>
                        <div>
                          <span className="text-emerald-300 block text-[10px]">DELIVERY FEE</span>
                          <span>Rs. {selectedAreaResult.feePKR}</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2.5 text-xs">
                      <XCircle className="w-5 h-5 text-red-400 shrink-0" />
                      <div>
                        <p className="font-bold text-white">Area Outside Standard Rider Radius</p>
                        <p className="text-zinc-300 text-[11px]">Please call our helpline +92 21 3584 9901 for special long-distance rider dispatch.</p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Branch Locations Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column Branch Selector List */}
          <div className="lg:col-span-5 space-y-4">
            <h3 className="text-base font-bold text-amber-400 uppercase tracking-wider">Our Karachi Outlets</h3>

            {branchList.map((b) => {
              const isActive = b.id === activeBranchId;
              return (
                <div
                  key={b.id}
                  onClick={() => setActiveBranchId(b.id)}
                  className={`p-5 rounded-2xl border cursor-pointer transition-all duration-300 ${
                    isActive
                      ? 'bg-amber-950/40 border-amber-500 text-white shadow-xl shadow-amber-950/40'
                      : 'bg-zinc-900/70 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold text-amber-400 uppercase">{b.area}</span>
                    <span className="text-[10px] bg-zinc-950 px-2 py-0.5 rounded-full border border-amber-500/20 text-zinc-300">
                      {b.hours}
                    </span>
                  </div>

                  <h4 className="text-lg font-bold font-serif text-white mb-1">{b.name}</h4>
                  <p className="text-xs text-zinc-300 leading-relaxed mb-3">{b.address}</p>

                  <div className="flex flex-wrap gap-2 pt-2 border-t border-zinc-800/80">
                    <a
                      href={`tel:${b.phone}`}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-[11px] bg-zinc-950 hover:bg-zinc-800 text-amber-300 px-2.5 py-1 rounded-lg border border-amber-500/30"
                    >
                      <Phone className="w-3 h-3 text-amber-400" />
                      <span>{b.phone}</span>
                    </a>

                    <a
                      href={`https://wa.me/${b.whatsapp.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-[11px] bg-emerald-950 hover:bg-emerald-900 text-emerald-300 px-2.5 py-1 rounded-lg border border-emerald-500/30"
                    >
                      <MessageCircle className="w-3 h-3 text-emerald-400" />
                      <span>WhatsApp</span>
                    </a>

                    <a
                      href={b.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-[11px] bg-zinc-950 hover:bg-zinc-800 text-zinc-300 px-2.5 py-1 rounded-lg border border-zinc-800"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Maps</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column Embedded Map & Active Branch Showcase */}
          <div className="lg:col-span-7 bg-zinc-900/90 rounded-3xl border border-amber-900/40 p-6 space-y-5 shadow-2xl">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
              <div>
                <span className="text-xs font-bold text-amber-400">SELECTED OUTLET MAP</span>
                <h3 className="text-xl font-bold font-serif text-white">{activeBranch.name}</h3>
              </div>

              <a
                href={activeBranch.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-amber-500 text-zinc-950 font-bold px-3 py-1.5 rounded-xl text-xs hover:bg-amber-400 transition"
              >
                <span>Navigate on Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Interactive Map Embed Container */}
            <div className="relative h-72 sm:h-80 rounded-2xl overflow-hidden border border-zinc-800 shadow-inner bg-zinc-950">
              <iframe
                title={activeBranch.name}
                src={activeBranch.mapEmbedUrl}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen={false}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            {/* Features & Seating Badges */}
            <div className="space-y-3 pt-2">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Branch Amenities:</span>
              <div className="flex flex-wrap gap-2">
                {activeBranch.features.map((feat) => (
                  <span
                    key={feat}
                    className="px-3 py-1 rounded-xl bg-amber-950/40 text-amber-300 border border-amber-500/30 text-xs font-medium"
                  >
                    ✦ {feat}
                  </span>
                ))}
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
