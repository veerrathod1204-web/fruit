import React, { useState } from 'react';
import { 
  User as UserIcon, 
  MapPin, 
  Clock, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Phone, 
  Mail, 
  ShieldCheck, 
  RotateCcw,
  ExternalLink,
  ChevronRight,
  Database,
  TrendingUp,
  BarChart3,
  Sparkles,
  Mic,
  Radio,
  Navigation,
  PhoneCall,
  Lock
} from 'lucide-react';
import { User, Address, Order, Product, ProductUnitOption, OrderFeedback } from '../types';
import { SpendingInsightsChart } from './SpendingInsightsChart';
import { OrderFeedbackCard } from './OrderFeedbackCard';
import { Heart, ShoppingBag } from 'lucide-react';
import { 
  PermissionStateStatus, 
  LocationCoordinates, 
  STORE_HUB_COORDINATES, 
  calculateDistanceKm, 
  getFriendlyLocationName 
} from '../services/callAndLocationService';

interface CustomerProfileViewProps {
  user: User;
  orders: Order[];
  onOpenOrderTracking: (order: Order) => void;
  onAddNewAddress: () => void;
  onSetDefaultAddress: (addressId: string) => void;
  onDeleteAddress: (addressId: string) => void;
  onReorder: (order: Order) => void;
  onSwitchToAdmin: () => void;
  wishlistProductIds: string[];
  allProducts: Product[];
  onToggleWishlist: (product: Product, e?: React.MouseEvent) => void;
  onOpenProductDetails: (product: Product) => void;
  onAddToCart: (product: Product, option: ProductUnitOption) => void;
  onNavigateHome?: () => void;
  onOpenPermissionsModal?: () => void;
  onOpenGeminiAIInsights?: () => void;
  onStartInAppCall?: (name: string, phone: string, role: 'customer' | 'admin' | 'rider') => void;
  onSubmitOrderFeedback?: (orderId: string, feedback: OrderFeedback) => Promise<void> | void;
  locationPermission?: PermissionStateStatus;
  micPermission?: PermissionStateStatus;
  userCoords?: LocationCoordinates | null;
  onRequestLocation?: () => Promise<any>;
  onRequestMic?: () => Promise<boolean>;
  isLiveTrackingEnabled?: boolean;
  onToggleLiveTracking?: (enabled: boolean) => void;
}

export const CustomerProfileView: React.FC<CustomerProfileViewProps> = ({
  user,
  orders,
  onOpenOrderTracking,
  onAddNewAddress,
  onSetDefaultAddress,
  onDeleteAddress,
  onReorder,
  onSwitchToAdmin,
  wishlistProductIds,
  allProducts,
  onToggleWishlist,
  onOpenProductDetails,
  onAddToCart,
  onNavigateHome,
  onOpenPermissionsModal,
  onOpenGeminiAIInsights,
  onStartInAppCall,
  onSubmitOrderFeedback,
  locationPermission = 'prompt',
  micPermission = 'prompt',
  userCoords,
  onRequestLocation,
  onRequestMic,
  isLiveTrackingEnabled = true,
  onToggleLiveTracking
}) => {
  const [activeTab, setActiveTab] = useState<'orders' | 'favorites' | 'insights' | 'addresses' | 'permissions' | 'support'>('orders');
  const [showInsightsInOrdersTab, setShowInsightsInOrdersTab] = useState(true);

  // Compute wishlisted products
  const wishlistProducts = allProducts.filter((p) => wishlistProductIds.includes(p.id));

  // Quick total spend calculation
  const totalSpent = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      {/* Profile Header Card */}
      <div className="bg-gradient-to-r from-emerald-800 to-emerald-700 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-2xl font-black text-amber-300 shadow-inner">
              {user.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black tracking-tight">{user.name}</h2>
                <span className="text-[10px] font-bold bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full uppercase">
                  Fresh Club Member
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-emerald-100/90 mt-1">
                <span className="flex items-center gap-1">
                  <Phone className="w-3 h-3" />
                  {user.phone}
                </span>
                <span className="flex items-center gap-1">
                  <Mail className="w-3 h-3" />
                  {user.email}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onSwitchToAdmin}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 flex items-center gap-1.5 transition cursor-pointer"
              title="Sign in with Nitin Makwana or Veer"
            >
              <Lock className="w-3.5 h-3.5 text-amber-300" />
              <span>Partner / Staff Login</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab('orders')}
          className={`pb-3 px-4 font-bold text-xs sm:text-sm transition-all border-b-2 cursor-pointer flex items-center gap-2 flex-shrink-0 ${
            activeTab === 'orders'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>My Orders ({orders.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('favorites')}
          className={`pb-3 px-4 font-bold text-xs sm:text-sm transition-all border-b-2 cursor-pointer flex items-center gap-2 flex-shrink-0 ${
            activeTab === 'favorites'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Heart className={`w-4 h-4 ${wishlistProducts.length > 0 ? 'text-rose-500 fill-rose-500' : 'text-slate-400'}`} />
          <span>Favorites</span>
          {wishlistProducts.length > 0 && (
            <span className="bg-rose-100 text-rose-700 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
              {wishlistProducts.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('insights')}
          className={`pb-3 px-4 font-bold text-xs sm:text-sm transition-all border-b-2 cursor-pointer flex items-center gap-2 flex-shrink-0 ${
            activeTab === 'insights'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Spending Insights</span>
          <span className="bg-emerald-100 text-emerald-800 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
            Chart
          </span>
        </button>

        <button
          onClick={() => setActiveTab('addresses')}
          className={`pb-3 px-4 font-bold text-xs sm:text-sm transition-all border-b-2 cursor-pointer flex items-center gap-2 flex-shrink-0 ${
            activeTab === 'addresses'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <MapPin className="w-4 h-4" />
          <span>Delivery Addresses ({user.addresses.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('permissions')}
          className={`pb-3 px-4 font-bold text-xs sm:text-sm transition-all border-b-2 cursor-pointer flex items-center gap-2 flex-shrink-0 ${
            activeTab === 'permissions'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Navigation className="w-4 h-4 text-emerald-600" />
          <span>Live GPS & In-App Call</span>
          <span className="bg-emerald-100 text-emerald-800 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
            Live
          </span>
        </button>

        <button
          onClick={() => setActiveTab('support')}
          className={`pb-3 px-4 font-bold text-xs sm:text-sm transition-all border-b-2 cursor-pointer flex items-center gap-2 flex-shrink-0 ${
            activeTab === 'support'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Help & Quality Guarantee</span>
        </button>
      </div>

      {/* TAB CONTENT */}

      {/* 1. Orders Tab */}
      {activeTab === 'orders' && (
        <div className="space-y-5">
          {/* Collapsible Spending Chart Teaser / Inline Card */}
          {orders.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <BarChart3 className="w-4 h-4 text-emerald-600" />
                  <span className="font-bold text-slate-800">Monthly Consumption Trend</span>
                  <span>•</span>
                  <span>Total Spend: <strong className="text-emerald-800">₹{totalSpent.toLocaleString()}</strong></span>
                </div>
                <button
                  onClick={() => setShowInsightsInOrdersTab(!showInsightsInOrdersTab)}
                  className="text-xs text-emerald-700 hover:text-emerald-900 font-bold cursor-pointer"
                >
                  {showInsightsInOrdersTab ? 'Hide Chart' : 'Show Monthly Chart'}
                </button>
              </div>

              {showInsightsInOrdersTab && (
                <SpendingInsightsChart orders={orders} />
              )}
            </div>
          )}

          <div className="space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">
              Past Deliveries & Orders ({orders.length})
            </h3>
            {orders.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-3xl border border-slate-200/80 p-8">
                <Clock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="font-bold text-slate-800">No orders placed yet</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Explore our morning harvest catalog and order your first basket.
                </p>
              </div>
            ) : (
            orders.map((ord) => {
              const statusColors: Record<string, string> = {
                placed: 'bg-blue-100 text-blue-800 border-blue-200',
                confirmed: 'bg-indigo-100 text-indigo-800 border-indigo-200',
                packing: 'bg-amber-100 text-amber-900 border-amber-200',
                out_for_delivery: 'bg-purple-100 text-purple-900 border-purple-200 animate-pulse',
                delivered: 'bg-emerald-100 text-emerald-800 border-emerald-200',
                cancelled: 'bg-rose-100 text-rose-800 border-rose-200'
              };

              return (
                <div
                  key={ord.id}
                  className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs hover:border-emerald-300 transition"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs text-slate-900">
                          {ord.displayId}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${
                            statusColors[ord.status] || 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {ord.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Placed on {new Date(ord.createdAt).toLocaleDateString()} at{' '}
                        {new Date(ord.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-xs text-slate-400 block">Total Amount</span>
                      <span className="text-base font-black text-slate-900">
                        ₹{ord.total}
                      </span>
                    </div>
                  </div>

                  {/* Item Thumbnails */}
                  <div className="py-3 flex items-center justify-between gap-3 overflow-x-auto no-scrollbar">
                    <div className="flex items-center gap-2">
                      {ord.items.map((it, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-xl border border-slate-100 flex-shrink-0"
                          title={`${it.productName} (${it.unitLabel})`}
                        >
                          <img
                            src={it.image}
                            alt={it.productName}
                            className="w-8 h-8 rounded-lg object-cover"
                          />
                          <div className="text-[11px] pr-1 hidden xs:block">
                            <span className="font-semibold text-slate-800 block truncate max-w-[100px]">
                              {it.productName}
                            </span>
                            <span className="text-slate-400 text-[10px]">
                              {it.unitLabel} × {it.quantity}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <span className="text-xs text-slate-500 font-medium flex-shrink-0">
                      {ord.items.length} {ord.items.length === 1 ? 'item' : 'items'}
                    </span>
                  </div>

                  {/* Card Bottom Actions */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="text-[11px] text-slate-600 truncate">
                      Slot: <strong className="text-emerald-800">{ord.deliverySlot}</strong>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => onReorder(ord)}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1 transition cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span className="hidden sm:inline">Reorder</span>
                      </button>

                      <button
                        onClick={() => onOpenOrderTracking(ord)}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 shadow-xs transition cursor-pointer"
                      >
                        <span>Track Live</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Feedback UI Component for Delivered Orders */}
                  {ord.status === 'delivered' && (
                    <OrderFeedbackCard
                      order={ord}
                      onSubmitFeedback={onSubmitOrderFeedback || (async () => {})}
                    />
                  )}
                </div>
              );
            })
          )}
          </div>
        </div>
      )}

      {/* 2. Favorites / Wishlist Tab */}
      {activeTab === 'favorites' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                <span>My Saved Favorites</span>
                <span className="text-xs bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded-full">
                  {wishlistProducts.length} {wishlistProducts.length === 1 ? 'item' : 'items'}
                </span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Vegetables and fruits saved for quick weekly reordering
              </p>
            </div>
          </div>

          {wishlistProducts.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
                <Heart className="w-8 h-8" />
              </div>
              <h4 className="text-base font-bold text-slate-800">Your Wishlist is Empty</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Tap the heart icon on any vegetable or fruit card to save it here for fast kitchen replenishment.
              </p>
              {onNavigateHome && (
                <button
                  onClick={onNavigateHome}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20 cursor-pointer"
                >
                  Explore Fresh Produce
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
              {wishlistProducts.map((prod) => {
                const defaultOpt = prod.unitOptions[0];
                return (
                  <div
                    key={prod.id}
                    onClick={() => onOpenProductDetails(prod)}
                    className="bg-white rounded-2xl border border-slate-200/80 hover:border-emerald-300 p-3.5 flex flex-col justify-between shadow-xs hover:shadow-md transition cursor-pointer relative group"
                  >
                    {/* Remove button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleWishlist(prod, e);
                      }}
                      className="absolute top-3 right-3 z-10 w-7 h-7 rounded-full bg-white/90 hover:bg-rose-50 text-rose-500 flex items-center justify-center shadow-xs transition"
                      title="Remove from favorites"
                    >
                      <Heart className="w-4 h-4 fill-rose-500 text-rose-500" />
                    </button>

                    <div className="flex items-center gap-3">
                      <img
                        src={prod.image}
                        alt={prod.name}
                        className="w-16 h-16 rounded-xl object-cover bg-slate-50 flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <span className="text-[10px] text-emerald-800 font-semibold block truncate">
                          {prod.origin}
                        </span>
                        <h4 className="font-bold text-xs text-slate-900 truncate">
                          {prod.name}
                        </h4>
                        {prod.hindiName && (
                          <p className="text-[11px] text-slate-400">{prod.hindiName}</p>
                        )}
                        <div className="mt-1 flex items-baseline gap-1.5">
                          <span className="font-black text-sm text-slate-900">
                            ₹{defaultOpt.price}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            /{defaultOpt.label}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${prod.inStock ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'}`}>
                        {prod.inStock ? 'In Stock' : 'Out of Stock'}
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (prod.inStock) {
                            onAddToCart(prod, defaultOpt);
                          }
                        }}
                        disabled={!prod.inStock}
                        className={`flex items-center gap-1 px-3 py-1.5 rounded-xl font-bold text-xs shadow-xs transition ${
                          prod.inStock
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white active:scale-95 cursor-pointer'
                            : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 3. Spending Insights Tab */}
      {activeTab === 'insights' && (
        <div className="space-y-4">
          <SpendingInsightsChart orders={orders} />
        </div>
      )}

      {/* 3. Addresses Tab */}
      {activeTab === 'addresses' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-600">
              Manage saved addresses for quick 1-tap checkout.
            </p>
            <button
              onClick={onAddNewAddress}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add New Address</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {user.addresses.map((addr) => (
              <div
                key={addr.id}
                className={`p-4 rounded-2xl border transition relative ${
                  addr.isDefault
                    ? 'border-emerald-600 bg-emerald-50/40 shadow-xs'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                {addr.isDefault && (
                  <span className="absolute top-3 right-3 bg-emerald-100 text-emerald-800 font-bold text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    Default Delivery
                  </span>
                )}

                <div className="flex items-center gap-2 mb-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                  <h4 className="font-bold text-sm text-slate-900 capitalize">
                    {addr.type}
                  </h4>
                </div>

                <p className="text-xs font-semibold text-slate-800">{addr.name}</p>
                <p className="text-xs text-slate-600 mt-1">
                  {addr.flat}, {addr.area}
                </p>
                <p className="text-[11px] text-slate-500">
                  {addr.landmark ? `${addr.landmark}, ` : ''}{addr.city} - {addr.pincode}
                </p>
                <p className="text-xs text-slate-700 mt-2 font-medium">📞 {addr.phone}</p>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  {!addr.isDefault ? (
                    <button
                      onClick={() => onSetDefaultAddress(addr.id)}
                      className="text-emerald-700 hover:text-emerald-900 font-bold cursor-pointer"
                    >
                      Set as Default
                    </button>
                  ) : (
                    <span className="text-slate-400 font-medium">Default location</span>
                  )}

                  {user.addresses.length > 1 && (
                    <button
                      onClick={() => onDeleteAddress(addr.id)}
                      className="text-rose-500 hover:text-rose-700 p-1 rounded-lg cursor-pointer"
                      title="Delete address"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Live GPS & In-App Call Permissions Tab */}
      {activeTab === 'permissions' && (
        <div className="space-y-6">
          {/* Main Card */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-6 rounded-3xl border border-slate-700 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                  <h3 className="font-extrabold text-lg text-white">
                    Live GPS Location & In-App Voice Calling
                  </h3>
                </div>
                <p className="text-xs text-slate-300 mt-1">
                  Manage browser device permissions for automatic doorstep pinpointing and HD in-app voice support.
                </p>
              </div>

              {onOpenPermissionsModal && (
                <button
                  onClick={onOpenPermissionsModal}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md transition cursor-pointer self-start sm:self-auto"
                >
                  <ShieldCheck className="w-4 h-4 text-amber-300" />
                  <span>Open Full Permissions Center</span>
                </button>
              )}
            </div>

            {/* Quick Diagnostic Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {/* Location Card */}
              <div className="bg-slate-800/90 rounded-2xl p-4 border border-slate-700 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-emerald-400" />
                    <span className="font-bold text-xs text-white">Live Geolocation (GPS)</span>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                    locationPermission === 'granted'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  }`}>
                    {locationPermission}
                  </span>
                </div>

                <div className="text-xs space-y-1">
                  <div className="flex justify-between text-slate-400 text-[11px]">
                    <span>Current Coordinates:</span>
                    <span className="font-mono text-emerald-300 font-bold">
                      {userCoords ? `${userCoords.latitude.toFixed(4)}°N, ${userCoords.longitude.toFixed(4)}°E` : '28.4595°N, 77.0266°E'}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-400 text-[11px]">
                    <span>Distance from Farm Hub:</span>
                    <span className="font-bold text-white">~2.4 km (Sector 29 Hub)</span>
                  </div>
                </div>

                <div className="pt-2 flex items-center gap-2">
                  {onRequestLocation && (
                    <button
                      onClick={onRequestLocation}
                      className="w-full py-2 bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 font-bold text-xs rounded-xl border border-emerald-500/40 flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <Radio className="w-3.5 h-3.5 animate-pulse" />
                      <span>Detect / Update My GPS</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Microphone & Call Card */}
              <div className="bg-slate-800/90 rounded-2xl p-4 border border-slate-700 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Mic className="w-4 h-4 text-teal-400" />
                    <span className="font-bold text-xs text-white">Microphone & Voice Calling</span>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                    micPermission === 'granted'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  }`}>
                    {micPermission}
                  </span>
                </div>

                <p className="text-[11px] text-slate-300">
                  Enables crisp HD audio calling between you and our Farm Store Manager or assigned delivery rider.
                </p>

                <div className="pt-2 flex items-center gap-2">
                  {onStartInAppCall && (
                    <button
                      onClick={() => onStartInAppCall('Nitin Fresh Store Admin', '+91 98765 43210', 'admin')}
                      className="w-full py-2 bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>Start Test In-App Call</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Gemini AI Freshness & Hyper-local Route Card */}
            {onOpenGeminiAIInsights && (
              <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 p-4 rounded-2xl border border-emerald-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-bold shrink-0">
                    <Sparkles className="w-5 h-5 text-slate-950 animate-pulse" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-extrabold text-sm text-white">
                        Gemini AI Freshness & Dispatch Intelligence
                      </h4>
                      <span className="text-[10px] bg-emerald-500/30 text-emerald-300 font-bold px-2 py-0.5 rounded-full border border-emerald-400/20">
                        Free Gemini API
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-0.5">
                      Analyzes route from Sector 29 Hub to your GPS coordinates and recommends today's top harvest picks and chef recipes.
                    </p>
                  </div>
                </div>

                <button
                  onClick={onOpenGeminiAIInsights}
                  className="bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs px-4 py-2.5 rounded-xl transition cursor-pointer shrink-0 shadow-md flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Launch Gemini Insights</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. Support & Guarantees Tab */}
      {activeTab === 'support' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-6">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900">
                100% Farm Fresh Guarantee
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                At Nitin Fresh Vegetable, our produce is sourced every morning at 4:30 AM from verified partner farms, ozone-washed to eliminate bacteria, and hand-inspected for crispness. If any vegetable or fruit fails to meet your quality standard, you get an immediate doorstep replacement or credit refund.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <h4 className="font-bold text-xs text-slate-900 mb-1">Customer Support Hotline</h4>
              <p className="text-xs text-slate-600">Available 6:00 AM – 9:00 PM</p>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <a
                  href="tel:+919876543210"
                  className="font-mono font-bold text-sm text-emerald-700 hover:underline"
                >
                  +91 98765 43210
                </a>
                {onStartInAppCall && (
                  <button
                    onClick={() => onStartInAppCall('Nitin Fresh Store Admin', '+91 98765 43210', 'admin')}
                    className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold inline-flex items-center gap-1 shadow-xs transition cursor-pointer"
                    title="Call directly in browser"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>In-App Voice Call</span>
                  </button>
                )}
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <h4 className="font-bold text-xs text-slate-900 mb-1">WhatsApp Quick Assist</h4>
              <p className="text-xs text-slate-600">Fast help with order modifications</p>
              <span className="inline-block mt-2 font-mono font-bold text-sm text-emerald-700">
                +91 98111 22334
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
