export type OrderType = 'delivery' | 'pickup';
export type PaymentMethod = 'cod' | 'rider_card' | 'easypaisa';
export type PaymentStatus = 'unpaid' | 'paid' | 'refunded';
export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'out_for_delivery' | 'completed' | 'cancelled';

export interface OrderItemInput {
  menu_item_id?: string | null;
  item_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  selected_spice?: string | null;
  options?: string[];
  special_instructions?: string | null;
}

export interface CreateOrderInput {
  customer_name: string;
  customer_phone: string;
  customer_email?: string | null;
  order_type: OrderType;
  delivery_address?: string | null;
  delivery_area?: string | null;
  payment_method: PaymentMethod;
  coupon_code?: string | null;
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  delivery_fee: number;
  total_amount: number;
  customer_notes?: string | null;
  phone_verification_token?: string | null;
  items: OrderItemInput[];
}

export interface OrderItemRecord extends OrderItemInput {
  id: string;
  order_id: string;
  created_at: string;
}

export interface OrderRecord {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  order_type: OrderType;
  delivery_address: string | null;
  delivery_area: string | null;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  status: OrderStatus;
  coupon_code: string | null;
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  delivery_fee: number;
  total_amount: number;
  customer_notes: string | null;
  admin_notes: string | null;
  phone_verified?: boolean;
  phone_verification_id?: string | null;
  created_at: string;
  updated_at: string;
  order_items?: OrderItemRecord[];
}
