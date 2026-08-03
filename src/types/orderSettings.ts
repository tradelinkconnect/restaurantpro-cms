export interface OrderSettings {
  id: number;
  acceptingOrders: boolean;
  deliveryEnabled: boolean;
  pickupEnabled: boolean;
  cashEnabled: boolean;
  riderCardEnabled: boolean;
  easypaisaEnabled: boolean;
  taxPercent: number;
  deliveryFee: number;
  minimumOrder: number;
  estimatedDeliveryMinutes: number;
  estimatedPickupMinutes: number;
  otpDeliveryRequired: boolean;
  otpPickupRequired: boolean;
  otpReservationRequired: boolean;
  otpDevelopmentMode: boolean;
  otpExpiryMinutes: number;
  otpResendSeconds: number;
  otpMaxAttempts: number;
  updatedAt?: string;
}

export const defaultOrderSettings: OrderSettings = {
  id: 1,
  acceptingOrders: true,
  deliveryEnabled: true,
  pickupEnabled: true,
  cashEnabled: true,
  riderCardEnabled: true,
  easypaisaEnabled: true,
  taxPercent: 13,
  deliveryFee: 180,
  minimumOrder: 0,
  estimatedDeliveryMinutes: 45,
  estimatedPickupMinutes: 20,
  otpDeliveryRequired: true,
  otpPickupRequired: false,
  otpReservationRequired: false,
  otpDevelopmentMode: true,
  otpExpiryMinutes: 5,
  otpResendSeconds: 60,
  otpMaxAttempts: 5,
};
