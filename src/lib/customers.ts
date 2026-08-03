import { supabase } from './supabase';
import type { CustomerDetailRecord, CustomerRecord } from '../types/customer';
import type { OrderRecord } from '../types/order';
import type { ReservationRecord } from '../types/reservation';

export async function listCustomers(): Promise<CustomerRecord[]> {
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .order('last_order_at', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as CustomerRecord[];
}

export async function getCustomer(id: string): Promise<CustomerDetailRecord> {
  const [customerResult, ordersResult, reservationsResult] = await Promise.all([
    supabase.from('customers').select('*').eq('id', id).single(),
    supabase.from('orders').select('*, order_items(*)').eq('customer_id', id).order('created_at', { ascending: false }),
    supabase.from('reservations').select('*').eq('customer_id', id).order('reservation_date', { ascending: false }),
  ]);

  if (customerResult.error) throw customerResult.error;
  if (ordersResult.error) throw ordersResult.error;
  if (reservationsResult.error) throw reservationsResult.error;

  return {
    ...(customerResult.data as CustomerRecord),
    orders: (ordersResult.data ?? []) as OrderRecord[],
    reservations: (reservationsResult.data ?? []) as ReservationRecord[],
  };
}

export async function updateCustomer(
  id: string,
  updates: Partial<Pick<CustomerRecord, 'full_name' | 'phone' | 'email' | 'address' | 'admin_notes' | 'is_blocked'>>,
): Promise<CustomerRecord> {
  const payload = {
    ...updates,
    ...(updates.phone ? { normalized_phone: updates.phone.replace(/[^0-9+]/g, '') } : {}),
    ...(updates.email !== undefined ? { normalized_email: updates.email?.trim().toLowerCase() || null } : {}),
  };
  const { data, error } = await supabase.from('customers').update(payload).eq('id', id).select('*').single();
  if (error) throw error;
  return data as CustomerRecord;
}
