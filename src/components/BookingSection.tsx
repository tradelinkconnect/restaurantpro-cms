import React, { useState } from 'react';
import { 
  CalendarCheck, 
  Users, 
  MapPin, 
  Clock, 
  Compass, 
  Sparkles, 
  CheckCircle2, 
  Search, 
  Copy, 
  X,
  Phone,
  Mail,
  AlertCircle
} from 'lucide-react';
import { Reservation } from '../types';

interface BookingSectionProps {
  onReservationCreated?: (reservation: Reservation) => void;
}

export const BookingSection: React.FC<BookingSectionProps> = ({ onReservationCreated }) => {
  const [branch, setBranch] = useState('Clifton Seaview Rooftop');
  const [seating, setSeating] = useState('Rooftop Ocean Breeze');
  const [guests, setGuests] = useState<number>(4);
  const [date, setDate] = useState<string>('2026-08-05');
  const [time, setTime] = useState<string>('20:00');
  const [occasion, setOccasion] = useState('Family Dinner');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdReservation, setCreatedReservation] = useState<Reservation | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Lookup state
  const [lookupOpen, setLookupOpen] = useState(false);
  const [lookupCode, setLookupCode] = useState('');
  const [foundReservation, setFoundReservation] = useState<Reservation | null>(null);
  const [lookupError, setLookupError] = useState('');

  const seatingOptionsMap: Record<string, string[]> = {
    'Clifton Seaview Rooftop': ['Rooftop Ocean Breeze', 'VIP Air-Conditioned Glass Deck', 'Private Family Gazebo'],
    'DHA Phase 6 Courtyard': ['Outdoor Garden Courtyard', 'Main Dining Hall', 'Executive Boardroom'],
    'Sindhi Muslim Society Branch': ['Indoor Air-Conditioned Family Hall', 'Couples Cozy Corner']
  };

  const handleBranchChange = (newBranch: string) => {
    setBranch(newBranch);
    const options = seatingOptionsMap[newBranch] || ['Indoor Dining'];
    setSeating(options[0]);
  };

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !date || !time) {
      alert('Please fill in required fields: Name, Phone Number, Date and Time.');
      return;
    }

    setIsSubmitting(true);

    const payload = {
      name,
      email,
      phone,
      guests,
      date,
      time,
      branch,
      seating,
      occasion,
      specialRequests
    };

    try {
      const response = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();

      if (data.success && data.reservation) {
        setCreatedReservation(data.reservation);
        if (onReservationCreated) onReservationCreated(data.reservation);
      } else {
        // Fallback local creation
        const randomRef = `KHI-${Math.floor(1000 + Math.random() * 9000)}`;
        const localRes: Reservation = {
          id: `res-${Date.now()}`,
          refCode: randomRef,
          name,
          email,
          phone,
          guests,
          date,
          time,
          branch,
          seating,
          occasion,
          specialRequests,
          status: 'Confirmed',
          createdAt: new Date().toISOString()
        };
        setCreatedReservation(localRes);
      }
    } catch (err) {
      // Offline fallback
      const randomRef = `KHI-${Math.floor(1000 + Math.random() * 9000)}`;
      const localRes: Reservation = {
        id: `res-${Date.now()}`,
        refCode: randomRef,
        name,
        email,
        phone,
        guests,
        date,
        time,
        branch,
        seating,
        occasion,
        specialRequests,
        status: 'Confirmed',
        createdAt: new Date().toISOString()
      };
      setCreatedReservation(localRes);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyCode = () => {
    if (createdReservation) {
      navigator.clipboard.writeText(createdReservation.refCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2500);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    setFoundReservation(null);

    if (!lookupCode.trim()) return;

    try {
      const res = await fetch('/api/reservations');
      const list: Reservation[] = await res.json();
      const match = list.find(r => r.refCode.toUpperCase() === lookupCode.trim().toUpperCase() || r.phone.includes(lookupCode.trim()));
      
      if (match) {
        setFoundReservation(match);
      } else {
        setLookupError('No reservation found matching code: ' + lookupCode);
      }
    } catch (err) {
      setLookupError('Unable to search reservation right now.');
    }
  };

  const handleCancelReservation = async (refCode: string) => {
    if (!confirm(`Are you sure you want to cancel reservation ${refCode}?`)) return;

    try {
      await fetch(`/api/reservations/${refCode}`, { method: 'DELETE' });
      if (foundReservation) {
        setFoundReservation({ ...foundReservation, status: 'Cancelled' });
      }
      if (createdReservation && createdReservation.refCode === refCode) {
        setCreatedReservation({ ...createdReservation, status: 'Cancelled' });
      }
      alert('Reservation cancelled successfully.');
    } catch (err) {
      alert('Cancelled reservation locally.');
    }
  };

  return (
    <section id="booking" className="py-16 bg-zinc-950 text-white scroll-mt-20 border-t border-zinc-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center space-y-3 max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold">
            <CalendarCheck className="w-4 h-4" />
            <span>ONLINE TABLE RESERVATION</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold font-serif text-white">
            Book Your Table at Kolachi
          </h2>
          <p className="text-zinc-400 text-sm sm:text-base">
            Reserve indoor VIP halls, open-air garden courtyards, or our famous Clifton Seaview ocean breeze rooftop. Instant confirmation with reference code.
          </p>

          <div className="pt-2">
            <button
              onClick={() => setLookupOpen(true)}
              className="inline-flex items-center gap-2 text-xs text-amber-300 bg-zinc-900 hover:bg-zinc-800 px-4 py-2 rounded-xl border border-amber-500/30 font-medium transition"
            >
              <Search className="w-3.5 h-3.5 text-amber-400" />
              <span>Already have a reservation? Lookup or Cancel Booking</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Main Booking Form */}
          <div className="lg:col-span-8 bg-zinc-900/90 p-6 sm:p-8 rounded-3xl border border-amber-900/40 shadow-2xl space-y-6">
            
            <form onSubmit={handleSubmitBooking} className="space-y-6">
              
              {/* Step 1: Branch & Seating Zone */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2 border-b border-zinc-800 pb-2">
                  <MapPin className="w-4 h-4 text-amber-400" /> 1. Choose Karachi Branch & Seating Zone
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {Object.keys(seatingOptionsMap).map((bName) => (
                    <div
                      key={bName}
                      onClick={() => handleBranchChange(bName)}
                      className={`p-4 rounded-2xl border cursor-pointer transition flex flex-col justify-between ${
                        branch === bName
                          ? 'bg-amber-950/40 border-amber-500 text-white shadow-lg'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                      }`}
                    >
                      <span className="text-xs font-bold text-amber-400 mb-1">{bName.split(' ')[0]}</span>
                      <p className="text-sm font-bold text-white leading-tight">{bName}</p>
                    </div>
                  ))}
                </div>

                {/* Seating Type Radio */}
                <div className="space-y-2 pt-2">
                  <label className="text-xs font-semibold text-zinc-300">Seating Atmosphere:</label>
                  <div className="flex flex-wrap gap-2">
                    {(seatingOptionsMap[branch] || []).map((sOpt) => (
                      <button
                        key={sOpt}
                        type="button"
                        onClick={() => setSeating(sOpt)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                          seating === sOpt
                            ? 'bg-amber-600 text-white border-amber-400'
                            : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        {sOpt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Step 2: Date, Time & Party Size */}
              <div className="space-y-4 pt-2">
                <h3 className="text-sm font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2 border-b border-zinc-800 pb-2">
                  <Clock className="w-4 h-4 text-amber-400" /> 2. Date, Time & Guests
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Guests */}
                  <div>
                    <label className="text-xs font-semibold text-zinc-300 block mb-1">Number of Guests:</label>
                    <div className="relative">
                      <Users className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
                      <select
                        value={guests}
                        onChange={(e) => setGuests(Number(e.target.value))}
                        className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20].map((num) => (
                          <option key={num} value={num}>{num} {num === 1 ? 'Guest' : 'Guests'}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Date */}
                  <div>
                    <label className="text-xs font-semibold text-zinc-300 block mb-1">Reservation Date:</label>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded-xl px-3.5 py-2 text-xs text-white"
                    />
                  </div>

                  {/* Time slot */}
                  <div>
                    <label className="text-xs font-semibold text-zinc-300 block mb-1">Time Slot:</label>
                    <select
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-xs text-white"
                    >
                      <option value="12:30">12:30 PM (Lunch)</option>
                      <option value="14:00">02:00 PM (Lunch)</option>
                      <option value="17:00">05:00 PM (High Tea)</option>
                      <option value="19:30">07:30 PM (Early Dinner)</option>
                      <option value="20:30">08:30 PM (Prime Dinner)</option>
                      <option value="21:30">09:30 PM (Late Dinner)</option>
                      <option value="23:00">11:00 PM (Night BBQ)</option>
                    </select>
                  </div>
                </div>

                {/* Occasion */}
                <div>
                  <label className="text-xs font-semibold text-zinc-300 block mb-1">Special Occasion:</label>
                  <div className="flex flex-wrap gap-2">
                    {['Family Dinner', 'Birthday Party', 'Anniversary', 'Corporate Event', 'Casual Dining'].map((occ) => (
                      <button
                        key={occ}
                        type="button"
                        onClick={() => setOccasion(occ)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                          occasion === occ
                            ? 'bg-amber-500 text-zinc-950 border-amber-400 font-bold'
                            : 'bg-zinc-950 text-zinc-400 border-zinc-800'
                        }`}
                      >
                        {occ}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Step 3: Contact Information */}
              <div className="space-y-4 pt-2">
                <h3 className="text-sm font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2 border-b border-zinc-800 pb-2">
                  <Phone className="w-4 h-4 text-amber-400" /> 3. Guest Contact Details
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-zinc-300 block mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Tariq Mansoor"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-zinc-300 block mb-1">WhatsApp / Phone Number *</label>
                    <input
                      type="tel"
                      required
                      placeholder="+92 300 1234567"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-xs text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-300 block mb-1">Email Address (Optional)</label>
                  <input
                    type="email"
                    placeholder="tariq@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-300 block mb-1">Special Requests / Seating Notes</label>
                  <textarea
                    rows={2}
                    placeholder="e.g. High chair for baby, ocean view table edge, birthday candle setup..."
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded-xl p-3 text-xs text-white"
                  />
                </div>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-amber-500 via-orange-600 to-red-600 hover:from-amber-400 hover:to-red-500 text-zinc-950 font-extrabold py-4 rounded-2xl text-base transition shadow-xl shadow-amber-950/50 flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <span>Reserving Table...</span>
                ) : (
                  <>
                    <CalendarCheck className="w-5 h-5 text-zinc-950" />
                    <span>Confirm Table Reservation</span>
                  </>
                )}
              </button>

            </form>

          </div>

          {/* Right Column: Policies & Rooftop Preview */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Booking Features Card */}
            <div className="bg-zinc-900/80 p-6 rounded-3xl border border-amber-900/30 space-y-4">
              <h3 className="text-base font-bold text-white font-serif flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" /> Dining Reservation Privileges
              </h3>

              <ul className="space-y-3 text-xs text-zinc-300">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span><strong>Zero Booking Fee:</strong> Reservations are 100% complimentary with no advance deposit.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span><strong>Table Hold Window:</strong> Reserved tables are held for 15 minutes past scheduled arrival time.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span><strong>Family Gazebos:</strong> Dedicated private family areas available at Clifton Seaview branch upon request.</span>
                </li>
              </ul>
            </div>

            {/* Direct Phone Assistance */}
            <div className="bg-gradient-to-br from-amber-950/40 to-zinc-900 p-6 rounded-3xl border border-amber-500/30 text-center space-y-3">
              <Phone className="w-8 h-8 text-amber-400 mx-auto" />
              <h4 className="text-sm font-bold text-white">Need Large Party or Event Booking?</h4>
              <p className="text-xs text-zinc-300">For groups over 20 people or wedding banquets, call our manager directly:</p>
              <a
                href="tel:+922135849901"
                className="inline-block bg-amber-500 text-zinc-950 font-extrabold px-4 py-2 rounded-xl text-xs hover:bg-amber-400 transition"
              >
                Call +92 21 3584 9901
              </a>
            </div>

          </div>

        </div>

      </div>

      {/* Confirmation Modal */}
      {createdReservation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/90 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-zinc-900 border border-amber-500/50 rounded-3xl max-w-md w-full p-6 text-white space-y-5 relative shadow-2xl">
            <button
              onClick={() => setCreatedReservation(null)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-2">
              <div className="w-14 h-14 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/30">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold font-serif text-white">Table Reserved!</h3>
              <p className="text-xs text-zinc-400">Your reservation has been confirmed at Kolachi Flame Karachi.</p>
            </div>

            {/* Ref Code Highlight Box */}
            <div className="bg-zinc-950 p-4 rounded-2xl border border-amber-500/40 text-center space-y-1">
              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest">RESERVATION REFERENCE CODE</span>
              <div className="flex items-center justify-center gap-3">
                <span className="text-2xl font-extrabold font-mono text-amber-400 tracking-wider">
                  {createdReservation.refCode}
                </span>
                <button
                  onClick={handleCopyCode}
                  className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-amber-300 transition text-xs flex items-center gap-1"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedCode ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {/* Summary Details */}
            <div className="space-y-2 text-xs bg-zinc-950/60 p-4 rounded-2xl border border-zinc-800">
              <div className="flex justify-between py-1 border-b border-zinc-800">
                <span className="text-zinc-400">Guest Name:</span>
                <span className="font-bold text-white">{createdReservation.name}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-zinc-800">
                <span className="text-zinc-400">Branch:</span>
                <span className="font-bold text-amber-300">{createdReservation.branch}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-zinc-800">
                <span className="text-zinc-400">Seating Atmosphere:</span>
                <span className="font-bold text-white">{createdReservation.seating}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-zinc-800">
                <span className="text-zinc-400">Date & Time:</span>
                <span className="font-bold text-white">{createdReservation.date} at {createdReservation.time}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-zinc-400">Party Size:</span>
                <span className="font-bold text-white">{createdReservation.guests} Guests</span>
              </div>
            </div>

            <button
              onClick={() => setCreatedReservation(null)}
              className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold py-3 rounded-xl text-sm transition"
            >
              Done & Save Code
            </button>
          </div>
        </div>
      )}

      {/* Lookup Drawer Modal */}
      {lookupOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/90 backdrop-blur-md">
          <div className="bg-zinc-900 border border-amber-500/40 rounded-3xl max-w-md w-full p-6 text-white space-y-4 relative shadow-2xl">
            <button
              onClick={() => {
                setLookupOpen(false);
                setFoundReservation(null);
                setLookupError('');
              }}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold font-serif text-white flex items-center gap-2">
              <Search className="w-5 h-5 text-amber-400" /> Lookup Reservation
            </h3>
            <p className="text-xs text-zinc-400">Enter your Reference Code (e.g. KHI-8921) or phone number to check status.</p>

            <form onSubmit={handleLookup} className="flex gap-2">
              <input
                type="text"
                placeholder="Enter KHI-XXXX or phone..."
                value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value)}
                className="flex-1 bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-xs text-white"
              />
              <button
                type="submit"
                className="bg-amber-500 text-zinc-950 font-bold px-4 py-2.5 rounded-xl text-xs hover:bg-amber-400"
              >
                Search
              </button>
            </form>

            {lookupError && (
              <p className="text-xs text-red-400 bg-red-950/40 p-3 rounded-xl border border-red-500/30">
                {lookupError}
              </p>
            )}

            {foundReservation && (
              <div className="bg-zinc-950 p-4 rounded-2xl border border-amber-500/40 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-mono font-bold text-amber-400">{foundReservation.refCode}</span>
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${foundReservation.status === 'Confirmed' ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30' : 'bg-red-950 text-red-400 border border-red-500/30'}`}>
                    {foundReservation.status}
                  </span>
                </div>

                <div className="text-xs text-zinc-300 space-y-1">
                  <p><strong>Name:</strong> {foundReservation.name}</p>
                  <p><strong>Branch:</strong> {foundReservation.branch}</p>
                  <p><strong>Date & Time:</strong> {foundReservation.date} @ {foundReservation.time}</p>
                  <p><strong>Guests:</strong> {foundReservation.guests} People ({foundReservation.seating})</p>
                </div>

                {foundReservation.status === 'Confirmed' && (
                  <button
                    onClick={() => handleCancelReservation(foundReservation.refCode)}
                    className="w-full bg-red-900/40 hover:bg-red-900/60 text-red-300 border border-red-500/30 py-2 rounded-xl text-xs font-semibold transition"
                  >
                    Cancel Booking
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

    </section>
  );
};
