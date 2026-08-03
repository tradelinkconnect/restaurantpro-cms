import { supabase } from './supabase';
import type { ReservationFormInput, ReservationRecord, ReservationStatus } from '../types/reservation';

const normalize = (value?: string) => value?.trim() || null;

export async function createReservation(input: ReservationFormInput): Promise<ReservationRecord> {
  const { data, error } = await supabase
    .from('reservations')
    .insert({
      customer_name: input.customer_name.trim(),
      customer_phone: input.customer_phone.trim(),
      customer_email: normalize(input.customer_email),
      reservation_date: input.reservation_date,
      reservation_time: input.reservation_time,
      guest_count: input.guest_count,
      branch: normalize(input.branch),
      seating_preference: normalize(input.seating_preference),
      occasion: normalize(input.occasion),
      special_requests: normalize(input.special_requests),
    })
    .select('*')
    .single();

  if (error) throw error;
  return data as ReservationRecord;
}

export async function listReservations(): Promise<ReservationRecord[]> {
  const { data, error } = await supabase
    .from('reservations')
    .select('*')
    .order('reservation_date', { ascending: true })
    .order('reservation_time', { ascending: true });
  if (error) throw error;
  return (data ?? []) as ReservationRecord[];
}

export async function updateReservation(
  id: string,
  updates: { status?: ReservationStatus; admin_notes?: string | null },
): Promise<ReservationRecord> {
  const { data, error } = await supabase
    .from('reservations')
    .update(updates)
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw error;
  return data as ReservationRecord;
}

export async function deleteReservation(id: string): Promise<void> {
  const { error } = await supabase.from('reservations').delete().eq('id', id);
  if (error) throw error;
}
