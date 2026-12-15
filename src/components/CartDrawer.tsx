import React, { useState } from 'react';
import { 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingBag, 
  ArrowRight, 
  Tag, 
  Sparkles, 
  Check, 
  MapPin, 
  Clock, 
  CreditCard, 
  Truck, 
  AlertCircle,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { CartItem, Address, Order, Coupon } from '../types';
import { SAMPLE_COUPONS } from '../data/sampleProducts';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (cartItemId: string, newQuantity: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onClearCart: () => void;
  addresses: Address[];
  onAddNewAddress: () => void;
  onPlaceOrder: (orderPayload: {
    deliveryAddress: Address;
    deliverySlot: string;
    deliveryInstructions?: string;
    paymentMethod: 'cod' | 'upi' | 'card';
    couponCode?: string;
    discount: number;
    subtotal: number;
    deliveryFee: number;
    packagingFee: number;
    total: number;
  }) => Promise<Order>;
  onOrderSuccess: (order: Order) => void;
}

const DELIVERY_THRESHOLD = 299;
const STANDARD_DELIVERY_FEE = 30;
const PACKAGING_FEE = 5;

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  addresses,
  onAddNewAddress,
  onPlaceOrder,
  onOrderSuccess
}) => {
  if (!isOpen) return null;

  const [viewMode, setViewMode] = useState<'cart' | 'checkout'>('cart');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');

  // Checkout Form State
  const defaultAddress = addresses.find((a) => a.isDefault) || addresses[0];
  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    defaultAddress ? defaultAddress.id : ''
  );
  const [selectedSlot, setSelectedSlot] = useState<string>('Morning (6:00 AM - 9:00 AM)');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'upi' | 'card'>('upi');
  const [deliveryInstructions, setDeliveryInstructions] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Calculations
  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.selectedOption.price * item.quantity,
    0
  );

  const deliveryFee = subtotal >= DELIVERY_THRESHOLD || subtotal === 0 ? 0 : STANDARD_DELIVERY_FEE;
  
  let discount = 0;
  if (appliedCoupon && subtotal >= appliedCoupon.minOrder) {
    if (appliedCoupon.discountType === 'percentage') {
      discount = Math.round((subtotal * appliedCoupon.discountValue) / 100);
      if (appliedCoupon.maxDiscount && discount > appliedCoupon.maxDiscount) {
        discount = appliedCoupon.maxDiscount;
      }
    } else {
      discount = appliedCoupon.discountValue;
    }
  }

  const total = Math.max(0, subtotal + deliveryFee + (subtotal > 0 ? PACKAGING_FEE : 0) - discount);
  const amountNeededForFreeDelivery = Math.max(0, DELIVERY_THRESHOLD - subtotal);
  const freeDeliveryProgress = Math.min(100, (subtotal / DELIVERY_THRESHOLD) * 100);

  const handleApplyCoupon = (codeToApply?: string) => {
    const code = (codeToApply || couponInput).trim().toUpperCase();
    setCouponError('');
    const found = SAMPLE_COUPONS.find((c) => c.code === code);
    if (!found) {
      setCouponError('Invalid promo code. Try NITINFRESH or FIRST50.');
      return;
    }
    if (subtotal < found.minOrder) {
      setCouponError(`Minimum order of ₹${found.minOrder} required for ${found.code}.`);
      return;
    }
    setAppliedCoupon(found);
    setCouponInput(found.code);
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput('');
    setCouponError('');
  };

  const handleCheckoutSubmit = async () => {
    const activeAddress = addresses.find((a) => a.id === selectedAddressId) || addresses[0];
    if (!activeAddress) {
      alert('Please add or select a delivery address');
      return;
    }

    try {
      setIsSubmitting(true);
      const newOrder = await onPlaceOrder({
        deliveryAddress: activeAddress,
        deliverySlot: selectedSlot,
        deliveryInstructions,
        paymentMethod,
        couponCode: appliedCoupon?.code,
        discount,
        subtotal,
        deliveryFee,
        packagingFee: PACKAGING_FEE,
        total
      });
      setIsSubmitting(false);
      onOrderSuccess(newOrder);
      onClose();
    } catch (e) {
      setIsSubmitting(false);
      console.error(e);
      alert('Failed to place demonstration order.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200">
      <div 
        className="bg-white w-full max-w-lg h-full flex flex-col shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white z-10">
          <div className="flex items-center gap-2.5">
            {viewMode === 'checkout' && (
              <button
                onClick={() => setViewMode('cart')}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
              >
                ←
              </button>
            )}
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-extrabold text-slate-900 text-base">
                {viewMode === 'cart' ? 'My Harvest Basket' : 'Checkout & Delivery'}
              </h2>
              <p className="text-xs text-slate-500">
                {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Delivery Bar */}
        {cartItems.length > 0 && (
          <div className="bg-emerald-50/80 px-4 py-2.5 border-b border-emerald-100/80 text-xs text-emerald-950">
            <div className="flex items-center justify-between mb-1.5 font-semibold">
              <div className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-emerald-600" />
                <span>
                  {amountNeededForFreeDelivery === 0
                    ? '🎉 You unlocked FREE Delivery!'
                    : `Add ₹${amountNeededForFreeDelivery} more for FREE Delivery`}
                </span>
              </div>
              <span className="text-[11px] font-bold text-emerald-700">
                ₹{subtotal}/₹{DELIVERY_THRESHOLD}
              </span>
            </div>
            <div className="w-full bg-emerald-200/60 rounded-full h-1.5 overflow-hidden">
              <div 
                className="bg-emerald-600 h-full rounded-full transition-all duration-300"
                style={{ width: `${freeDeliveryProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Empty State */}
        {cartItems.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-20 h-20 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
              <ShoppingBag className="w-10 h-10 opacity-70" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Your basket is empty</h3>
            <p className="text-xs text-slate-500 max-w-xs mt-1.5 mb-6">
              Pick fresh, hand-sorted vegetables and farm-harvested fruits for your kitchen.
            </p>
            <button
              onClick={onClose}
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/20 cursor-pointer"
            >
              Start Shopping Now
            </button>
          </div>
        ) : viewMode === 'cart' ? (
          /* CART VIEW */
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Items list */}
            <div className="space-y-3">
              {cartItems.map((item) => (
                <div
                  key={item.cartItemId}
                  className="bg-white rounded-2xl border border-slate-200/80 p-3 flex items-center gap-3 shadow-xs hover:border-emerald-200 transition"
                >
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-16 h-16 rounded-xl object-cover bg-slate-50 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-xs text-slate-900 truncate">
                      {item.product.name}
                    </h4>
                    <p className="text-[11px] text-emerald-800 font-semibold">
                      {item.selectedOption.label}
                    </p>
                    <div className="flex items-baseline gap-1 mt-0.5">
                      <span className="font-extrabold text-sm text-slate-900">
                        ₹{item.selectedOption.price * item.quantity}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        (₹{item.selectedOption.price} each)
                      </span>
                    </div>
                  </div>

                  {/* Quantity Stepper */}
                  <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200">
                    <button
                      onClick={() => onUpdateQuantity(item.cartItemId, item.quantity - 1)}
                      className="w-6 h-6 rounded-lg bg-white text-slate-700 hover:text-rose-600 flex items-center justify-center shadow-xs cursor-pointer"
                      title={item.quantity === 1 ? 'Remove item' : 'Decrease quantity'}
                    >
                      {item.quantity === 1 ? (
                        <Trash2 className="w-3 h-3 text-rose-500" />
                      ) : (
                        <Minus className="w-3 h-3" />
                      )}
                    </button>
                    <span className="w-5 text-center text-xs font-bold text-slate-800">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => onUpdateQuantity(item.cartItemId, item.quantity + 1)}
                      className="w-6 h-6 rounded-lg bg-white text-slate-700 hover:text-emerald-700 flex items-center justify-center shadow-xs cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Coupons Section */}
            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 mb-2">
                <Tag className="w-3.5 h-3.5 text-emerald-600" />
                <span>Offers & Coupons</span>
              </div>

              {appliedCoupon ? (
                <div className="flex items-center justify-between p-2.5 bg-emerald-100/70 border border-emerald-300 rounded-xl text-emerald-950 text-xs">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 flex-shrink-0" />
                    <div>
                      <span className="font-extrabold uppercase">{appliedCoupon.code}</span>
                      <p className="text-[10px] text-emerald-800">Applied! You saved ₹{discount}</p>
                    </div>
                  </div>
                  <button
                    onClick={handleRemoveCoupon}
                    className="text-xs text-rose-600 hover:text-rose-800 font-bold cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Enter coupon code (e.g. NITINFRESH)"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      className="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs uppercase font-medium focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30"
                    />
                    <button
                      onClick={() => handleApplyCoupon()}
                      className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                  {couponError && (
                    <p className="text-[11px] text-rose-600 font-medium">{couponError}</p>
                  )}

                  {/* Quick Click Coupons */}
                  <div className="pt-1 flex flex-wrap gap-1.5">
                    {SAMPLE_COUPONS.map((c) => (
                      <button
                        key={c.code}
                        onClick={() => handleApplyCoupon(c.code)}
                        className="text-[10px] bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 px-2.5 py-1 rounded-lg border border-dashed border-emerald-300 font-bold cursor-pointer"
                      >
                        🏷️ {c.code}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Bill Details */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-2 text-xs">
              <span className="font-bold text-slate-900 uppercase tracking-wider text-[11px] block">
                Bill Summary
              </span>
              <div className="flex justify-between text-slate-600">
                <span>Items Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span className="flex items-center gap-1">
                  Delivery Fee
                  {deliveryFee === 0 && (
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1 rounded">
                      FREE
                    </span>
                  )}
                </span>
                <span>{deliveryFee === 0 ? '₹0' : `₹${deliveryFee}`}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Eco Packaging & Handling</span>
                <span>₹{PACKAGING_FEE}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Coupon Discount</span>
                  <span>- ₹{discount}</span>
                </div>
              )}
              <div className="pt-2 border-t border-slate-200 flex justify-between font-extrabold text-sm text-slate-900">
                <span>To Pay (Demo)</span>
                <span>₹{total}</span>
              </div>
            </div>
          </div>
        ) : (
          /* CHECKOUT VIEW */
          <div className="flex-1 overflow-y-auto p-4 space-y-5">
            {/* Address Selection */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                  Delivery Address
                </span>
                <button
                  onClick={onAddNewAddress}
                  className="text-xs font-bold text-emerald-700 hover:text-emerald-900 cursor-pointer"
                >
                  + Add New
                </button>
              </div>

              {addresses.length === 0 ? (
                <div className="p-4 border border-dashed border-slate-300 rounded-2xl text-center">
                  <p className="text-xs text-slate-500 mb-2">No addresses saved yet.</p>
                  <button
                    onClick={onAddNewAddress}
                    className="px-3 py-1.5 bg-emerald-600 text-white rounded-xl text-xs font-bold"
                  >
                    Add Address
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {addresses.map((addr) => {
                    const isSelected = selectedAddressId === addr.id;
                    return (
                      <div
                        key={addr.id}
                        onClick={() => setSelectedAddressId(addr.id)}
                        className={`p-3 rounded-2xl border cursor-pointer transition text-xs ${
                          isSelected
                            ? 'border-emerald-600 bg-emerald-50/60 ring-1 ring-emerald-600'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold text-slate-900">
                          <span className="capitalize flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-600 inline-block" />
                            {addr.type} • {addr.name}
                          </span>
                          <span className="text-[10px] text-slate-500">{addr.phone}</span>
                        </div>
                        <p className="text-slate-600 mt-1">
                          {addr.flat}, {addr.area}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {addr.landmark ? `${addr.landmark}, ` : ''}{addr.city} - {addr.pincode}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Delivery Slot */}
            <div>
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <Clock className="w-3.5 h-3.5 text-emerald-600" />
                Select Delivery Slot
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  'Morning (6:00 AM - 9:00 AM)',
                  'Midday (11:00 AM - 2:00 PM)',
                  'Evening (5:00 PM - 8:00 PM)',
                  '⚡ Express (90 Minutes)'
                ].map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedSlot(slot)}
                    className={`p-2.5 rounded-xl border text-left font-medium transition cursor-pointer ${
                      selectedSlot === slot
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-bold'
                        : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            {/* Delivery Instructions */}
            <div>
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider block mb-1.5">
                Delivery Instructions (Optional)
              </span>
              <input
                type="text"
                placeholder="e.g. Ring bell twice, leave with guard, etc."
                value={deliveryInstructions}
                onChange={(e) => setDeliveryInstructions(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30"
              />
            </div>

            {/* Payment Method */}
            <div>
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
                Payment Method (Demonstration)
              </span>
              <div className="space-y-2 text-xs">
                <div
                  onClick={() => setPaymentMethod('upi')}
                  className={`p-3 rounded-2xl border cursor-pointer flex items-center justify-between ${
                    paymentMethod === 'upi'
                      ? 'border-emerald-600 bg-emerald-50/60 font-bold text-emerald-950'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-base">📱</span>
                    <div>
                      <p>UPI Instant (GPay / PhonePe / Paytm)</p>
                      <p className="text-[10px] text-slate-500 font-normal">Fastest & 100% contactless</p>
                    </div>
                  </div>
                  {paymentMethod === 'upi' && <Check className="w-4 h-4 text-emerald-600" />}
                </div>

                <div
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-3 rounded-2xl border cursor-pointer flex items-center justify-between ${
                    paymentMethod === 'cod'
                      ? 'border-emerald-600 bg-emerald-50/60 font-bold text-emerald-950'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-base">💵</span>
                    <div>
                      <p>Cash on Delivery (COD)</p>
                      <p className="text-[10px] text-slate-500 font-normal">Inspect harvest at doorstep then pay</p>
                    </div>
                  </div>
                  {paymentMethod === 'cod' && <Check className="w-4 h-4 text-emerald-600" />}
                </div>

                <div
                  onClick={() => setPaymentMethod('card')}
                  className={`p-3 rounded-2xl border cursor-pointer flex items-center justify-between ${
                    paymentMethod === 'card'
                      ? 'border-emerald-600 bg-emerald-50/60 font-bold text-emerald-950'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-base">💳</span>
                    <div>
                      <p>Credit / Debit Card</p>
                      <p className="text-[10px] text-slate-500 font-normal">Visa, Mastercard, RuPay</p>
                    </div>
                  </div>
                  {paymentMethod === 'card' && <Check className="w-4 h-4 text-emerald-600" />}
                </div>
              </div>
            </div>

            {/* Clear Demonstration Warning Notice */}
            <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Demonstration Order Flow</p>
                <p className="text-[11px] leading-tight text-amber-800">
                  This checkout logs a test order in the store pipeline. No real credit card or bank is charged. You will be able to track live status advances immediately!
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Footer Action Button */}
        {cartItems.length > 0 && (
          <div className="p-4 bg-white border-t border-slate-200/80 safe-bottom">
            {viewMode === 'cart' ? (
              <button
                onClick={() => setViewMode('checkout')}
                className="w-full flex items-center justify-between px-5 py-3.5 bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white rounded-2xl font-bold text-sm shadow-lg shadow-emerald-600/30 transition cursor-pointer"
              >
                <div>
                  <span className="text-[10px] opacity-80 block uppercase tracking-wider text-left">
                    {cartItems.length} items • Total
                  </span>
                  <span className="text-base font-black">₹{total}</span>
                </div>
                <div className="flex items-center gap-1">
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </button>
            ) : (
              <button
                onClick={handleCheckoutSubmit}
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 py-3.5 bg-emerald-700 hover:bg-emerald-800 active:scale-98 text-white rounded-2xl font-bold text-sm shadow-lg shadow-emerald-700/30 transition cursor-pointer disabled:opacity-70"
              >
                {isSubmitting ? (
                  <span>Logging Demo Order...</span>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Place Order (Pay ₹{total})</span>
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
