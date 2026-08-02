import React, { useState } from 'react';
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
  CheckCircle2
} from 'lucide-react';
import { CartItem } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (index: number, newQty: number) => void;
  onRemoveItem: (index: number) => void;
  onClearCart: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart
}) => {
  const [couponCode, setCouponCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [couponAppliedMsg, setCouponAppliedMsg] = useState<string | null>(null);

  const [deliveryType, setDeliveryType] = useState<'delivery' | 'pickup'>('delivery');
  const [selectedArea, setSelectedArea] = useState('Clifton (Blocks 1-9)');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'rider_card' | 'easypaisa'>('cod');

  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderConfirmation, setOrderConfirmation] = useState<any | null>(null);

  if (!isOpen) return null;

  const subtotal = cartItems.reduce((acc, item) => acc + item.totalPrice, 0);
  const discountAmount = (subtotal * discountPercent) / 100;
  const sstTax = Math.round((subtotal - discountAmount) * 0.13); // 13% Sindh Sales Tax
  const deliveryFee = deliveryType === 'delivery' ? 180 : 0;
  const grandTotal = Math.max(0, subtotal - discountAmount + sstTax + deliveryFee);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (couponCode.trim().toUpperCase() === 'KARACHI10' || couponCode.trim().toUpperCase() === 'KOLACHI10') {
      setDiscountPercent(10);
      setCouponAppliedMsg('10% Karachi Foodie Discount Applied!');
    } else if (couponCode.trim().toUpperCase() === 'WELCOME15') {
      setDiscountPercent(15);
      setCouponAppliedMsg('15% First Order Discount Applied!');
    } else {
      alert('Invalid coupon code. Try KARACHI10 or WELCOME15.');
    }
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;
    if (!customerName.trim() || !customerPhone.trim()) {
      alert('Please enter your name and phone number.');
      return;
    }
    if (deliveryType === 'delivery' && !deliveryAddress.trim()) {
      alert('Please enter your delivery street address.');
      return;
    }

    setIsPlacingOrder(true);

    setTimeout(() => {
      const orderRef = `KHI-ORD-${Math.floor(10000 + Math.random() * 90000)}`;
      setOrderConfirmation({
        orderRef,
        customerName,
        customerPhone,
        deliveryType,
        deliveryAddress: deliveryType === 'delivery' ? deliveryAddress : 'Self Pickup at Clifton Branch',
        grandTotal,
        estDeliveryTime: deliveryType === 'delivery' ? '35 - 45 Minutes' : '20 Minutes Pickup',
        itemsCount: cartItems.reduce((acc, item) => acc + item.quantity, 0)
      });
      setIsPlacingOrder(false);
      onClearCart();
    }, 1200);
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
                <p className="text-xs text-zinc-400">Your order has been received by our head chef at Kolachi Flame Karachi.</p>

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
                      onClick={() => setDeliveryType('delivery')}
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
                      onClick={() => setDeliveryType('pickup')}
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
                      <label className="text-[11px] font-semibold text-zinc-400 block mb-1">Payment Method:</label>
                      <select
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value as any)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                      >
                        <option value="cod">Cash on Delivery / Pickup</option>
                        <option value="rider_card">Card Swiper on Rider Arrival</option>
                        <option value="easypaisa">EasyPaisa / JazzCash Direct</option>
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
                      <span>13% Sindh Sales Tax (SST):</span>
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

                  <button
                    type="submit"
                    disabled={isPlacingOrder}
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
