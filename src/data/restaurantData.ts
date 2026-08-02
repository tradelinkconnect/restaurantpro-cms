import { MenuItem, RestaurantBranch, GalleryItem, Review, DeliveryZone } from '../types';

const heroFeastImage = '/src/assets/images/hero_karachi_feast_1785680288056.jpg';
const rooftopAmbianceImage = '/src/assets/images/rooftop_ambiance_1785680303833.jpg';
const signatureKarahiImage = '/src/assets/images/signature_karahi_1785680316477.jpg';

export { heroFeastImage, rooftopAmbianceImage, signatureKarahiImage };

export const MENU_ITEMS: MenuItem[] = [
  // Karahi & Handi
  {
    id: 'm1',
    name: 'Shinwari Mutton Karahi',
    urduName: 'شنواری مٹن کڑاہی',
    category: 'karahi-handi',
    price: 2850,
    description: 'Fresh succulent mutton cooked in traditional cast iron wok with fresh tomatoes, green chillies, ginger juliennes, black pepper and organic Desi Ghee.',
    image: signatureKarahiImage,
    spiceLevel: 2,
    isHalal: true,
    isChefSpecial: true,
    portionSize: '1 kg (Serves 3-4)',
    prepTimeMinutes: 30,
    tags: ['Best Seller', 'Desi Ghee', 'Cast Iron Cooked']
  },
  {
    id: 'm2',
    name: 'Creamy White Chicken Handi',
    urduName: 'وڈ وائٹ چکن ہانڈی',
    category: 'karahi-handi',
    price: 1850,
    description: 'Boneless tender chicken simmered in clay handi with rich cream, green cardamom, roasted almonds, cashew paste and mild aromatic spices.',
    image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80',
    spiceLevel: 1,
    isHalal: true,
    portionSize: 'Half Handi (Serves 2)',
    prepTimeMinutes: 25,
    tags: ['Mild & Creamy', 'Clay Pot']
  },
  {
    id: 'm3',
    name: 'Peshawari Charsi Chicken Karahi',
    urduName: 'چارسی چکن کڑاہی',
    category: 'karahi-handi',
    price: 1650,
    description: 'Authentic Highway style chicken wok cooked only in animal fat/oil, coarse salt, whole black pepper and fresh garden tomato puree.',
    image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=600&q=80',
    spiceLevel: 2,
    isHalal: true,
    portionSize: '1 kg (Serves 3-4)',
    prepTimeMinutes: 25,
    tags: ['Highway Style', 'Coarse Black Pepper']
  },
  {
    id: 'm4',
    name: 'Paneer Reshmi Butter Handi',
    urduName: 'پنیر ریشمی مکھن ہانڈی',
    category: 'karahi-handi',
    price: 1450,
    description: 'House-made soft cottage cheese cubes cooked in rich velvet tomato gravy infused with fenugreek leaves and fresh butter.',
    image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80',
    spiceLevel: 1,
    isHalal: true,
    isVegetarian: true,
    portionSize: 'Serves 2',
    prepTimeMinutes: 20,
    tags: ['Vegetarian', 'Rich Gravy']
  },

  // Charcoal BBQ & Grills
  {
    id: 'm5',
    name: 'Karachi Smoked Behari Kabab',
    urduName: 'بہاری کباب',
    category: 'charcoal-bbq',
    price: 1490,
    description: 'Melt-in-mouth thinly sliced beef marinated overnight in papaya, mustard oil, fried onions and aromatic spice blend, grilled over glowing coal.',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
    spiceLevel: 3,
    isHalal: true,
    isChefSpecial: true,
    portionSize: '6 Skewers',
    prepTimeMinutes: 25,
    tags: ['Melt in Mouth', 'Smoked BBQ', 'Mustard Oil']
  },
  {
    id: 'm6',
    name: 'Chicken Reshmi Malai Boti',
    urduName: 'مرغ ملائی بوٹی',
    category: 'charcoal-bbq',
    price: 1250,
    description: 'Juicy boneless chicken breast morsels marinated in thick cream, green chilli paste, lemon juice and white pepper, grilled to golden perfection.',
    image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=600&q=80',
    spiceLevel: 1,
    isHalal: true,
    portionSize: '8 Pieces',
    prepTimeMinutes: 20,
    tags: ['Mild BBQ', 'Kid Friendly']
  },
  {
    id: 'm7',
    name: 'Charcoal Smoked Chicken Tikka (Chest/Leg)',
    urduName: 'چکن تکہ چارکول',
    category: 'charcoal-bbq',
    price: 750,
    description: 'Quarter chicken cut marinated in traditional yogurt red spicy marinade, slow charcoal roasted with lemon butter basted skin.',
    image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=600&q=80',
    spiceLevel: 2,
    isHalal: true,
    portionSize: 'Quarter Chicken',
    prepTimeMinutes: 20,
    tags: ['Classic Charcoal', 'Spicy Marinade']
  },
  {
    id: 'm8',
    name: 'Arabian Sea Grilled Fish Tikka',
    urduName: 'گرل فش تکہ',
    category: 'charcoal-bbq',
    price: 1950,
    description: 'Fresh red snapper fillets marinated in carom seeds (ajwain), lemon juice, turmeric, and tandoori spice, fire grilled on iron skewers.',
    image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=600&q=80',
    spiceLevel: 2,
    isHalal: true,
    isGlutenFree: true,
    portionSize: '400g Fillet',
    prepTimeMinutes: 25,
    tags: ['Fresh Coastal Seafood', 'Gluten Free']
  },

  // Biryani & Rice
  {
    id: 'm9',
    name: 'Special Karachi Chicken Biryani',
    urduName: 'کراچی چکن بریانی',
    category: 'biryani-rice',
    price: 990,
    description: 'Legendary Karachi layered dum biryani cooked with extra long sella basmati rice, tender chicken, golden spiced potatoes, saffron and kewra essence.',
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80',
    spiceLevel: 3,
    isHalal: true,
    isChefSpecial: true,
    portionSize: 'Single Plate (Includes Potato & Chicken)',
    prepTimeMinutes: 15,
    tags: ['Karachi Heritage', 'Spicy Dum Biryani']
  },
  {
    id: 'm10',
    name: 'Mutton Yakhni Pulao',
    urduName: 'مٹن یخنی پلاؤ',
    category: 'biryani-rice',
    price: 1550,
    description: 'Aromatic basmati rice cooked in rich, slow-boiled mutton bone broth with whole coriander, fennel seeds, fried shallots and soft mutton pieces.',
    image: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=600&q=80',
    spiceLevel: 1,
    isHalal: true,
    portionSize: 'Serves 2',
    prepTimeMinutes: 15,
    tags: ['Traditional Yakhni', 'Fragrant Rice']
  },
  {
    id: 'm11',
    name: 'Beef Nalli Biryani Special',
    urduName: 'بیف نلی بریانی',
    category: 'biryani-rice',
    price: 1890,
    description: 'Rich spiced beef biryani topped with juicy braised marrow bones (Nalli), fried onions, fresh mint leaves and green chilli salsa.',
    image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80',
    spiceLevel: 3,
    isHalal: true,
    portionSize: 'Serves 2',
    prepTimeMinutes: 20,
    tags: ['Marrow Bones', 'Rich Feast']
  },

  // Street & Chaat
  {
    id: 'm12',
    name: 'Burns Road Shami Bun Kabab',
    urduName: 'برنس روڈ بن کباب',
    category: 'street-chaat',
    price: 390,
    description: 'Classic Karachi street burger toasted in butter with fried beef shami patty, fluffy whipped egg white dome, spicy imli-pudina chutney and onions.',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
    spiceLevel: 2,
    isHalal: true,
    portionSize: '1 Bun Kabab + Fries',
    prepTimeMinutes: 10,
    tags: ['Burns Road Classic', 'Street Favorite']
  },
  {
    id: 'm13',
    name: 'Crispy Gol Gappay Platter (12 Pcs)',
    urduName: 'گول گپے پلیٹر',
    category: 'street-chaat',
    price: 490,
    description: 'Hollow crispy semolina shells filled with boiled chickpeas, spiced potatoes, served with chilled sweet tamarind water and spicy mint khatta pani.',
    image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80',
    spiceLevel: 2,
    isHalal: true,
    isVegetarian: true,
    portionSize: '12 Shells + 2 Flavored Waters',
    prepTimeMinutes: 10,
    tags: ['Vegetarian', 'Interactive Eating']
  },
  {
    id: 'm14',
    name: 'Mirchchpur Mixed Pakora Basket',
    urduName: 'مکس پکوڑا باسکٹ',
    category: 'street-chaat',
    price: 450,
    description: 'Assorted crispy chickpea flour fritters containing potato slices, green chilli stuffed with spices, spinach, and onions with plum chutney.',
    image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80',
    spiceLevel: 2,
    isHalal: true,
    isVegetarian: true,
    portionSize: 'Serves 2-3',
    prepTimeMinutes: 12,
    tags: ['Evening Tea Snack', 'Vegetarian']
  },

  // Fusion & Continental
  {
    id: 'm15',
    name: 'Smoked Malai Tikka Artisan Pizza',
    urduName: 'ملائی تکہ پیزا',
    category: 'fusion-continental',
    price: 1750,
    description: 'Hand-tossed sourdough pizza crust loaded with garlic cream sauce, smoked malai boti chicken, mozzarella, charred bell peppers and jalapenos.',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
    spiceLevel: 1,
    isHalal: true,
    portionSize: '12 Inch Large (8 Slices)',
    prepTimeMinutes: 20,
    tags: ['Karachi Fusion', 'Sourdough']
  },
  {
    id: 'm16',
    name: 'Kolachi Charcoal Grilled Smash Burger',
    urduName: 'کولچی اسماش برگر',
    category: 'fusion-continental',
    price: 1150,
    description: 'Double smashed beef patties grilled over open flame, melted cheddar cheese, caramelized onions, smoked chipotle chutney on toasted brioche bun.',
    image: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=600&q=80',
    spiceLevel: 2,
    isHalal: true,
    portionSize: 'Includes Masala Fries',
    prepTimeMinutes: 15,
    tags: ['Charcoal Smash', 'Double Beef']
  },

  // Desserts & Mithai
  {
    id: 'm17',
    name: 'Royal Shahi Tukda with Rabri',
    urduName: 'شاہی ٹکڑا ربڑی',
    category: 'desserts-mithai',
    price: 650,
    description: 'Golden fried brioche soaked in saffron cardamom sugar syrup, topped with thick condensed milk rabri, silver leaf (vark) and pistachios.',
    image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80',
    spiceLevel: 0,
    isHalal: true,
    isVegetarian: true,
    portionSize: 'Serves 2',
    prepTimeMinutes: 10,
    tags: ['Royal Mughal Dessert', 'Sweet Rabri']
  },
  {
    id: 'm18',
    name: 'Traditional Clay Matka Kheer',
    urduName: 'مٹکا کھیر',
    category: 'desserts-mithai',
    price: 490,
    description: 'Slow-cooked rice pudding in unglazed clay pots enriched with whole buffalo milk, kewra water, crushed almonds, served ice cold.',
    image: 'https://images.unsplash.com/photo-1517244683847-7456b63c5969?auto=format&fit=crop&w=600&q=80',
    spiceLevel: 0,
    isHalal: true,
    isVegetarian: true,
    portionSize: 'Single Clay Pot',
    prepTimeMinutes: 5,
    tags: ['Clay Pot Chilled', 'Traditional']
  },
  {
    id: 'm19',
    name: 'Hot Gulab Jamun with Vanilla Ice Cream',
    urduName: 'گلاب جامن آئس کریم',
    category: 'desserts-mithai',
    price: 550,
    description: 'Two piping hot syrup-infused milk solid dumplings paired with a scoop of Madagascar vanilla bean ice cream.',
    image: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=600&q=80',
    spiceLevel: 0,
    isHalal: true,
    isVegetarian: true,
    portionSize: '2 Jamuns + 1 Scoop',
    prepTimeMinutes: 5,
    tags: ['Hot & Cold Delight']
  },

  // Drinks & Chai
  {
    id: 'm20',
    name: 'Karak Doodh Patti Chai (Matka)',
    urduName: 'کراک دودھ پتی چائے',
    category: 'drinks-chai',
    price: 250,
    description: 'Authentic Karachi strong black tea simmered purely in rich milk with green cardamom, served piping hot in baked clay cups (kulhad).',
    image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80',
    spiceLevel: 0,
    isHalal: true,
    isVegetarian: true,
    portionSize: '1 Clay Cup',
    prepTimeMinutes: 8,
    tags: ['Karachi Vitality', 'Clay Kulhad']
  },
  {
    id: 'm21',
    name: 'Refreshing Mint Margarita',
    urduName: 'منٹ مارگریٹا',
    category: 'drinks-chai',
    price: 390,
    description: 'Blended crushed ice drink with fresh garden spearmint leaves, lemon juice, black salt, sprite and sugar syrup.',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80',
    spiceLevel: 0,
    isHalal: true,
    isVegetarian: true,
    portionSize: 'Chilled Glass',
    prepTimeMinutes: 5,
    tags: ['Summer Cooler', 'Refreshing']
  },
  {
    id: 'm22',
    name: 'Special Malai Mango Lassi',
    urduName: 'مینگو لسی',
    category: 'drinks-chai',
    price: 490,
    description: 'Rich whipped yogurt drink crafted with fresh Sindhri mango pulp, topped with thick clotted cream (malai) and sliced pistachios.',
    image: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=600&q=80',
    spiceLevel: 0,
    isHalal: true,
    isVegetarian: true,
    portionSize: 'Tall Glass',
    prepTimeMinutes: 5,
    tags: ['Sindhri Mango', 'Thick Malai']
  }
];

export const RESTAURANT_BRANCHES: RestaurantBranch[] = [
  {
    id: 'b1',
    name: 'Clifton Seaview Rooftop',
    address: 'Plot 4/1, Beach Avenue, Block 4, Clifton, Karachi (Opposite Do Darya Sea Wall)',
    area: 'Clifton',
    phone: '+92 21 3584 9901',
    whatsapp: '+92 300 8299100',
    hours: '4:00 PM – 2:00 AM Daily',
    mapEmbedUrl: 'https://maps.google.com/maps?q=Clifton+Beach+Karachi&t=&z=15&ie=UTF8&iwloc=&output=embed',
    googleMapsUrl: 'https://maps.google.com/?q=Clifton+Beach+Karachi',
    image: rooftopAmbianceImage,
    seatingTypes: ['Rooftop Ocean Breeze', 'VIP Air-Conditioned Glass Deck', 'Private Family Gazebos'],
    features: ['Ocean Sunset Views', 'Live BBQ Charcoal Grill', 'Valet Parking Available', 'Prayer Hall']
  },
  {
    id: 'b2',
    name: 'DHA Phase 6 Courtyard',
    address: 'Khayaban-e-Seher, Commercial Area Phase 6, DHA, Karachi',
    area: 'DHA',
    phone: '+92 21 3524 8820',
    whatsapp: '+92 321 4455660',
    hours: '12:00 PM – 1:00 AM Daily',
    mapEmbedUrl: 'https://maps.google.com/maps?q=DHA+Phase+6+Karachi&t=&z=15&ie=UTF8&iwloc=&output=embed',
    googleMapsUrl: 'https://maps.google.com/?q=DHA+Phase+6+Karachi',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
    seatingTypes: ['Outdoor Garden Courtyard', 'Main Dining Hall', 'Executive Boardroom'],
    features: ['Open-air Charcoal Pit', 'High Tea Buffet Space', 'Dedicated Kids Play Zone', 'Wheelchair Accessible']
  },
  {
    id: 'b3',
    name: 'Sindhi Muslim Society Branch',
    address: 'Main SMCHS Commercial Street, Block B, PECHS, Karachi',
    area: 'PECHS / SMCHS',
    phone: '+92 21 3455 7711',
    whatsapp: '+92 333 1122334',
    hours: '12:00 PM – 12:30 AM Daily',
    mapEmbedUrl: 'https://maps.google.com/maps?q=SMCHS+Karachi&t=&z=15&ie=UTF8&iwloc=&output=embed',
    googleMapsUrl: 'https://maps.google.com/?q=SMCHS+Karachi',
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
    seatingTypes: ['Indoor Air-Conditioned Family Dining', 'Couples Cozy Corner'],
    features: ['Express Takeaway Counter', 'Central Location', 'Fast Delivery Hub']
  }
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'g1',
    title: 'Sizzling Mutton Karahi in Cast Iron',
    category: 'dishes',
    image: signatureKarahiImage,
    description: 'Our iconic Shinwari Mutton Karahi slow-cooked over open flame in thick iron woks with raw ginger and green chillies.',
    likes: 340,
    featuredDish: 'Shinwari Mutton Karahi'
  },
  {
    id: 'g2',
    title: 'Clifton Ocean Breeze Rooftop View',
    category: 'ambiance',
    image: rooftopAmbianceImage,
    description: 'Unmatched coastal ocean view at our Clifton Seaview rooftop as the sun dips into the Arabian Sea.',
    likes: 512
  },
  {
    id: 'g3',
    title: 'Live Charcoal BBQ & Seekh Kabab Pit',
    category: 'grill',
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80',
    description: 'Master chefs fanning glowing coals for our signature Behari Kababs and juicy Malai Botis.',
    likes: 289
  },
  {
    id: 'g4',
    title: 'Karachi Feast Table Spread',
    category: 'dishes',
    image: heroFeastImage,
    description: 'A feast fit for royalty: Karahi, Biryani, BBQ skewers, Roghani Naan basket and fresh mint raita.',
    likes: 620,
    featuredDish: 'Full Kolachi Feast'
  },
  {
    id: 'g5',
    title: 'Family Dining Courtyard Ambiance',
    category: 'ambiance',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
    description: 'Warm lighting, greenery, and spacious family seating at our DHA Phase 6 Courtyard location.',
    likes: 198
  },
  {
    id: 'g6',
    title: 'Traditional Clay Matka Kheer',
    category: 'dishes',
    image: 'https://images.unsplash.com/photo-1517244683847-7456b63c5969?auto=format&fit=crop&w=800&q=80',
    description: 'Hand-poured clay matkas filled with cardamom rice pudding topped with crushed pistachios.',
    likes: 215,
    featuredDish: 'Matka Kheer'
  }
];

export const DELIVERY_ZONES: DeliveryZone[] = [
  { area: 'Clifton (Blocks 1-9)', isCovered: true, estMinutes: 25, feePKR: 150, minOrderPKR: 1000, assignedBranch: 'Clifton Seaview Rooftop' },
  { area: 'DHA (Phases 1-8)', isCovered: true, estMinutes: 30, feePKR: 180, minOrderPKR: 1000, assignedBranch: 'DHA Phase 6 Courtyard' },
  { area: 'PECHS / SMCHS / Tariq Road', isCovered: true, estMinutes: 25, feePKR: 150, minOrderPKR: 800, assignedBranch: 'Sindhi Muslim Society Branch' },
  { area: 'Bahadurabad / Dhoraji', isCovered: true, estMinutes: 30, feePKR: 160, minOrderPKR: 1000, assignedBranch: 'Sindhi Muslim Society Branch' },
  { area: 'Gulshan-e-Iqbal (Blocks 1-13)', isCovered: true, estMinutes: 35, feePKR: 220, minOrderPKR: 1200, assignedBranch: 'Sindhi Muslim Society Branch' },
  { area: 'North Nazimabad', isCovered: true, estMinutes: 40, feePKR: 250, minOrderPKR: 1500, assignedBranch: 'Sindhi Muslim Society Branch' },
  { area: 'Saddar / Garden / Empress Market', isCovered: true, estMinutes: 30, feePKR: 190, minOrderPKR: 1000, assignedBranch: 'Sindhi Muslim Society Branch' },
  { area: 'Korangi / Malir Cantt', isCovered: true, estMinutes: 45, feePKR: 300, minOrderPKR: 2000, assignedBranch: 'DHA Phase 6 Courtyard' },
  { area: 'Scheme 33 / Saadi Town', isCovered: true, estMinutes: 50, feePKR: 350, minOrderPKR: 2500, assignedBranch: 'Sindhi Muslim Society Branch' }
];
