import { supabase } from './supabase';
import type { PhoneOtpRequest, PhoneOtpVerification } from '../types/phoneVerification';

export async function requestPhoneOtp(phone: string): Promise<PhoneOtpRequest> {
  const { data, error } = await supabase.rpc('request_phone_otp', { p_phone: phone });
  if (error) throw error;
  return {
    challengeId: String(data.challenge_id),
    expiresAt: String(data.expires_at),
    resendAfterSeconds: Number(data.resend_after_seconds ?? 60),
    developmentCode: data.development_code ? String(data.development_code) : null,
  };
}

export async function verifyPhoneOtp(
  challengeId: string,
  phone: string,
  code: string,
): Promise<PhoneOtpVerification> {
  const { data, error } = await supabase.rpc('verify_phone_otp', {
    p_challenge_id: challengeId,
    p_phone: phone,
    p_code: code,
  });
  if (error) throw error;
  return {
    verificationToken: String(data.verification_token),
    verifiedAt: String(data.verified_at),
    tokenExpiresAt: String(data.token_expires_at),
  };
}
