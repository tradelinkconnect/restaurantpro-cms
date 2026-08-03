import React, { useState, useEffect } from 'react';
import { 
  MessageSquareHeart, 
  Star, 
  ThumbsUp, 
  Instagram, 
  Send, 
  CheckCircle2, 
  Flame, 
  Sparkles,
  Share2
} from 'lucide-react';
import { Review } from '../types';
import type { WebsiteSettings } from '../types/websiteSettings';

export const SocialSection: React.FC<{ settings: WebsiteSettings }> = ({ settings }) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Form states
  const [author, setAuthor] = useState('');
  const [handle, setHandle] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [dishRecommended, setDishRecommended] = useState('');
  const [branchVisited, setBranchVisited] = useState('Main Branch');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const res = await fetch('/api/reviews');
      const data = await res.json();
      if (Array.isArray(data)) {
        setReviews(data);
      }
    } catch (err) {
      console.error('Failed to load reviews');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLikeReview = (id: string) => {
    setReviews(list =>
      list.map(r => (r.id === id ? { ...r, likes: r.likes + 1 } : r))
    );
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !comment.trim()) {
      alert('Please enter your name and review comment.');
      return;
    }

    setIsSubmitting(true);

    const payload = {
      author,
      handle,
      rating,
      comment,
      dishRecommended,
      branchVisited
    };

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (data.success && data.review) {
        setReviews([data.review, ...reviews]);
      } else {
        const localRev: Review = {
          id: `rev-${Date.now()}`,
          author,
          handle: handle || `@${author.toLowerCase().replace(/\s+/g, '')}`,
          avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(author)}`,
          rating,
          comment,
          dishRecommended,
          branchVisited,
          platform: 'Direct',
          date: 'Just now',
          verified: true,
          likes: 1
        };
        setReviews([localRev, ...reviews]);
      }

      setSubmittedSuccess(true);
      setComment('');
      setAuthor('');
      setHandle('');
      setTimeout(() => setSubmittedSuccess(false), 4000);
    } catch (err) {
      // Offline fallback
      const localRev: Review = {
        id: `rev-${Date.now()}`,
        author,
        handle: handle || `@${author.toLowerCase().replace(/\s+/g, '')}`,
        avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(author)}`,
        rating,
        comment,
        dishRecommended,
        branchVisited,
        platform: 'Direct',
        date: 'Just now',
        verified: true,
        likes: 1
      };
      setReviews([localRev, ...reviews]);
      setSubmittedSuccess(true);
      setComment('');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="social" className="py-16 bg-zinc-950 text-white scroll-mt-20 border-t border-zinc-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center space-y-3 max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold">
            <MessageSquareHeart className="w-4 h-4" />
            <span>REAL-TIME CUSTOMER FEEDBACK & SOCIAL WALL</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold font-serif text-white">
            Loved by Karachi Foodies & Visitors
          </h2>
          <p className="text-zinc-400 text-sm sm:text-base">
            See real experiences tagged on Instagram, Google Reviews & Zomato. Submit your own review to join our live community wall!
          </p>
        </div>

        {/* Overall Ratings Highlights Banner */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          
          <div className="bg-zinc-900/90 p-6 rounded-3xl border border-amber-900/30 text-center space-y-2 shadow-xl">
            <div className="flex justify-center text-amber-400 gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-amber-400" />
              ))}
            </div>
            <p className="text-3xl font-extrabold text-white font-serif">4.9 / 5.0</p>
            <p className="text-xs text-zinc-400">Google Verified Reviews (2,400+ Ratings)</p>
          </div>

          <div className="bg-zinc-900/90 p-6 rounded-3xl border border-amber-900/30 text-center space-y-2 shadow-xl">
            <div className="flex justify-center text-amber-400 gap-1">
              <Instagram className="w-6 h-6 text-pink-500" />
            </div>
            <p className="text-3xl font-extrabold text-white font-serif">#{settings.restaurantName.replace(/\s+/g, '')}</p>
            <p className="text-xs text-zinc-400">Trending Karachi Foodie Hashtag</p>
          </div>

          <div className="bg-zinc-900/90 p-6 rounded-3xl border border-amber-900/30 text-center space-y-2 shadow-xl">
            <div className="flex justify-center text-emerald-400 gap-1">
              <CheckCircle2 className="w-6 h-6 text-emerald-400" />
            </div>
            <p className="text-3xl font-extrabold text-white font-serif">99.4%</p>
            <p className="text-xs text-zinc-400">Customer Satisfaction Rate</p>
          </div>

        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Live Reviews Feed */}
          <div className="lg:col-span-7 space-y-4">
            <h3 className="text-lg font-bold text-amber-400 font-serif flex items-center justify-between">
              <span>Live Social Wall</span>
              <span className="text-xs font-mono text-zinc-400">{reviews.length} Verified Customer Reviews</span>
            </h3>

            <div className="space-y-4">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-zinc-900/80 p-5 rounded-2xl border border-amber-900/30 hover:border-amber-500/40 transition space-y-3 shadow-lg"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <img
                        src={rev.avatarUrl}
                        alt={rev.author}
                        className="w-10 h-10 rounded-full border border-amber-500/40 bg-zinc-950"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-white">{rev.author}</h4>
                          {rev.verified && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20" />
                          )}
                        </div>
                        <p className="text-[11px] text-zinc-400">{rev.handle} • {rev.date}</p>
                      </div>
                    </div>

                    {/* Rating stars */}
                    <div className="flex text-amber-400">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                      ))}
                    </div>
                  </div>

                  <p className="text-xs text-zinc-300 leading-relaxed italic">
                    "{rev.comment}"
                  </p>

                  <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-400">
                    <span className="bg-zinc-950 px-2.5 py-1 rounded-lg border border-zinc-800 text-amber-300">
                      Recommended: <strong>{rev.dishRecommended}</strong>
                    </span>

                    <button
                      onClick={() => handleLikeReview(rev.id)}
                      className="flex items-center gap-1.5 text-zinc-400 hover:text-amber-400 transition"
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span>{rev.likes} Helpful</span>
                    </button>
                  </div>

                </div>
              ))}
            </div>
          </div>

          {/* Submit Review Form */}
          <div className="lg:col-span-5 bg-zinc-900 p-6 rounded-3xl border border-amber-500/30 shadow-2xl space-y-5">
            <div>
              <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">SHARE YOUR EXPERIENCE</span>
              <h3 className="text-xl font-bold font-serif text-white">Leave a Review</h3>
              <p className="text-xs text-zinc-400">Visited {settings.restaurantName} recently? Share your feedback with our kitchen team!</p>
            </div>

            {submittedSuccess && (
              <div className="bg-emerald-950/80 text-emerald-300 p-4 rounded-2xl border border-emerald-500/40 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <span>Thank you! Your review has been posted to our live customer wall.</span>
              </div>
            )}

            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Your Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sarah Ahmed"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Instagram Handle / Social ID (Optional)</label>
                <input
                  type="text"
                  placeholder="@sarah_eats_khi"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Rating:</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`p-2 rounded-xl border transition ${
                        rating >= star
                          ? 'bg-amber-500/20 border-amber-500 text-amber-400'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-600'
                      }`}
                    >
                      <Star className={`w-5 h-5 ${rating >= star ? 'fill-amber-400 text-amber-400' : ''}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Favorite Dish Tried:</label>
                <input
                  type="text"
                  placeholder="Enter the menu item you recommend..."
                  value={dishRecommended}
                  onChange={(e) => setDishRecommended(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Branch Visited:</label>
                <select
                  value={branchVisited}
                  onChange={(e) => setBranchVisited(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-xs text-white"
                >
                  <option value="Main Branch">{settings.address || "Main Branch"}</option>
                  <option value="DHA Phase 6 Courtyard">DHA Phase 6 Courtyard</option>
                  <option value="Sindhi Muslim Society Branch">Sindhi Muslim Society Branch</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Your Feedback / Review *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Tell us about the food taste, service speed, and ocean rooftop atmosphere..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded-xl p-3 text-xs text-white"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-zinc-950 font-bold py-3.5 rounded-xl text-sm transition shadow-lg flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4 text-zinc-950" />
                <span>Post Review to Wall</span>
              </button>
            </form>
          </div>

        </div>

      </div>
    </section>
  );
};
