import React, { useEffect, useState } from 'react';
import { 
  ShoppingBag, 
  X, 
  Trash2, 
  Tag, 
  Check, 
  Truck, 
  MapPin, 
  Phone, 
  CreditCard,
  CheckCircle2,
  ShieldCheck,
  Send,
  KeyRound
} from 'lucide-react';
import { CartItem } from '../types';
import { createOrder } from '../lib/orders';
import { getOrderSettings } from '../lib/orderSettings';
import { defaultOrderSettings, type OrderSettings } from '../types/orderSettings';
import { requestPhoneOtp, verifyPhoneOtp } from '../lib/phoneVerification';
import type { WebsiteSettings } from '../types/websiteSettings';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (index: number, newQty: number) => void;
  onRemoveItem: (index: number) => void;
  onClearCart: () => void;
  settings: WebsiteSettings;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  settings
}) => {
  const [couponCode, setCouponCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [couponAppliedMsg, setCouponAppliedMsg] = useState<string | null>(null);

  const [deliveryType, setDeliveryType] = useState<'delivery' | 'pickup'>('delivery');
  const [selectedArea, setSelectedArea] = useState('Delivery Area');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerNotes, setCustomerNotes] = useState('');
  const [orderError, setOrderError] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'rider_card' | 'easypaisa'>('cod');

  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderConfirmation, setOrderConfirmation] = useState<any | null>(null);
  const [orderSettings, setOrderSettings] = useState<OrderSettings>(defaultOrderSettings);
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [otpChallengeId, setOtpChallengeId] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpDevelopmentCode, setOtpDevelopmentCode] = useState<string | null>(null);
  const [phoneVerificationToken, setPhoneVerificationToken] = useState('');
  const [otpMessage, setOtpMessage] = useState('');
  const [otpError, setOtpError] = useState('');
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpResendAt, setOtpResendAt] = useState(0);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (!isOpen) return;
    setSettingsLoading(true);
    getOrderSettings().then((settings) => {
      setOrderSettings(settings);
      if (!settings.deliveryEnabled && settings.pickupEnabled) setDeliveryType('pickup');
      if (!settings.cashEnabled) {
        if (settings.riderCardEnabled) setPaymentMethod('rider_card');
        else if (settings.easypaisaEnabled) setPaymentMethod('easypaisa');
      }
    }).catch((error) => console.error('Order settings could not be loaded:', error)).finally(() => setSettingsLoading(false));
  }, [isOpen]);

  useEffect(() => {
    if (!otpResendAt) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [otpResendAt]);

  useEffect(() => {
    setOtpChallengeId('');
    setOtpCode('');
    setOtpDevelopmentCode(null);
    setPhoneVerificationToken('');
    setOtpMessage('');
    setOtpError('');
    setOtpResendAt(0);
  }, [customerPhone, deliveryType]);

  if (!isOpen) return null;

  const subtotal = cartItems.reduce((acc, item) => acc + item.totalPrice, 0);
  const discountAmount = (subtotal * discountPercent) / 100;
  const sstTax = Math.round((subtotal - discountAmount) * (orderSettings.taxPercent / 100));
  const deliveryFee = deliveryType === 'delivery' ? orderSettings.deliveryFee : 0;
  const grandTotal = Math.max(0, subtotal - discountAmount + sstTax + deliveryFee);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (couponCode.trim().toUpperCase() === 'WELCOME10') {
      setDiscountPercent(10);
      setCouponAppliedMsg('10% Karachi Foodie Discount Applied!');
    } else if (couponCode.trim().toUpperCase() === 'WELCOME15') {
      setDiscountPercent(15);
      setCouponAppliedMsg('15% First Order Discount Applied!');
    } else {
      alert('Invalid coupon code. Try KARACHI10 or WELCOME15.');
    }
  };

  const otpRequired = deliveryType === 'delivery'
    ? orderSettings.otpDeliveryRequired
    : orderSettings.otpPickupRequired;
  const resendSeconds = Math.max(0, Math.ceil((otpResendAt - now) / 1000));

  const handleSendOtp = async () => {
    setOtpError('');
    setOtpMessage('');
    if (!customerPhone.trim()) {
      setOtpError('Enter your mobile number first.');
      return;
    }
    setOtpSending(true);
    try {
      const result = await requestPhoneOtp(customerPhone);
      setOtpChallengeId(result.challengeId);
      setOtpDevelopmentCode(result.developmentCode);
      setOtpResendAt(Date.now() + result.resendAfterSeconds * 1000);
      setNow(Date.now());
      setOtpMessage('Verification code sent.');
    } catch (error) {
      setOtpError(error instanceof Error ? error.message : 'Unable to send verification code.');
    } finally {
      setOtpSending(false);
    }
  };

  const handleVerifyOtp = async () => {
    setOtpError('');
    setOtpMessage('');
    if (!otpChallengeId || otpCode.trim().length !== 6) {
      setOtpError('Enter the six-digit verification code.');
      return;
    }
    setOtpVerifying(true);
    try {
      const result = await verifyPhoneOtp(otpChallengeId, customerPhone, otpCode);
      setPhoneVerificationToken(result.verificationToken);
      setOtpMessage('Mobile number verified successfully.');
      setOtpDevelopmentCode(null);
    } catch (error) {
      setOtpError(error instanceof Error ? error.message : 'Unable to verify the code.');
    } finally {
      setOtpVerifying(false);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setOrderError('');
    if (cartItems.length === 0) return;
    if (!orderSettings.acceptingOrders) { setOrderError('Online ordering is temporarily paused.'); return; }
    if (subtotal < orderSettings.minimumOrder) { setOrderError(`Minimum order is Rs. ${orderSettings.minimumOrder.toLocaleString()}.`); return; }
    if (deliveryType === 'delivery' && !orderSettings.deliveryEnabled) { setOrderError('Delivery is currently unavailable.'); return; }
    if (deliveryType === 'pickup' && !orderSettings.pickupEnabled) { setOrderError('Pickup is currently unavailable.'); return; }
    if (!customerName.trim() || !customerPhone.trim()) {
      setOrderError('Please enter your name and phone number.');
      return;
    }
    if (deliveryType === 'delivery' && !deliveryAddress.trim()) {
      setOrderError('Please enter your delivery street address.');
      return;
    }
    if (otpRequired && !phoneVerificationToken) {
      setOrderError('Verify your mobile number before placing the order.');
      return;
    }

    setIsPlacingOrder(true);
    try {
      const order = await createOrder({
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_email: customerEmail || null,
        order_type: deliveryType,
        delivery_address: deliveryType === 'delivery' ? deliveryAddress : null,
        delivery_area: deliveryType === 'delivery' ? selectedArea : null,
        payment_method: paymentMethod,
        coupon_code: couponCode || null,
        subtotal,
        discount_amount: discountAmount,
        tax_amount: sstTax,
        delivery_fee: deliveryFee,
        total_amount: grandTotal,
        customer_notes: customerNotes || null,
        phone_verification_token: phoneVerificationToken || null,
        items: cartItems.map((item) => ({
          menu_item_id: item.menuItem.id || null,
          item_name: item.menuItem.name,
          quantity: item.quantity,
          unit_price: item.totalPrice / item.quantity,
          total_price: item.totalPrice,
          selected_spice: item.selectedSpice || null,
          options: item.options,
          special_instructions: item.specialInstructions || null,
        })),
      });
      setOrderConfirmation({
        orderRef: order.order_number,
        customerName,
        customerPhone,
        deliveryType,
        deliveryAddress: deliveryType === 'delivery' ? deliveryAddress : `Self Pickup at ${settings.address || 'Main Branch'}`,
        grandTotal,
        estDeliveryTime: deliveryType === 'delivery' ? `${orderSettings.estimatedDeliveryMinutes} Minutes` : `${orderSettings.estimatedPickupMinutes} Minutes Pickup`,
        itemsCount: cartItems.reduce((acc, item) => acc + item.quantity, 0)
      });
      onClearCart();
    } catch (error) {
      setOrderError(error instanceof Error ? error.message : 'Unable to place your order. Please try again.');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-zinc-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="absolute inset-0" onClick={onClose} />

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-zinc-900 border-l border-amber-500/30 text-white shadow-2xl flex flex-col justify-between relative">
          
          {/* Header */}
          <div className="bg-zinc-950 p-5 border-b border-amber-900/40 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-5 h-5 text-amber-400" />
              <h3 className="text-lg font-bold font-serif text-white">Your Takeaway & Delivery Cart</h3>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Content */}
          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            
            {orderConfirmation ? (
              /* Confirmation Screen */
              <div className="space-y-5 text-center py-6">
                <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/30">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-bold font-serif text-white">Order Dispatching!</h3>
                <p className="text-xs text-zinc-400">Your order has been received by ${settings.restaurantName}.</p>

                <div className="bg-zinc-950 p-4 rounded-2xl border border-amber-500/40 space-y-2">
                  <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest">ORDER TRACKING REFERENCE</span>
                  <p className="text-2xl font-extrabold font-mono text-amber-400">{orderConfirmation.orderRef}</p>
                </div>

                <div className="space-y-2 text-xs text-zinc-300 bg-zinc-950/60 p-4 rounded-2xl border border-zinc-800 text-left">
                  <p><strong>Customer:</strong> {orderConfirmation.customerName}</p>
                  <p><strong>Phone:</strong> {orderConfirmation.customerPhone}</p>
                  <p><strong>Delivery Address:</strong> {orderConfirmation.deliveryAddress}</p>
                  <p><strong>Estimated Arrival:</strong> <span className="text-amber-400 font-bold">{orderConfirmation.estDeliveryTime}</span></p>
                  <p><strong>Total Payable:</strong> <span className="text-white font-extrabold text-sm">Rs. {orderConfirmation.grandTotal.toLocaleString()}</span></p>
                </div>

                <button
                  onClick={() => {
                    setOrderConfirmation(null);
                    onClose();
                  }}
                  className="w-full bg-amber-500 text-zinc-950 font-bold py-3 rounded-xl text-sm hover:bg-amber-400"
                >
                  Done & Close Cart
                </button>
              </div>
            ) : cartItems.length === 0 ? (
              /* Empty Cart */
              <div className="text-center py-16 space-y-4">
                <ShoppingBag className="w-16 h-16 text-zinc-700 mx-auto" />
                <h4 className="text-lg font-bold text-zinc-300">Your Cart is Empty</h4>
                <p className="text-xs text-zinc-500 max-w-xs mx-auto">
                  Browse our categorized menu to add sizzling Karahis, BBQ skewers, Biryani, or Karak Chai!
                </p>
                <button
                  onClick={onClose}
                  className="bg-amber-500 text-zinc-950 font-bold px-5 py-2.5 rounded-xl text-xs hover:bg-amber-400 transition"
                >
                  Explore Menu Now
                </button>
              </div>
            ) : (
              /* Cart Items List & Form */
              <>
                {/* Items List */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-amber-400 uppercase">Selected Items ({cartItems.length})</span>
                    <button
                      onClick={onClearCart}
                      className="text-[11px] text-red-400 hover:underline flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" /> Clear Cart
                    </button>
                  </div>

                  {cartItems.map((item, index) => (
                    <div
                      key={index}
                      className="bg-zinc-950 p-3.5 rounded-2xl border border-zinc-800 space-y-2 text-xs"
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <h5 className="font-bold text-white font-serif">{item.menuItem.name}</h5>
                          <p className="text-[11px] text-amber-400">{item.selectedSpice}</p>
                        </div>
                        <span className="font-bold text-amber-300">Rs. {item.totalPrice.toLocaleString()}</span>
                      </div>

                      {item.options.length > 0 && (
                        <p className="text-[10px] text-zinc-400">
                          + {item.options.join(', ')}
                        </p>
                      )}

                      {item.specialInstructions && (
                        <p className="text-[10px] text-zinc-400 italic">
                          "{item.specialInstructions}"
                        </p>
                      )}

                      <div className="flex justify-between items-center pt-2 border-t border-zinc-900">
                        <div className="flex items-center gap-2 bg-zinc-900 p-1 rounded-lg border border-zinc-800">
                          <button
                            onClick={() => onUpdateQuantity(index, item.quantity - 1)}
                            className="w-6 h-6 rounded bg-zinc-800 font-bold text-white flex items-center justify-center hover:bg-zinc-700"
                          >
                            -
                          </button>
                          <span className="font-bold text-amber-300 px-1">{item.quantity}</span>
                          <button
                            onClick={() => onUpdateQuantity(index, item.quantity + 1)}
                            className="w-6 h-6 rounded bg-zinc-800 font-bold text-white flex items-center justify-center hover:bg-zinc-700"
                          >
                            +
                          </button>
                        </div>

                        <button
                          onClick={() => onRemoveItem(index)}
                          className="text-zinc-500 hover:text-red-400 transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                    </div>
                  ))}
                </div>

                {/* Coupon Code Applicator */}
                <div className="bg-zinc-950 p-3 rounded-2xl border border-zinc-800 space-y-2">
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        placeholder="Promo Coupon (e.g. KARACHI10)"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white uppercase"
                      />
                    </div>
                    <button
                      type="submit"
                      className="bg-zinc-800 hover:bg-zinc-700 text-amber-300 font-bold px-3 py-2 rounded-xl text-xs"
                    >
                      Apply
                    </button>
                  </form>
                  {couponAppliedMsg && (
                    <p className="text-[11px] text-emerald-400 font-semibold">{couponAppliedMsg}</p>
                  )}
                </div>

                {/* Checkout Details Form */}
                <form onSubmit={handlePlaceOrder} className="space-y-4 pt-2 border-t border-zinc-800">
                  <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider">Delivery & Contact Details</h4>

                  {/* Delivery vs Pickup switch */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => orderSettings.deliveryEnabled && setDeliveryType('delivery')}
                      disabled={!orderSettings.deliveryEnabled}
                      className={`py-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 ${
                        deliveryType === 'delivery'
                          ? 'bg-amber-600 text-white border-amber-400'
                          : 'bg-zinc-950 text-zinc-400 border-zinc-800'
                      }`}
                    >
                      <Truck className="w-3.5 h-3.5" /> Doorstep Delivery
                    </button>
                    <button
                      type="button"
                      onClick={() => orderSettings.pickupEnabled && setDeliveryType('pickup')}
                      disabled={!orderSettings.pickupEnabled}
                      className={`py-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 ${
                        deliveryType === 'pickup'
                          ? 'bg-amber-600 text-white border-amber-400'
                          : 'bg-zinc-950 text-zinc-400 border-zinc-800'
                      }`}
                    >
                      <MapPin className="w-3.5 h-3.5" /> Self Takeaway Pickup
                    </button>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="text-[11px] font-semibold text-zinc-400 block mb-1">Your Full Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Ali Reza"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold text-zinc-400 block mb-1">WhatsApp / Phone *</label>
                      <input
                        type="tel"
                        required
                        placeholder="+92 300 1234567"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>

                    {otpRequired && (
                      <div className="rounded-2xl border border-amber-800/60 bg-amber-950/20 p-3 space-y-3">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <ShieldCheck className={`w-4 ${phoneVerificationToken ? 'text-emerald-400' : 'text-amber-400'}`} />
                            <div><p className="text-xs font-bold">Mobile verification required</p><p className="text-[10px] text-zinc-400">The PIN is valid for {orderSettings.otpExpiryMinutes} minutes.</p></div>
                          </div>
                          {phoneVerificationToken && <span className="rounded-full bg-emerald-950 px-2 py-1 text-[10px] font-bold text-emerald-300">Verified</span>}
                        </div>

                        {!phoneVerificationToken && (
                          <>
                            <button
                              type="button"
                              onClick={() => void handleSendOtp()}
                              disabled={otpSending || resendSeconds > 0}
                              className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-700 px-3 py-2 text-xs font-bold text-amber-300 disabled:opacity-50"
                            >
                              <Send className="w-3.5" />
                              {otpSending ? 'Sending…' : resendSeconds > 0 ? `Resend in ${resendSeconds}s` : otpChallengeId ? 'Resend PIN' : 'Send verification PIN'}
                            </button>

                            {otpDevelopmentCode && (
                              <div className="rounded-xl border border-blue-800 bg-blue-950/40 p-3 text-xs text-blue-200">
                                Development PIN: <strong className="font-mono text-base tracking-widest">{otpDevelopmentCode}</strong>
                              </div>
                            )}

                            {otpChallengeId && (
                              <div className="flex gap-2">
                                <div className="relative flex-1">
                                  <KeyRound className="absolute left-3 top-2.5 w-4 text-zinc-500" />
                                  <input
                                    inputMode="numeric"
                                    maxLength={6}
                                    placeholder="6-digit PIN"
                                    value={otpCode}
                                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950 py-2 pl-9 pr-3 text-xs tracking-widest"
                                  />
                                </div>
                                <button type="button" onClick={() => void handleVerifyOtp()} disabled={otpVerifying || otpCode.length !== 6} className="rounded-xl bg-amber-600 px-4 text-xs font-bold disabled:opacity-50">{otpVerifying ? 'Checking…' : 'Verify'}</button>
                              </div>
                            )}
                          </>
                        )}

                        {otpMessage && <p className="text-xs text-emerald-400">{otpMessage}</p>}
                        {otpError && <p className="text-xs text-red-300">{otpError}</p>}
                      </div>
                    )}

                    <div>
                      <label className="text-[11px] font-semibold text-zinc-400 block mb-1">Email (optional)</label>
                      <input type="email" placeholder="you@example.com" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white" />
                    </div>

                    {deliveryType === 'delivery' && (
                      <div>
                        <label className="text-[11px] font-semibold text-zinc-400 block mb-1">Street Address in Karachi *</label>
                        <textarea
                          rows={2}
                          required
                          placeholder="House / Flat No, Street, Landmark..."
                          value={deliveryAddress}
                          onChange={(e) => setDeliveryAddress(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white"
                        />
                      </div>
                    )}

                    <div>
                      <label className="text-[11px] font-semibold text-zinc-400 block mb-1">Order notes (optional)</label>
                      <textarea rows={2} placeholder="Delivery landmark or other instructions" value={customerNotes} onChange={(e) => setCustomerNotes(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white" />
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold text-zinc-400 block mb-1">Payment Method:</label>
                      <select
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value as any)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                      >
                        {orderSettings.cashEnabled && <option value="cod">Cash on Delivery / Pickup</option>}
                        {orderSettings.riderCardEnabled && <option value="rider_card">Card Swiper on Rider Arrival</option>}
                        {orderSettings.easypaisaEnabled && <option value="easypaisa">EasyPaisa / JazzCash Direct</option>}
                      </select>
                    </div>
                  </div>

                  {/* Summary Breakdown */}
                  <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800 space-y-1.5 text-xs">
                    <div className="flex justify-between text-zinc-400">
                      <span>Subtotal:</span>
                      <span>Rs. {subtotal.toLocaleString()}</span>
                    </div>
                    {discountAmount > 0 && (
                      <div className="flex justify-between text-emerald-400">
                        <span>Discount ({discountPercent}%):</span>
                        <span>-Rs. {discountAmount.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-zinc-400">
                      <span>{orderSettings.taxPercent}% Tax:</span>
                      <span>Rs. {sstTax.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-zinc-400">
                      <span>Delivery Rider Fee:</span>
                      <span>Rs. {deliveryFee}</span>
                    </div>
                    <div className="flex justify-between font-extrabold text-sm text-white pt-2 border-t border-zinc-800">
                      <span>Grand Total:</span>
                      <span className="text-amber-400">Rs. {grandTotal.toLocaleString()}</span>
                    </div>
                  </div>

                  {settingsLoading && <p className="text-xs text-zinc-400">Loading current order settings…</p>}
                  {!orderSettings.acceptingOrders && <p className="rounded-xl border border-amber-800 bg-amber-950/40 p-3 text-xs text-amber-300">Online ordering is temporarily paused by the restaurant.</p>}
                  {orderSettings.minimumOrder > 0 && subtotal < orderSettings.minimumOrder && <p className="text-xs text-zinc-400">Minimum order: Rs. {orderSettings.minimumOrder.toLocaleString()}</p>}
                  {orderError && <p className="rounded-xl border border-red-800 bg-red-950/40 p-3 text-xs text-red-300">{orderError}</p>}

                  <button
                    type="submit"
                    disabled={isPlacingOrder || settingsLoading || !orderSettings.acceptingOrders || subtotal < orderSettings.minimumOrder || (otpRequired && !phoneVerificationToken)}
                    className="w-full bg-gradient-to-r from-amber-500 via-orange-600 to-red-600 hover:from-amber-400 hover:to-red-500 text-zinc-950 font-extrabold py-3.5 rounded-xl text-sm transition shadow-lg flex items-center justify-center gap-2"
                  >
                    {isPlacingOrder ? 'Processing Order...' : `Confirm Takeaway Order (Rs. ${grandTotal.toLocaleString()})`}
                  </button>
                </form>
              </>
            )}

          </div>

        </div>
      </div>
    </div>
  );
};
