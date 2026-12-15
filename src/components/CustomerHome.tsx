import React from 'react';
import { 
  Sparkles, 
  Truck, 
  ShieldCheck, 
  Percent, 
  Grid, 
  ArrowRight, 
  SlidersHorizontal,
  Flame,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Product, ProductCategory, ProductUnitOption, CartItem } from '../types';
import { ProductCard } from './ProductCard';
import { DailySpecials } from './DailySpecials';
import { LocationPermissionPromptBanner } from './LocationPermissionPromptBanner';
import { PermissionStateStatus, LocationCoordinates } from '../services/callAndLocationService';

interface CustomerHomeProps {
  products: Product[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  activeCategory: ProductCategory;
  onSelectCategory: (cat: ProductCategory) => void;
  inStockOnly: boolean;
  onToggleInStockOnly: () => void;
  organicOnly: boolean;
  onToggleOrganicOnly: () => void;
  sortBy: 'popular' | 'price-low' | 'price-high' | 'rating';
  onSortChange: (sort: 'popular' | 'price-low' | 'price-high' | 'rating') => void;
  onOpenProductDetails: (product: Product) => void;
  cartItems: CartItem[];
  onAddToCart: (product: Product, option: ProductUnitOption) => void;
  onUpdateCartQuantity: (cartItemId: string, newQuantity: number) => void;
  onOpenCart: () => void;
  onResetFilters: () => void;
  wishlistProductIds: string[];
  onToggleWishlist: (product: Product, e: React.MouseEvent) => void;
  locationPermission?: PermissionStateStatus;
  userCoords?: LocationCoordinates | null;
  onRequestLocation?: () => Promise<LocationCoordinates | null>;
  onOpenPermissionsHub?: () => void;
  onOpenGeminiAIInsights?: () => void;
  onOpenManualAddressModal?: () => void;
}

const CATEGORIES: { id: ProductCategory; label: string; icon: string; countHint?: string }[] = [
  { id: 'all', label: 'All Fresh Harvest', icon: '🧺' },
  { id: 'vegetables', label: 'Daily Vegetables', icon: '🥔' },
  { id: 'leafy', label: 'Leafy Greens', icon: '🥬' },
  { id: 'fruits', label: 'Fresh Fruits', icon: '🍎' },
  { id: 'exotic', label: 'Exotic Veggies', icon: '🥦' },
  { id: 'combos', label: 'Value Combos', icon: '🥗' },
  { id: 'herbs', label: 'Herbs & Seasoning', icon: '🌿' }
];

export const CustomerHome: React.FC<CustomerHomeProps> = ({
  products,
  isLoading,
  error,
  onRetry,
  activeCategory,
  onSelectCategory,
  inStockOnly,
  onToggleInStockOnly,
  organicOnly,
  onToggleOrganicOnly,
  sortBy,
  onSortChange,
  onOpenProductDetails,
  cartItems,
  onAddToCart,
  onUpdateCartQuantity,
  onOpenCart,
  onResetFilters,
  wishlistProductIds,
  onToggleWishlist,
  locationPermission = 'prompt',
  userCoords,
  onRequestLocation,
  onOpenPermissionsHub,
  onOpenGeminiAIInsights,
  onOpenManualAddressModal
}) => {
  return (
    <div className="space-y-6 pb-20 md:pb-12">
      {/* Hero Banner Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-emerald-900 via-emerald-800 to-green-700 text-white shadow-xl shadow-emerald-950/10">
          {/* Subtle background pattern */}
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />
          
          <div className="relative z-10 p-6 sm:p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="max-w-xl text-center md:text-left space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/30 border border-emerald-400/30 text-emerald-100 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Today's Farm Pluck • 5:00 AM Harvest</span>
              </div>

              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
                Fresh Vegetables & Fruits <br className="hidden sm:inline" />
                <span className="text-amber-300">Delivered in 90 Mins</span>
              </h1>

              <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
                Hand-sorted, ozone-washed daily staples and exotic produce direct from Nashik & Himachal farms. Zero chemicals, 100% doorstep quality guarantee.
              </p>

              {/* USP Chips */}
              <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-2 text-xs">
                <span className="flex items-center gap-1 bg-white/10 backdrop-blur-xs px-2.5 py-1 rounded-xl text-white font-semibold">
                  <Truck className="w-3.5 h-3.5 text-emerald-300" />
                  Free Delivery &gt; ₹299
                </span>
                <span className="flex items-center gap-1 bg-white/10 backdrop-blur-xs px-2.5 py-1 rounded-xl text-white font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
                  No Questions Return
                </span>
                <span className="flex items-center gap-1 bg-white/10 backdrop-blur-xs px-2.5 py-1 rounded-xl text-white font-semibold">
                  <Percent className="w-3.5 h-3.5 text-rose-300" />
                  Code: NITINFRESH (20% OFF)
                </span>
              </div>
            </div>

            {/* Hero Image Showcase */}
            <div className="relative w-full max-w-xs sm:max-w-sm flex-shrink-0">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border-4 border-white/20 transform md:rotate-2 hover:rotate-0 transition-transform duration-300">
                <img
                  src="https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&w=700&q=80"
                  alt="Fresh Vegetable Basket"
                  className="w-full h-48 sm:h-56 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end p-3">
                  <div className="text-left">
                    <span className="text-[10px] font-bold text-amber-300 uppercase">
                      Super Saver Box
                    </span>
                    <p className="text-xs font-bold text-white">
                      Weekly Kitchen Staples Basket (₹219)
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Location Permission & Gemini AI Banner */}
      <LocationPermissionPromptBanner
        locationPermission={locationPermission}
        userCoords={userCoords || null}
        onRequestLocation={onRequestLocation || (async () => null)}
        onOpenPermissionsHub={onOpenPermissionsHub || (() => {})}
        onOpenGeminiAIInsights={onOpenGeminiAIInsights || (() => {})}
        onOpenManualAddressModal={onOpenManualAddressModal || (() => {})}
      />

      {/* Daily Specials Section with Countdown Timer */}
      <DailySpecials
        products={products}
        onOpenProductDetails={onOpenProductDetails}
        cartItems={cartItems}
        onAddToCart={onAddToCart}
        onUpdateQuantity={onUpdateCartQuantity}
        wishlistProductIds={wishlistProductIds}
        onToggleWishlist={onToggleWishlist}
      />

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        {/* Category Pills Bar */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
              <span>Explore Categories</span>
              <span className="text-xs font-normal text-slate-500">
                (Click to filter)
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => onSelectCategory(cat.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex-shrink-0 ${
                    isActive
                      ? 'bg-emerald-700 text-white shadow-md shadow-emerald-700/20 scale-[1.02]'
                      : 'bg-white hover:bg-emerald-50 text-slate-700 border border-slate-200/80 hover:border-emerald-300'
                  }`}
                >
                  <span className="text-base">{cat.icon}</span>
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Filters & Sorting Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <button
              onClick={onToggleInStockOnly}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer flex-shrink-0 ${
                inStockOnly
                  ? 'bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold'
                  : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              ✓ In Stock Only
            </button>

            <button
              onClick={onToggleOrganicOnly}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer flex-shrink-0 ${
                organicOnly
                  ? 'bg-lime-100 text-lime-900 border border-lime-300 font-bold'
                  : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              🌱 Organic Only
            </button>
          </div>

          {/* Sort dropdown */}
          <div className="flex items-center gap-2 justify-end text-xs">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-500 font-medium">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as any)}
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden"
            >
              <option value="popular">Most Popular</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Top Customer Rated</option>
            </select>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="p-6 bg-rose-50 border border-rose-200 rounded-3xl text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
            <h3 className="font-bold text-rose-900 text-sm">{error}</h3>
            <button
              onClick={onRetry}
              className="px-4 py-2 bg-rose-600 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer"
            >
              Retry Loading Catalog
            </button>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div
                key={n}
                className="bg-white rounded-2xl border border-slate-200/80 p-3.5 space-y-3 animate-pulse"
              >
                <div className="bg-slate-200 h-36 rounded-xl w-full" />
                <div className="h-4 bg-slate-200 rounded-md w-3/4" />
                <div className="h-3 bg-slate-200 rounded-md w-1/2" />
                <div className="h-8 bg-slate-100 rounded-xl w-full" />
                <div className="flex justify-between items-center pt-2">
                  <div className="h-5 bg-slate-200 rounded-md w-1/3" />
                  <div className="h-7 bg-slate-200 rounded-xl w-1/3" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && products.length === 0 && (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              🧺
            </div>
            <h3 className="text-base font-bold text-slate-800">
              No vegetables or fruits match your selection
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Try relaxing your category or search filter to see all farm-fresh produce available today.
            </p>
            <button
              onClick={onResetFilters}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Products Grid */}
        {!isLoading && !error && products.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3 text-xs text-slate-500">
              <span>
                Showing <strong>{products.length}</strong> farm fresh produce items
              </span>
              <span className="text-[11px] text-emerald-700 font-semibold">
                ✓ Ozone Washed • Harvested Today
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
              {products.map((prod) => {
                const cartItem = cartItems.find((ci) => ci.productId === prod.id);
                return (
                  <ProductCard
                    key={prod.id}
                    product={prod}
                    onOpenDetails={onOpenProductDetails}
                    cartItem={cartItem}
                    onAddToCart={onAddToCart}
                    onUpdateQuantity={onUpdateCartQuantity}
                    isWishlisted={wishlistProductIds.includes(prod.id)}
                    onToggleWishlist={onToggleWishlist}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
