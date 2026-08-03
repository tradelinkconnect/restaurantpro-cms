import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { MENU_ITEMS, RESTAURANT_BRANCHES, GALLERY_ITEMS } from './src/data/restaurantData';
import { MenuItem, RestaurantBranch, GalleryItem, Reservation, Review } from './src/types';

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory server stores initialized from default dataset
let menuItemsStore: MenuItem[] = [...MENU_ITEMS];
let branchesStore: RestaurantBranch[] = [...RESTAURANT_BRANCHES];
let galleryStore: GalleryItem[] = [...GALLERY_ITEMS];

let reservationsStore: Reservation[] = [
  {
    id: 'res-101',
    refCode: 'KHI-8921',
    name: 'Tariq Mansoor',
    email: 'tariq@example.com',
    phone: '+92 300 1234567',
    guests: 4,
    date: '2026-08-05',
    time: '20:00',
    branch: 'Clifton Seaview Rooftop',
    seating: 'Rooftop Ocean Breeze',
    occasion: 'Family Dinner',
    specialRequests: 'Rooftop view table near balcony edge if possible.',
    status: 'Confirmed',
    createdAt: new Date().toISOString()
  },
  {
    id: 'res-102',
    refCode: 'KHI-4029',
    name: 'Anum Siddiqui',
    email: 'anum@example.com',
    phone: '+92 333 9876543',
    guests: 2,
    date: '2026-08-03',
    time: '21:30',
    branch: 'DHA Phase 6 Courtyard',
    seating: 'Indoor VIP Hall',
    occasion: 'Anniversary',
    specialRequests: 'Cake candle presentation after barbecue course.',
    status: 'Confirmed',
    createdAt: new Date().toISOString()
  }
];

let reviewsStore: Review[] = [
  {
    id: 'rev-1',
    author: 'Hamza Khan',
    handle: '@hamzakhan_foodie',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    rating: 5,
    comment: 'The Mutton Karahi in Desi Ghee at Clifton branch with the ocean breeze is unbeatable! Piping hot garlic naan and the Karak Chai rounded off the night perfectly.',
    dishRecommended: 'Shinwari Mutton Karahi',
    branchVisited: 'Clifton Seaview Rooftop',
    platform: 'Instagram',
    date: '2 hours ago',
    verified: true,
    likes: 42
  },
  {
    id: 'rev-2',
    author: 'Dr. Ayesha Alvi',
    handle: '@ayesha_alvi_khi',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80',
    rating: 5,
    comment: 'Booked a table for 10 for my parents anniversary. The rooftop seating atmosphere was mesmerizing and the service was 10/10. Must try the Malai Boti and Shahi Tukda!',
    dishRecommended: 'Reshmi Malai Boti & Shahi Tukda',
    branchVisited: 'Clifton Seaview Rooftop',
    platform: 'Google',
    date: '1 day ago',
    verified: true,
    likes: 89
  },
  {
    id: 'rev-3',
    author: 'Bilal Farooq',
    handle: '@bilaleats_pk',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    rating: 5,
    comment: 'Best Chicken Biryani in DHA! Potato was perfectly soft, masala was fragrant without being overwhelmingly oily. Will definitely return with family.',
    dishRecommended: 'Karachi Special Chicken Biryani',
    branchVisited: 'DHA Phase 6 Courtyard',
    platform: 'Zomato',
    date: '3 days ago',
    verified: true,
    likes: 31
  }
];

// Initialize Gemini SDK lazily if key is available
let aiClient: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key) {
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });
    }
  }
  return aiClient;
}

// Health Check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', application: 'RestaurantPro' });
});

type AssistantMenuItem = {
  name: string;
  category?: string;
  price?: number;
  description?: string;
  spiceLevel?: number;
  vegetarian?: boolean;
  tags?: string[];
};

function safeAssistantContext(input: any) {
  const menuItems: AssistantMenuItem[] = Array.isArray(input?.menuItems)
    ? input.menuItems.slice(0, 60).map((item: any) => ({
        name: String(item?.name || '').slice(0, 120),
        category: String(item?.category || '').slice(0, 80),
        price: Number(item?.price || 0),
        description: String(item?.description || '').slice(0, 300),
        spiceLevel: Number(item?.spiceLevel || 0),
        vegetarian: Boolean(item?.vegetarian),
        tags: Array.isArray(item?.tags) ? item.tags.slice(0, 8).map((tag: any) => String(tag).slice(0, 40)) : [],
      })).filter((item: AssistantMenuItem) => item.name)
    : [];

  return {
    restaurantName: String(input?.restaurantName || 'the restaurant').slice(0, 120),
    tagline: String(input?.tagline || '').slice(0, 200),
    description: String(input?.description || '').slice(0, 700),
    address: String(input?.address || '').slice(0, 300),
    openingHours: String(input?.openingHours || '').slice(0, 200),
    currency: String(input?.currency || 'PKR').slice(0, 10),
    assistantName: String(input?.assistantName || 'Restaurant Assistant').slice(0, 80),
    tone: String(input?.tone || 'Warm, concise and helpful').slice(0, 200),
    maxRecommendations: Math.max(1, Math.min(8, Number(input?.maxRecommendations || 4))),
    useLiveMenu: input?.useLiveMenu !== false,
    fallbackMessage: String(input?.fallbackMessage || 'Please explore our current menu for available choices.').slice(0, 500),
    menuItems,
  };
}

// AI assistant uses the current CMS identity and live menu supplied by the public app.
app.post('/api/ai-assistant', async (req, res) => {
  try {
    const prompt = String(req.body?.prompt || '').trim().slice(0, 1200);
    if (!prompt) return res.status(400).json({ error: 'A question is required.' });

    const preferences = req.body?.preferences || {};
    const context = safeAssistantContext(req.body?.restaurantContext);
    const allowedNames = context.menuItems.map(item => item.name);
    const suggestions = allowedNames.slice(0, context.maxRecommendations);
    const ai = getGeminiClient();

    if (!ai) {
      const availableText = suggestions.length
        ? ` Current recommendations: ${suggestions.join(', ')}.`
        : ' Please explore the current menu for available dishes.';
      return res.json({
        answer: `${context.fallbackMessage}${availableText}`,
        suggestedDishes: suggestions,
      });
    }

    const menuJson = context.useLiveMenu ? JSON.stringify(context.menuItems) : '[]';
    const systemInstruction = `You are ${context.assistantName}, the official menu assistant for ${context.restaurantName}.
Restaurant tagline: ${context.tagline}
Restaurant description: ${context.description}
Address: ${context.address}
Opening hours: ${context.openingHours}
Currency: ${context.currency}
Tone: ${context.tone}

LIVE AVAILABLE MENU JSON:
${menuJson}

Rules:
1. Never invent a restaurant name, branch, menu item, price, offer or ingredient.
2. When live-menu mode is enabled, recommend only item names present in LIVE AVAILABLE MENU JSON.
3. Recommend at most ${context.maxRecommendations} items.
4. Clearly say when the menu does not contain enough information.
5. Do not claim an order or reservation has been completed.
6. Keep the response concise and useful.`;

    const userPrompt = `Guest question: ${JSON.stringify(prompt)}\nPreferences: ${JSON.stringify(preferences)}`;
    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: userPrompt,
      config: { systemInstruction, temperature: 0.45 },
    });

    const text = response.text || context.fallbackMessage;
    // Suggested buttons are constrained to real menu names even when the model writes free text.
    const mentioned = allowedNames.filter(name => text.toLowerCase().includes(name.toLowerCase())).slice(0, context.maxRecommendations);
    res.json({ answer: text, suggestedDishes: mentioned.length ? mentioned : suggestions });
  } catch (error) {
    console.error('Error calling AI assistant:', error);
    const context = safeAssistantContext(req.body?.restaurantContext);
    res.status(500).json({ answer: context.fallbackMessage, suggestedDishes: context.menuItems.slice(0, context.maxRecommendations).map(item => item.name) });
  }
});

// ================= MENU API (CRUD) =================
app.get('/api/menu', (req, res) => {
  res.json(menuItemsStore);
});

app.post('/api/menu', (req, res) => {
  const newItem: MenuItem = {
    id: `m-${Date.now()}`,
    name: req.body.name || 'New Karachi Dish',
    urduName: req.body.urduName || '',
    category: req.body.category || 'karahi-handi',
    price: Number(req.body.price) || 1200,
    description: req.body.description || 'Freshly prepared specialty dish.',
    image: req.body.image || 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=600&q=80',
    spiceLevel: Number(req.body.spiceLevel) as 0 | 1 | 2 | 3 ?? 2,
    isHalal: req.body.isHalal ?? true,
    isChefSpecial: Boolean(req.body.isChefSpecial),
    isVegetarian: Boolean(req.body.isVegetarian),
    isGlutenFree: Boolean(req.body.isGlutenFree),
    portionSize: req.body.portionSize || 'Serves 2',
    prepTimeMinutes: Number(req.body.prepTimeMinutes) || 20,
    tags: Array.isArray(req.body.tags) ? req.body.tags : (req.body.tags ? String(req.body.tags).split(',').map(s => s.trim()) : ['New'])
  };
  menuItemsStore.unshift(newItem);
  res.json({ success: true, item: newItem });
});

app.put('/api/menu/:id', (req, res) => {
  const { id } = req.params;
  const index = menuItemsStore.findIndex(m => m.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Menu item not found' });
  }
  menuItemsStore[index] = {
    ...menuItemsStore[index],
    ...req.body,
    price: req.body.price !== undefined ? Number(req.body.price) : menuItemsStore[index].price,
    spiceLevel: req.body.spiceLevel !== undefined ? Number(req.body.spiceLevel) as any : menuItemsStore[index].spiceLevel,
    prepTimeMinutes: req.body.prepTimeMinutes !== undefined ? Number(req.body.prepTimeMinutes) : menuItemsStore[index].prepTimeMinutes,
    tags: Array.isArray(req.body.tags) ? req.body.tags : (typeof req.body.tags === 'string' ? req.body.tags.split(',').map((t: string) => t.trim()) : menuItemsStore[index].tags)
  };
  res.json({ success: true, item: menuItemsStore[index] });
});

app.delete('/api/menu/:id', (req, res) => {
  const { id } = req.params;
  const initialLen = menuItemsStore.length;
  menuItemsStore = menuItemsStore.filter(m => m.id !== id);
  if (menuItemsStore.length === initialLen) {
    return res.status(404).json({ error: 'Menu item not found' });
  }
  res.json({ success: true, message: 'Menu item deleted' });
});

// ================= BRANCHES API (CRUD) =================
app.get('/api/branches', (req, res) => {
  res.json(branchesStore);
});

app.post('/api/branches', (req, res) => {
  const newBranch: RestaurantBranch = {
    id: `b-${Date.now()}`,
    name: req.body.name || 'New Karachi Outlet',
    address: req.body.address || 'Karachi, Pakistan',
    area: req.body.area || 'Karachi Central',
    phone: req.body.phone || '+92 21 3584 9900',
    whatsapp: req.body.whatsapp || '+92 300 0000000',
    hours: req.body.hours || '12:00 PM – 1:00 AM Daily',
    mapEmbedUrl: req.body.mapEmbedUrl || 'https://maps.google.com/maps?q=Karachi&t=&z=15&ie=UTF8&iwloc=&output=embed',
    googleMapsUrl: req.body.googleMapsUrl || 'https://maps.google.com/?q=Karachi',
    image: req.body.image || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
    seatingTypes: Array.isArray(req.body.seatingTypes) ? req.body.seatingTypes : ['Indoor Dining', 'Outdoor Terrace'],
    features: Array.isArray(req.body.features) ? req.body.features : ['Air Conditioned', 'Valet Parking']
  };
  branchesStore.push(newBranch);
  res.json({ success: true, branch: newBranch });
});

app.put('/api/branches/:id', (req, res) => {
  const { id } = req.params;
  const index = branchesStore.findIndex(b => b.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Branch not found' });
  }
  branchesStore[index] = {
    ...branchesStore[index],
    ...req.body
  };
  res.json({ success: true, branch: branchesStore[index] });
});

app.delete('/api/branches/:id', (req, res) => {
  const { id } = req.params;
  const initialLen = branchesStore.length;
  branchesStore = branchesStore.filter(b => b.id !== id);
  if (branchesStore.length === initialLen) {
    return res.status(404).json({ error: 'Branch not found' });
  }
  res.json({ success: true, message: 'Branch deleted' });
});

// ================= GALLERY API (CRUD) =================
app.get('/api/gallery', (req, res) => {
  res.json(galleryStore);
});

app.post('/api/gallery', (req, res) => {
  const newGalleryItem: GalleryItem = {
    id: `g-${Date.now()}`,
    title: req.body.title || 'Karachi Dish Showcase',
    category: req.body.category || 'dishes',
    image: req.body.image || 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80',
    description: req.body.description || 'Authentic dish showcase.',
    likes: Number(req.body.likes) || 120,
    featuredDish: req.body.featuredDish || ''
  };
  galleryStore.unshift(newGalleryItem);
  res.json({ success: true, item: newGalleryItem });
});

app.put('/api/gallery/:id', (req, res) => {
  const { id } = req.params;
  const index = galleryStore.findIndex(g => g.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Gallery item not found' });
  }
  galleryStore[index] = {
    ...galleryStore[index],
    ...req.body
  };
  res.json({ success: true, item: galleryStore[index] });
});

app.delete('/api/gallery/:id', (req, res) => {
  const { id } = req.params;
  const initialLen = galleryStore.length;
  galleryStore = galleryStore.filter(g => g.id !== id);
  if (galleryStore.length === initialLen) {
    return res.status(404).json({ error: 'Gallery item not found' });
  }
  res.json({ success: true, message: 'Gallery item deleted' });
});

// ================= RESERVATIONS API (CRUD) =================
app.get('/api/reservations', (req, res) => {
  res.json(reservationsStore);
});

app.post('/api/reservations', (req, res) => {
  const { name, email, phone, guests, date, time, branch, seating, occasion, specialRequests, status } = req.body;
  if (!name || !phone || !date || !time) {
    return res.status(400).json({ error: 'Missing required reservation fields' });
  }

  const randomRefNum = Math.floor(1000 + Math.random() * 9000);
  const newReservation: Reservation = {
    id: `res-${Date.now()}`,
    refCode: `KHI-${randomRefNum}`,
    name,
    email: email || '',
    phone,
    guests: Number(guests) || 2,
    date,
    time,
    branch: branch || 'Clifton Seaview Rooftop',
    seating: seating || 'Rooftop Ocean Breeze',
    occasion: occasion || 'Casual Dining',
    specialRequests: specialRequests || '',
    status: (status as any) || 'Confirmed',
    createdAt: new Date().toISOString()
  };

  reservationsStore.unshift(newReservation);
  res.json({ success: true, reservation: newReservation });
});

app.put('/api/reservations/:id', (req, res) => {
  const { id } = req.params;
  const index = reservationsStore.findIndex(r => r.id === id || r.refCode.toUpperCase() === id.toUpperCase());
  if (index === -1) {
    return res.status(404).json({ error: 'Reservation not found' });
  }
  reservationsStore[index] = {
    ...reservationsStore[index],
    ...req.body
  };
  res.json({ success: true, reservation: reservationsStore[index] });
});

app.delete('/api/reservations/:id', (req, res) => {
  const { id } = req.params;
  const initialLen = reservationsStore.length;
  reservationsStore = reservationsStore.filter(r => r.id !== id && r.refCode.toUpperCase() !== id.toUpperCase());
  if (reservationsStore.length === initialLen) {
    return res.status(404).json({ error: 'Reservation not found' });
  }
  res.json({ success: true, message: 'Reservation deleted successfully' });
});

// ================= REVIEWS API (CRUD) =================
app.get('/api/reviews', (req, res) => {
  res.json(reviewsStore);
});

app.post('/api/reviews', (req, res) => {
  const { author, handle, rating, comment, dishRecommended, branchVisited, verified, platform } = req.body;
  if (!author || !comment) {
    return res.status(400).json({ error: 'Author and review comment are required' });
  }

  const newReview: Review = {
    id: `rev-${Date.now()}`,
    author,
    handle: handle || `@${author.toLowerCase().replace(/\s+/g, '')}`,
    avatarUrl: req.body.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(author)}`,
    rating: Number(rating) || 5,
    comment,
    dishRecommended: dishRecommended || 'Signature Karahi',
    branchVisited: branchVisited || 'Clifton Seaview Rooftop',
    platform: platform || 'Direct',
    date: req.body.date || 'Just now',
    verified: verified !== undefined ? Boolean(verified) : true,
    likes: Number(req.body.likes) || 1
  };

  reviewsStore.unshift(newReview);
  res.json({ success: true, review: newReview });
});

app.put('/api/reviews/:id', (req, res) => {
  const { id } = req.params;
  const index = reviewsStore.findIndex(r => r.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Review not found' });
  }
  reviewsStore[index] = {
    ...reviewsStore[index],
    ...req.body
  };
  res.json({ success: true, review: reviewsStore[index] });
});

app.delete('/api/reviews/:id', (req, res) => {
  const { id } = req.params;
  const initialLen = reviewsStore.length;
  reviewsStore = reviewsStore.filter(r => r.id !== id);
  if (reviewsStore.length === initialLen) {
    return res.status(404).json({ error: 'Review not found' });
  }
  res.json({ success: true, message: 'Review deleted successfully' });
});

// Start Express + Vite Middleware
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();

