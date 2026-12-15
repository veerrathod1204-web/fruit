import React, { useState } from 'react';
import { Plus, Minus, Star, ChevronDown, Check, Sparkles, Heart } from 'lucide-react';
import { Product, ProductUnitOption, CartItem } from '../types';

interface ProductCardProps {
  product: Product;
  onOpenDetails: (product: Product) => void;
  cartItem?: CartItem;
  onAddToCart: (product: Product, option: ProductUnitOption) => void;
  onUpdateQuantity: (cartItemId: string, newQuantity: number) => void;
  isWishlisted?: boolean;
  onToggleWishlist?: (product: Product, e: React.MouseEvent) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onOpenDetails,
  cartItem,
  onAddToCart,
  onUpdateQuantity,
  isWishlisted = false,
  onToggleWishlist
}) => {
  // Local selected unit option (default to first option)
  const [selectedOption, setSelectedOption] = useState<ProductUnitOption>(
    cartItem?.selectedOption || product.unitOptions[0]
  );
  const [unitDropdownOpen, setUnitDropdownOpen] = useState(false);

  const discountPercent = Math.round(
    ((selectedOption.mrp - selectedOption.price) / selectedOption.mrp) * 100
  );

  const handleSelectOption = (opt: ProductUnitOption, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedOption(opt);
    setUnitDropdownOpen(false);
  };

  const handleAddClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!product.inStock) return;
    onAddToCart(product, selectedOption);
  };

  const handleIncrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (cartItem) {
      onUpdateQuantity(cartItem.cartItemId, cartItem.quantity + 1);
    }
  };

  const handleDecrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (cartItem) {
      onUpdateQuantity(cartItem.cartItemId, cartItem.quantity - 1);
    }
  };

  return (
    <div 
      onClick={() => onOpenDetails(product)}
      className="group bg-white rounded-2xl border border-slate-200/80 hover:border-emerald-300 shadow-xs hover:shadow-lg transition-all duration-200 flex flex-col overflow-hidden cursor-pointer relative"
    >
      {/* Top Badges */}
      <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1 items-start">
        {discountPercent > 0 && (
          <span className="bg-emerald-600 text-white font-extrabold text-[10px] px-2 py-0.5 rounded-full shadow-xs">
            {discountPercent}% OFF
          </span>
        )}
        {product.isOrganic && (
          <span className="bg-lime-100 text-lime-900 border border-lime-300 font-bold text-[9px] px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
            <Sparkles className="w-2.5 h-2.5 text-lime-700" />
            Organic
          </span>
        )}
      </div>

      {/* Wishlist Heart Button */}
      {onToggleWishlist && (
        <button
          type="button"
          onClick={(e) => onToggleWishlist(product, e)}
          className="absolute top-2.5 right-2.5 z-20 w-8 h-8 rounded-full bg-white/80 hover:bg-white text-slate-500 hover:text-rose-600 shadow-xs backdrop-blur-xs flex items-center justify-center transition active:scale-90 cursor-pointer"
          title={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
          aria-label={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
        >
          <Heart className={`w-4 h-4 transition-colors ${isWishlisted ? 'fill-rose-500 text-rose-500 scale-110' : 'text-slate-500 hover:text-rose-500'}`} />
        </button>
      )}

      {/* Stock warning badge */}
      {!product.inStock && (
        <div className="absolute inset-0 bg-white/75 backdrop-blur-[1px] z-20 flex items-center justify-center p-4">
          <span className="bg-rose-100 text-rose-800 font-bold text-xs px-3 py-1.5 rounded-full border border-rose-200 shadow-xs">
            Sold Out Today
          </span>
        </div>
      )}

      {/* Product Image */}
      <div className="relative pt-[75%] w-full bg-slate-50 overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
          onError={(e) => {
            // High quality fallback
            (e.target as HTMLImageElement).src =
              'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=400&q=80';
          }}
        />
        {product.harvestTime && (
          <div className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-xs text-white text-[9px] font-medium px-1.5 py-0.5 rounded-md">
            {product.harvestTime}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-3.5 flex flex-col flex-1 justify-between gap-2.5">
        <div>
          {/* Rating & Origin */}
          <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
            <span className="truncate max-w-[140px] text-emerald-800 font-medium">
              {product.origin}
            </span>
            <div className="flex items-center gap-1 font-semibold text-slate-700">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span>{product.rating.toFixed(1)}</span>
            </div>
          </div>

          {/* Product Title & Hindi Name */}
          <h3 className="font-bold text-slate-900 text-sm leading-snug line-clamp-1 group-hover:text-emerald-700 transition-colors">
            {product.name}
          </h3>
          {product.hindiName && (
            <p className="text-xs text-slate-500 font-medium">{product.hindiName}</p>
          )}
        </div>

        {/* Unit Selector Dropdown / Pills */}
        <div className="relative">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setUnitDropdownOpen(!unitDropdownOpen);
            }}
            className="w-full flex items-center justify-between px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 transition cursor-pointer"
          >
            <span>{selectedOption.label}</span>
            <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform ${unitDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* Unit selection popover */}
          {unitDropdownOpen && (
            <div 
              onClick={(e) => e.stopPropagation()}
              className="absolute bottom-full left-0 right-0 mb-1 bg-white rounded-xl shadow-xl border border-slate-200 p-1.5 z-30 animate-in fade-in zoom-in-95 duration-100"
            >
              <div className="text-[10px] font-bold text-slate-400 px-2 py-1 uppercase tracking-wider">
                Select Quantity Option
              </div>
              {product.unitOptions.map((opt) => (
                <button
                  key={opt.label}
                  onClick={(e) => handleSelectOption(opt, e)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                    selectedOption.label === opt.label
                      ? 'bg-emerald-50 text-emerald-800 font-bold'
                      : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <span>{opt.label}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-slate-900">₹{opt.price}</span>
                    {selectedOption.label === opt.label && (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Price & Action Row */}
        <div className="flex items-center justify-between pt-1 border-t border-slate-100">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-extrabold text-base text-slate-900">
                ₹{selectedOption.price}
              </span>
              {selectedOption.mrp > selectedOption.price && (
                <span className="text-xs text-slate-400 line-through">
                  ₹{selectedOption.mrp}
                </span>
              )}
            </div>
            <span className="text-[10px] text-slate-400 font-medium">Demo Price</span>
          </div>

          {/* Add / Stepper Button */}
          {cartItem && cartItem.selectedOption.label === selectedOption.label ? (
            <div 
              onClick={(e) => e.stopPropagation()}
              className="flex items-center bg-emerald-700 text-white rounded-xl px-1.5 py-1 shadow-md shadow-emerald-700/20"
            >
              <button
                onClick={handleDecrement}
                className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-emerald-800 active:scale-95 transition cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-6 text-center text-xs font-bold">
                {cartItem.quantity}
              </span>
              <button
                onClick={handleIncrement}
                className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-emerald-800 active:scale-95 transition cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={handleAddClick}
              disabled={!product.inStock}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all shadow-xs cursor-pointer ${
                product.inStock
                  ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white border border-emerald-300/80 active:scale-95'
                  : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
