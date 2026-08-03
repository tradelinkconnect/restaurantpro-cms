import { supabase } from './supabase';
import { defaultOrderSettings, type OrderSettings } from '../types/orderSettings';

function mapRow(row: Record<string, unknown>): OrderSettings {
  return {
    id: Number(row.id ?? 1),
    acceptingOrders: row.accepting_orders !== false,
    deliveryEnabled: row.delivery_enabled !== false,
    pickupEnabled: row.pickup_enabled !== false,
    cashEnabled: row.cash_enabled !== false,
    riderCardEnabled: row.rider_card_enabled !== false,
    easypaisaEnabled: row.easypaisa_enabled !== false,
    taxPercent: Number(row.tax_percent ?? 0),
    deliveryFee: Number(row.delivery_fee ?? 0),
    minimumOrder: Number(row.minimum_order ?? 0),
    estimatedDeliveryMinutes: Number(row.estimated_delivery_minutes ?? 45),
    estimatedPickupMinutes: Number(row.estimated_pickup_minutes ?? 20),
    otpDeliveryRequired: row.otp_delivery_required !== false,
    otpPickupRequired: row.otp_pickup_required === true,
    otpReservationRequired: row.otp_reservation_required === true,
    otpDevelopmentMode: row.otp_development_mode !== false,
    otpExpiryMinutes: Number(row.otp_expiry_minutes ?? 5),
    otpResendSeconds: Number(row.otp_resend_seconds ?? 60),
    otpMaxAttempts: Number(row.otp_max_attempts ?? 5),
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export async function getOrderSettings(): Promise<OrderSettings> {
  const { data, error } = await supabase.from('order_settings').select('*').eq('id', 1).maybeSingle();
  if (error) throw error;
  return data ? mapRow(data) : defaultOrderSettings;
}

export async function saveOrderSettings(settings: OrderSettings): Promise<OrderSettings> {
  const payload = {
    id: 1,
    accepting_orders: settings.acceptingOrders,
    delivery_enabled: settings.deliveryEnabled,
    pickup_enabled: settings.pickupEnabled,
    cash_enabled: settings.cashEnabled,
    rider_card_enabled: settings.riderCardEnabled,
    easypaisa_enabled: settings.easypaisaEnabled,
    tax_percent: settings.taxPercent,
    delivery_fee: settings.deliveryFee,
    minimum_order: settings.minimumOrder,
    estimated_delivery_minutes: settings.estimatedDeliveryMinutes,
    estimated_pickup_minutes: settings.estimatedPickupMinutes,
    otp_delivery_required: settings.otpDeliveryRequired,
    otp_pickup_required: settings.otpPickupRequired,
    otp_reservation_required: settings.otpReservationRequired,
    otp_development_mode: settings.otpDevelopmentMode,
    otp_expiry_minutes: settings.otpExpiryMinutes,
    otp_resend_seconds: settings.otpResendSeconds,
    otp_max_attempts: settings.otpMaxAttempts,
  };
  const { data, error } = await supabase.from('order_settings').upsert(payload, { onConflict: 'id' }).select('*').single();
  if (error) throw error;
  return mapRow(data);
}
