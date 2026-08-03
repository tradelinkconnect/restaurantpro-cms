export type CuisineCategory = 
  | 'all'
  | 'karahi-handi'
  | 'charcoal-bbq'
  | 'biryani-rice'
  | 'street-chaat'
  | 'fusion-continental'
  | 'desserts-mithai'
  | 'drinks-chai';

export interface MenuItem {
  id: string;
  name: string;
  urduName?: string;
  category: CuisineCategory;
  price: number; // in the configured restaurant currency
  description: string;
  image: string;
  spiceLevel: 0 | 1 | 2 | 3; // 0=Mild, 1=Medium, 2=Spicy, 3=Extra spicy
  isHalal: boolean;
  isChefSpecial?: boolean;
  isVegetarian?: boolean;
  isGlutenFree?: boolean;
  portionSize: string;
  prepTimeMinutes: number;
  tags: string[];
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  selectedSpice: string;
  options: string[];
  specialInstructions?: string;
  totalPrice: number;
}

export interface Reservation {
  id: string;
  refCode: string;
  name: string;
  email: string;
  phone: string;
  guests: number;
  date: string;
  time: string;
  branch: string;
  seating: string;
  occasion: string;
  specialRequests?: string;
  status: 'Confirmed' | 'Pending' | 'Cancelled';
  createdAt: string;
}

export interface RestaurantBranch {
  id: string;
  name: string;
  address: string;
  area: string;
  phone: string;
  whatsapp: string;
  hours: string;
  mapEmbedUrl: string;
  googleMapsUrl: string;
  image: string;
  seatingTypes: string[];
  features: string[];
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'dishes' | 'ambiance' | 'grill' | 'customers';
  image: string;
  description: string;
  likes: number;
  featuredDish?: string;
}

export interface Review {
  id: string;
  author: string;
  handle: string;
  avatarUrl: string;
  rating: number;
  comment: string;
  dishRecommended: string;
  branchVisited: string;
  platform: 'Google' | 'Instagram' | 'Zomato' | 'Direct';
  date: string;
  verified: boolean;
  likes: number;
}

export interface DeliveryZone {
  area: string;
  isCovered: boolean;
  estMinutes: number;
  feePKR: number;
  minOrderPKR: number;
  assignedBranch: string;
}
