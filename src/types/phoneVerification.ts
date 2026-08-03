export interface PhoneOtpRequest {
  challengeId: string;
  expiresAt: string;
  resendAfterSeconds: number;
  developmentCode: string | null;
}

export interface PhoneOtpVerification {
  verificationToken: string;
  verifiedAt: string;
  tokenExpiresAt: string;
}
