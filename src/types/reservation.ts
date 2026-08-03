export type ReservationStatus = 'pending' | 'confirmed' | 'seated' | 'completed' | 'cancelled' | 'no_show';

export interface ReservationRecord {
  id: string;
  reference_code: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  reservation_date: string;
  reservation_time: string;
  guest_count: number;
  branch: string | null;
  seating_preference: string | null;
  occasion: string | null;
  special_requests: string | null;
  status: ReservationStatus;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReservationFormInput {
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  reservation_date: string;
  reservation_time: string;
  guest_count: number;
  branch?: string;
  seating_preference?: string;
  occasion?: string;
  special_requests?: string;
}
