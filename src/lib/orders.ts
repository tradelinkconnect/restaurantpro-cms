import { supabase } from './supabase';
import type { CreateOrderInput, OrderRecord, OrderStatus, PaymentStatus } from '../types/order';

export async function createOrder(input: CreateOrderInput): Promise<OrderRecord> {
  const { data, error } = await supabase.rpc('create_public_order', { payload: input });
  if (error) throw error;
  return data as OrderRecord;
}

export async function listOrders(): Promise<OrderRecord[]> {
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as OrderRecord[];
}

export async function updateOrder(
  id: string,
  updates: Partial<Pick<OrderRecord, 'status' | 'payment_status' | 'admin_notes'>>,
): Promise<OrderRecord> {
  const { data, error } = await supabase
    .from('orders')
    .update(updates)
    .eq('id', id)
    .select('*, order_items(*)')
    .single();
  if (error) throw error;
  return data as OrderRecord;
}

export async function deleteOrder(id: string): Promise<void> {
  const { error } = await supabase.from('orders').delete().eq('id', id);
  if (error) throw error;
}

export const orderStatusLabel: Record<OrderStatus, string> = {
  pending: 'Pending', confirmed: 'Confirmed', preparing: 'Preparing', ready: 'Ready',
  out_for_delivery: 'Out for delivery', completed: 'Completed', cancelled: 'Cancelled',
};

export const paymentStatusLabel: Record<PaymentStatus, string> = {
  unpaid: 'Unpaid', paid: 'Paid', refunded: 'Refunded',
};
