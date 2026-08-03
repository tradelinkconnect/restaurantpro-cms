import type { OrderRecord } from './order';
import type { ReservationRecord } from './reservation';

export interface CustomerRecord {
  id: string;
  full_name: string;
  phone: string;
  normalized_phone: string;
  email: string | null;
  normalized_email: string | null;
  address: string | null;
  admin_notes: string | null;
  is_blocked: boolean;
  phone_verified_at: string | null;
  order_count: number;
  reservation_count: number;
  total_spent: number;
  last_order_at: string | null;
  last_reservation_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CustomerDetailRecord extends CustomerRecord {
  orders: OrderRecord[];
  reservations: ReservationRecord[];
}
