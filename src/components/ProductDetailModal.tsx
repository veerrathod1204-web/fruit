import React, { useState } from 'react';
import { 
  X, 
  Star, 
  ShieldCheck, 
  Clock, 
  MapPin, 
  Plus, 
  Minus, 
  ShoppingBag, 
  Sparkles, 
  Info,
  CheckCircle2,
  Heart
} from 'lucide-react';
import { Product, ProductUnitOption } from '../types';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, option: ProductUnitOption, quantity: number) => void;
  existingCartQuantity?: number;
  isWishlisted?: boolean;
  onToggleWishlist?: (product: Product) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
  existingCartQuantity = 0,
  isWishlisted = false,
  onToggleWishlist
}) => {
  if (!product) return null;

  const [selectedOption, setSelectedOption] = useState<ProductUnitOption>(
    product.unitOptions[0]
  );
  const [packQuantity, setPackQuantity] = useState<number>(1);

  const discountPercent = Math.round(
    ((selectedOption.mrp - selectedOption.price) / selectedOption.mrp) * 100
  );

  const totalPrice = selectedOption.price * packQuantity;

  const handleAdd = () => {
    onAddToCart(product, selectedOption, packQuantity);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-t-3xl sm:rounded-3xl max-w-2xl w-full max-h-[92vh] sm:max-h-[85vh] flex flex-col overflow-hidden shadow-2xl border border-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header / Close Bar */}
        <div className="relative">
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-xs transition cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Favorite button */}
          <button
            onClick={() => onToggleWishlist && onToggleWishlist(product)}
            className="absolute top-4 left-4 z-20 w-9 h-9 rounded-full bg-white/80 hover:bg-white text-slate-700 flex items-center justify-center backdrop-blur-xs transition cursor-pointer"
            aria-label={isWishlisted ? 'Remove from favorites' : 'Save to favorites'}
            title={isWishlisted ? 'Remove from favorites' : 'Save to favorites'}
          >
            <Heart className={`w-4 h-4 transition-colors ${isWishlisted ? 'fill-rose-500 text-rose-500' : 'text-slate-600'}`} />
          </button>

          {/* Big Photo */}
          <div className="relative h-64 sm:h-72 w-full bg-slate-100 overflow-hidden">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80';
              }}
            />
            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

            {/* Badges on image */}
            <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
              <div className="flex flex-wrap gap-1.5">
                {product.isOrganic && (
                  <span className="bg-emerald-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
                    <Sparkles className="w-3 h-3 text-amber-300" />
                    100% Organic Certified
                  </span>
                )}
                {discountPercent > 0 && (
                  <span className="bg-amber-500 text-slate-950 text-[11px] font-extrabold px-2 py-1 rounded-full shadow-sm">
                    {discountPercent}% OFF
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1 bg-black/60 backdrop-blur-xs text-white text-xs font-bold px-2.5 py-1 rounded-full">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>{product.rating.toFixed(1)}</span>
                <span className="text-white/60 text-[10px]">({product.reviewCount})</span>
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable details */}
        <div className="overflow-y-auto p-5 space-y-5">
          {/* Title & Origin */}
          <div>
            <div className="flex items-center gap-2 text-xs text-emerald-800 font-semibold mb-1">
              <MapPin className="w-3.5 h-3.5 text-emerald-600" />
              <span>{product.origin}</span>
              {product.harvestTime && (
                <>
                  <span>•</span>
                  <span className="flex items-center gap-1 text-slate-500">
                    <Clock className="w-3 h-3 text-slate-400" />
                    {product.harvestTime}
                  </span>
                </>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {product.name}
            </h2>
            {product.hindiName && (
              <p className="text-sm font-semibold text-emerald-700 mt-0.5">
                {product.hindiName}
              </p>
            )}
            <p className="text-slate-600 text-xs sm:text-sm mt-2 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Unit selection: kg, grams, pieces, bunches */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Select Quantity Option
              </span>
              <span className="text-[11px] text-emerald-700 font-semibold">
                Available in: {product.allowedUnitTypes.join(', ')}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {product.unitOptions.map((opt) => {
                const isSelected = selectedOption.label === opt.label;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setSelectedOption(opt)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer relative ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50/70 shadow-xs'
                        : 'border-slate-200 bg-white hover:border-emerald-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900">
                        {opt.label}
                      </span>
                      {isSelected && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      )}
                    </div>
                    <div className="mt-1 flex items-baseline gap-1.5">
                      <span className="font-extrabold text-sm text-emerald-800">
                        ₹{opt.price}
                      </span>
                      {opt.mrp > opt.price && (
                        <span className="text-xs text-slate-400 line-through">
                          ₹{opt.mrp}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity Stepper & Price Calculation */}
          <div className="flex items-center justify-between py-2 border-y border-slate-100">
            <div>
              <p className="text-xs font-bold text-slate-800">Number of Packs</p>
              <p className="text-[11px] text-slate-500">
                {selectedOption.label} × {packQuantity}
              </p>
            </div>
            <div className="flex items-center gap-3 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
              <button
                type="button"
                onClick={() => setPackQuantity(Math.max(1, packQuantity - 1))}
                className="w-8 h-8 rounded-xl bg-white text-slate-700 hover:text-emerald-700 shadow-xs flex items-center justify-center font-bold transition active:scale-90 cursor-pointer"
                disabled={packQuantity <= 1}
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-6 text-center font-extrabold text-sm text-slate-900">
                {packQuantity}
              </span>
              <button
                type="button"
                onClick={() => setPackQuantity(packQuantity + 1)}
                className="w-8 h-8 rounded-xl bg-white text-slate-700 hover:text-emerald-700 shadow-xs flex items-center justify-center font-bold transition active:scale-90 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Freshness & Quality Promise */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-50/60 border border-emerald-100">
              <ShieldCheck className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-xs text-emerald-950">Nitin Fresh Guarantee</p>
                <p className="text-[11px] text-emerald-800 leading-tight">
                  No questions asked return or replacement at delivery.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-50/60 border border-emerald-100">
              <Sparkles className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-xs text-emerald-950">Ozone Washed</p>
                <p className="text-[11px] text-emerald-800 leading-tight">
                  Pre-washed to remove surface dirt, bacteria and chemicals.
                </p>
              </div>
            </div>
          </div>

          {/* Nutrition Info */}
          {product.nutrition && (
            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 mb-2">
                <Info className="w-3.5 h-3.5 text-emerald-600" />
                <span>Nutritional Facts & Storage</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="bg-white p-2 rounded-xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 block font-medium">Energy</span>
                  <span className="font-bold text-slate-800 text-[11px]">{product.nutrition.calories}</span>
                </div>
                <div className="bg-white p-2 rounded-xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 block font-medium">Nutrients</span>
                  <span className="font-bold text-slate-800 text-[11px] line-clamp-1">{product.nutrition.vitamins}</span>
                </div>
                <div className="bg-white p-2 rounded-xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 block font-medium">Shelf Life</span>
                  <span className="font-bold text-slate-800 text-[11px]">{product.nutrition.shelfLife}</span>
                </div>
              </div>
            </div>
          )}

          {/* Demonstration Notice Note */}
          <p className="text-[11px] text-slate-400 text-center italic">
            * Note: Sample product prices are editable demonstration data.
          </p>
        </div>

        {/* Bottom Sticky Action Bar */}
        <div className="p-4 bg-white border-t border-slate-200/80 flex items-center justify-between gap-4 safe-bottom">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              Total Amount
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl sm:text-2xl font-black text-slate-900">
                ₹{totalPrice}
              </span>
              <span className="text-xs text-slate-500 font-medium">
                ({selectedOption.label} × {packQuantity})
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={!product.inStock}
            className={`flex-1 sm:flex-initial sm:min-w-[200px] flex items-center justify-center gap-2 py-3 px-6 rounded-2xl font-bold text-sm shadow-md transition active:scale-95 cursor-pointer ${
              product.inStock
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/30'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>{existingCartQuantity > 0 ? 'Add More to Basket' : 'Add to Basket'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
