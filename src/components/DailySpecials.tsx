import React, { useState, useEffect, useMemo } from 'react';
import { 
  Flame, 
  Timer, 
  Sparkles, 
  Plus, 
  Minus, 
  Heart, 
  ShoppingBag, 
  Check, 
  TrendingDown,
  ArrowRight
} from 'lucide-react';
import { Product, ProductUnitOption, CartItem } from '../types';

interface DailySpecialsProps {
  products: Product[];
  onOpenProductDetails: (product: Product) => void;
  cartItems: CartItem[];
  onAddToCart: (product: Product, option: ProductUnitOption) => void;
  onUpdateQuantity: (cartItemId: string, newQuantity: number) => void;
  wishlistProductIds: string[];
  onToggleWishlist: (product: Product, e: React.MouseEvent) => void;
}

export const DailySpecials: React.FC<DailySpecialsProps> = ({
  products,
  onOpenProductDetails,
  cartItems,
  onAddToCart,
  onUpdateQuantity,
  wishlistProductIds,
  onToggleWishlist
}) => {
  // Select 3 featured specials
  const specials = useMemo(() => {
    // Look for curated flagship products first
    const preferredIds = [
      'prod-combo-kitchen-essentials',
      'prod-palak-leafy',
      'prod-apple-shimla'
    ];

    const picked = preferredIds
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p));

    if (picked.length >= 3) {
      return picked.slice(0, 3);
    }

    // Fallback: pick products with highest percentage discount
    const remaining = products
      .filter((p) => !picked.some((item) => item.id === p.id))
      .sort((a, b) => {
        const discA = (a.unitOptions[0].mrp - a.unitOptions[0].price) / a.unitOptions[0].mrp;
        const discB = (b.unitOptions[0].mrp - b.unitOptions[0].price) / b.unitOptions[0].mrp;
        return discB - discA;
      });

    return [...picked, ...remaining].slice(0, 3);
  }, [products]);

  // Countdown timer logic (counting down to midnight / next cycle)
  const [timeLeft, setTimeLeft] = useState<{ hours: number; minutes: number; seconds: number }>({
    hours: 7,
    minutes: 42,
    seconds: 19
  });

  useEffect(() => {
    const calculateTimeRemaining = () => {
      const now = new Date();
      // Calculate remaining time until next 11:59:59 PM today
      const midnight = new Date(now);
      midnight.setHours(23, 59, 59, 999);
      const diff = Math.max(0, midnight.getTime() - now.getTime());

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      return { hours, minutes, seconds };
    };

    setTimeLeft(calculateTimeRemaining());
    const interval = setInterval(() => {
      setTimeLeft(calculateTimeRemaining());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  if (specials.length === 0) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="bg-gradient-to-br from-amber-500/10 via-emerald-500/10 to-emerald-600/5 rounded-3xl p-5 sm:p-7 border border-amber-300/60 shadow-xs relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-60 h-60 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Section Header */}
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 bg-amber-500 text-slate-950 font-black text-[11px] px-2.5 py-1 rounded-full uppercase tracking-wider shadow-xs">
                <Flame className="w-3.5 h-3.5 fill-slate-950 text-slate-950 animate-bounce" />
                Daily Specials
              </span>
              <span className="text-xs font-bold text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded-full border border-amber-200">
                Limited Morning Batches
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Today's Flash Harvest Deals
            </h2>
            <p className="text-xs text-slate-600">
              Handpicked seasonal produce at special promotional prices. Once sold out, prices return to standard.
            </p>
          </div>

          {/* Countdown Clock */}
          <div className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2.5 rounded-2xl shadow-md border border-slate-800 flex-shrink-0 self-start md:self-auto">
            <Timer className="w-4 h-4 text-amber-400 animate-pulse flex-shrink-0" />
            <div className="flex flex-col">
              <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">
                Deals Expire In
              </span>
              <div className="flex items-center gap-1 font-mono font-black text-sm text-amber-300">
                <span className="bg-slate-800 px-1.5 py-0.5 rounded-md min-w-[24px] text-center">
                  {String(timeLeft.hours).padStart(2, '0')}
                </span>
                <span>:</span>
                <span className="bg-slate-800 px-1.5 py-0.5 rounded-md min-w-[24px] text-center">
                  {String(timeLeft.minutes).padStart(2, '0')}
                </span>
                <span>:</span>
                <span className="bg-slate-800 px-1.5 py-0.5 rounded-md min-w-[24px] text-center">
                  {String(timeLeft.seconds).padStart(2, '0')}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Featured Specials Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 relative z-10">
          {specials.map((product, idx) => {
            const defaultOpt = product.unitOptions[0];
            const discountPercent = Math.round(
              ((defaultOpt.mrp - defaultOpt.price) / defaultOpt.mrp) * 100
            );
            const savingsAmount = defaultOpt.mrp - defaultOpt.price;
            const isWishlisted = wishlistProductIds.includes(product.id);
            const cartItem = cartItems.find((ci) => ci.productId === product.id);

            // Mock claiming urgency percentage based on index for realism
            const claimedPct = [84, 76, 91][idx % 3];
            const remainingUnits = [7, 12, 4][idx % 3];

            return (
              <div
                key={product.id}
                onClick={() => onOpenProductDetails(product)}
                className="bg-white rounded-3xl border border-slate-200/90 hover:border-amber-400 shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between cursor-pointer group relative"
              >
                {/* Image Section */}
                <div className="relative pt-[60%] sm:pt-[65%] w-full bg-slate-100 overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80';
                    }}
                  />

                  {/* Gradient shadow for text visibility */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

                  {/* Big Discount Badge */}
                  <div className="absolute top-3 left-3 z-20 flex items-center gap-1 bg-gradient-to-r from-rose-600 to-amber-600 text-white font-black text-xs px-2.5 py-1 rounded-full shadow-md">
                    <TrendingDown className="w-3.5 h-3.5" />
                    <span>{discountPercent}% OFF</span>
                  </div>

                  {/* Wishlist Button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleWishlist(product, e);
                    }}
                    className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-slate-600 hover:text-rose-600 shadow-sm backdrop-blur-xs flex items-center justify-center transition active:scale-90 cursor-pointer"
                    title={isWishlisted ? 'Remove from favorites' : 'Save to favorites'}
                  >
                    <Heart
                      className={`w-4 h-4 transition-colors ${
                        isWishlisted ? 'fill-rose-500 text-rose-500 scale-110' : 'text-slate-600'
                      }`}
                    />
                  </button>

                  {/* Farm harvest stamp */}
                  <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white text-[10px] font-medium z-10">
                    <span className="bg-black/60 backdrop-blur-xs px-2 py-0.5 rounded-md truncate max-w-[150px]">
                      📍 {product.origin}
                    </span>
                    <span className="bg-emerald-600/90 px-2 py-0.5 rounded-md font-bold">
                      {product.harvestTime || 'Fresh Today'}
                    </span>
                  </div>
                </div>

                {/* Content Section */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-base leading-snug group-hover:text-emerald-700 transition-colors line-clamp-1">
                      {product.name}
                    </h3>
                    {product.hindiName && (
                      <p className="text-xs font-semibold text-emerald-800">
                        {product.hindiName}
                      </p>
                    )}

                    {/* Stock Claimed Progress Bar */}
                    <div className="mt-2.5 bg-amber-50 p-2 rounded-xl border border-amber-200/70 space-y-1">
                      <div className="flex items-center justify-between text-[10px] font-bold text-amber-900">
                        <span>🔥 Only {remainingUnits} packs left</span>
                        <span className="text-amber-700">{claimedPct}% Claimed</span>
                      </div>
                      <div className="w-full bg-amber-200 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-amber-500 h-full rounded-full"
                          style={{ width: `${claimedPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Price and Add to Basket Action */}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-black text-lg text-slate-900">
                          ₹{defaultOpt.price}
                        </span>
                        <span className="text-xs text-slate-400 line-through">
                          ₹{defaultOpt.mrp}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-700 block">
                        Save ₹{savingsAmount} ({defaultOpt.label})
                      </span>
                    </div>

                    {cartItem ? (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="flex items-center bg-emerald-700 text-white rounded-xl px-1.5 py-1 shadow-md shadow-emerald-700/20"
                      >
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onUpdateQuantity(cartItem.cartItemId, cartItem.quantity - 1);
                          }}
                          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-emerald-800 active:scale-95 transition cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold">
                          {cartItem.quantity}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onUpdateQuantity(cartItem.cartItemId, cartItem.quantity + 1);
                          }}
                          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-emerald-800 active:scale-95 transition cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onAddToCart(product, defaultOpt);
                        }}
                        className="flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-600 active:scale-95 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-md shadow-amber-500/20 transition cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Grab Deal</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
