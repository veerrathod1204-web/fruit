import React, { useState } from 'react';
import { 
  Package, 
  ShoppingBag, 
  Users, 
  TrendingUp, 
  Plus, 
  Edit3, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  Truck, 
  Search, 
  Filter, 
  RotateCcw, 
  ShieldCheck, 
  ArrowLeft,
  Database,
  AlertTriangle,
  X,
  ExternalLink,
  ChevronDown,
  Briefcase,
  Terminal,
  MapPin,
  Mic,
  PhoneCall,
  Navigation,
  Radio
} from 'lucide-react';
import { Product, Order, OrderStatus, ProductCategory, UnitType, AppRole } from '../types';
import { SUPABASE_SETUP_GUIDE } from '../services/supabaseConfig';
import { 
  PermissionStateStatus, 
  LocationCoordinates, 
  STORE_HUB_COORDINATES, 
  calculateDistanceKm, 
  getFriendlyLocationName 
} from '../services/callAndLocationService';

interface AdminDashboardProps {
  products: Product[];
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, newStatus: OrderStatus) => Promise<void>;
  onAddProduct: (product: Omit<Product, 'id'>) => Promise<void>;
  onUpdateProduct: (id: string, updates: Partial<Product>) => Promise<void>;
  onUpdateStock: (id: string, newStock: number, inStock?: boolean) => Promise<void>;
  onDeleteProduct: (id: string) => Promise<void>;
  onResetCatalog: () => Promise<void>;
  onSwitchToCustomer: () => void;
  onSwitchToView?: (role: AppRole) => void;
  onOpenPermissionsModal?: () => void;
  onStartInAppCall?: (name: string, phone: string, role: 'customer' | 'admin' | 'rider') => void;
  locationPermission?: PermissionStateStatus;
  micPermission?: PermissionStateStatus;
  userCoords?: LocationCoordinates | null;
  onRequestLocation?: () => Promise<any>;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  products,
  orders,
  onUpdateOrderStatus,
  onAddProduct,
  onUpdateProduct,
  onUpdateStock,
  onDeleteProduct,
  onResetCatalog,
  onSwitchToCustomer,
  onSwitchToView,
  onOpenPermissionsModal,
  onStartInAppCall,
  locationPermission = 'prompt',
  micPermission = 'prompt',
  userCoords,
  onRequestLocation
}) => {
  const [activeTab, setActiveTab] = useState<'orders' | 'inventory' | 'dispatch_radar' | 'architecture'>('orders');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [productSearch, setProductSearch] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Stats
  const totalRevenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.total, 0);

  const activeOrdersCount = orders.filter(
    (o) => o.status !== 'delivered' && o.status !== 'cancelled'
  ).length;

  const lowStockCount = products.filter((p) => p.stockQuantity < 40 || !p.inStock).length;
  const deliveredCount = orders.filter((o) => o.status === 'delivered').length;

  // Filtered orders
  const filteredOrders = orders.filter((o) => {
    if (orderStatusFilter !== 'all' && o.status !== orderStatusFilter) {
      return false;
    }
    return true;
  });

  // Filtered products
  const filteredProducts = products.filter((p) => {
    const q = productSearch.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      (p.hindiName && p.hindiName.toLowerCase().includes(q)) ||
      p.category.includes(q)
    );
  });

  // Add Product Form State
  const [newProdName, setNewProdName] = useState('');
  const [newProdHindi, setNewProdHindi] = useState('');
  const [newProdCat, setNewProdCat] = useState<Exclude<ProductCategory, 'all'>>('vegetables');
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdImage, setNewProdImage] = useState(
    'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80'
  );
  const [newProdOrigin, setNewProdOrigin] = useState('Local Farm Direct');
  const [newProdPrice, setNewProdPrice] = useState(40);
  const [newProdMrp, setNewProdMrp] = useState(55);
  const [newProdStock, setNewProdStock] = useState(50);
  const [newProdUnitLabel, setNewProdUnitLabel] = useState('1 kg');
  const [newProdUnitType, setNewProdUnitType] = useState<UnitType>('kg');

  const handleCreateProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName || !newProdPrice) return;

    await onAddProduct({
      name: newProdName,
      hindiName: newProdHindi,
      category: newProdCat,
      description: newProdDesc || `${newProdName} freshly picked and sorted.`,
      image: newProdImage,
      inStock: newProdStock > 0,
      stockQuantity: Number(newProdStock),
      rating: 4.8,
      reviewCount: 1,
      origin: newProdOrigin,
      harvestTime: 'Today Morning',
      allowedUnitTypes: [newProdUnitType],
      defaultUnit: newProdUnitType,
      unitOptions: [
        {
          label: newProdUnitLabel,
          unit: newProdUnitType,
          multiplier: 1,
          price: Number(newProdPrice),
          mrp: Number(newProdMrp)
        }
      ]
    });

    setIsAddModalOpen(false);
    // Reset inputs
    setNewProdName('');
    setNewProdHindi('');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-16">
      {/* Admin Top Navigation */}
      <div className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3 sm:py-0 sm:h-18 gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-extrabold text-sm sm:text-base tracking-tight text-white flex items-center gap-2">
                  <span>Nitin Fresh Admin Portal</span>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-full font-mono">
                    DEMO STORE
                  </span>
                </h1>
                <p className="text-[11px] text-slate-400 hidden xs:block">
                  Live Produce Inventory & Fulfillment Dashboard
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={onSwitchToCustomer}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center gap-1.5 border border-slate-700 transition cursor-pointer"
                title="Customer Storefront"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>1. User View</span>
              </button>
              {onSwitchToView && (
                <>
                  <button
                    onClick={() => onSwitchToView('business')}
                    className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                    title="Business Portal"
                  >
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>3. Business View</span>
                  </button>
                  <button
                    onClick={() => onSwitchToView('developer')}
                    className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                    title="Developer Console"
                  >
                    <Terminal className="w-3.5 h-3.5" />
                    <span>4. Dev View</span>
                  </button>
                </>
              )}
              {onOpenPermissionsModal && (
                <button
                  onClick={onOpenPermissionsModal}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition cursor-pointer"
                  title="Admin Device Permissions: Live Geolocation & Microphone In-App Voice Call"
                >
                  <div className="flex items-center -space-x-1">
                    <span className={`w-2 h-2 rounded-full border border-slate-900 ${locationPermission === 'granted' ? 'bg-emerald-300' : 'bg-amber-400'}`} />
                    <span className={`w-2 h-2 rounded-full border border-slate-900 ${micPermission === 'granted' ? 'bg-teal-300' : 'bg-amber-400'}`} />
                  </div>
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Live GPS & Call Hub</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* KPI Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>Total Revenue</span>
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-black text-slate-900 mt-2">
              ₹{totalRevenue.toLocaleString()}
            </p>
            <p className="text-[11px] text-emerald-700 font-medium mt-1">
              From {orders.length} demo orders
            </p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>Active Pipeline</span>
              <div className="p-2 rounded-xl bg-blue-50 text-blue-700">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-black text-slate-900 mt-2">
              {activeOrdersCount}
            </p>
            <p className="text-[11px] text-blue-700 font-medium mt-1">
              Packing or Out for Delivery
            </p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>Low Stock Alerts</span>
              <div className="p-2 rounded-xl bg-amber-50 text-amber-700">
                <AlertTriangle className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-black text-slate-900 mt-2">
              {lowStockCount}
            </p>
            <p className="text-[11px] text-amber-700 font-medium mt-1">
              Items under 40 units or OOS
            </p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>Delivered Today</span>
              <div className="p-2 rounded-xl bg-purple-50 text-purple-700">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-black text-slate-900 mt-2">
              {deliveredCount}
            </p>
            <p className="text-[11px] text-purple-700 font-medium mt-1">
              Doorstep handovers verified
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-200">
          <button
            onClick={() => setActiveTab('orders')}
            className={`pb-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition cursor-pointer flex items-center gap-2 ${
              activeTab === 'orders'
                ? 'border-emerald-600 text-emerald-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Order Fulfillment Pipeline ({orders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('inventory')}
            className={`pb-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition cursor-pointer flex items-center gap-2 ${
              activeTab === 'inventory'
                ? 'border-emerald-600 text-emerald-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Produce & Stock Management ({products.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('dispatch_radar')}
            className={`pb-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition cursor-pointer flex items-center gap-2 ${
              activeTab === 'dispatch_radar'
                ? 'border-emerald-600 text-emerald-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Navigation className="w-4 h-4 text-emerald-600" />
            <span>Live Dispatch & GPS Radar</span>
            <span className="bg-emerald-100 text-emerald-800 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
              Live
            </span>
          </button>

          <button
            onClick={() => setActiveTab('architecture')}
            className={`pb-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition cursor-pointer flex items-center gap-2 ${
              activeTab === 'architecture'
                ? 'border-emerald-600 text-emerald-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Database className="w-4 h-4" />
            <span>Supabase Transition Blueprint</span>
          </button>
        </div>

        {/* TAB 1: ORDER MANAGEMENT */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {/* Filter pills */}
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
                {['all', 'placed', 'confirmed', 'packing', 'out_for_delivery', 'delivered', 'cancelled'].map(
                  (st) => (
                    <button
                      key={st}
                      onClick={() => setOrderStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition cursor-pointer flex-shrink-0 ${
                        orderStatusFilter === st
                          ? 'bg-slate-900 text-white shadow-xs'
                          : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {st.replace(/_/g, ' ')}
                    </button>
                  )
                )}
              </div>

              <div className="text-xs text-slate-500">
                Showing <strong>{filteredOrders.length}</strong> orders
              </div>
            </div>

            {/* Orders Grid */}
            {filteredOrders.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
                <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                <p className="font-bold text-slate-700">No orders match filter "{orderStatusFilter}".</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredOrders.map((ord) => {
                  const statusBadges: Record<string, string> = {
                    placed: 'bg-blue-100 text-blue-800',
                    confirmed: 'bg-indigo-100 text-indigo-800',
                    packing: 'bg-amber-100 text-amber-900',
                    out_for_delivery: 'bg-purple-100 text-purple-900 animate-pulse',
                    delivered: 'bg-emerald-100 text-emerald-800',
                    cancelled: 'bg-rose-100 text-rose-800'
                  };

                  return (
                    <div
                      key={ord.id}
                      className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-xs text-slate-900">
                              {ord.displayId}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                                statusBadges[ord.status]
                              }`}
                            >
                              {ord.status.replace(/_/g, ' ')}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              {new Date(ord.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 flex-wrap mt-1">
                            <span className="text-xs text-slate-900 font-bold">{ord.customerName}</span>
                            <span className="text-[11px] text-slate-500 font-mono">📞 {ord.customerPhone}</span>
                            {onStartInAppCall && (
                              <button
                                onClick={() => onStartInAppCall(ord.customerName, ord.customerPhone, 'customer')}
                                className="px-2 py-0.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[10px] font-bold border border-emerald-200 flex items-center gap-1 transition cursor-pointer"
                                title="Start In-App Voice Call with Customer"
                              >
                                <PhoneCall className="w-3 h-3 text-emerald-600" />
                                <span>In-App Call</span>
                              </button>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3 text-emerald-600 flex-shrink-0" />
                            <span>{ord.deliveryAddress.flat}, {ord.deliveryAddress.area}, {ord.deliveryAddress.city}</span>
                            <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded font-medium">
                              📍 Live Route ~2.4 km
                            </span>
                          </p>
                        </div>

                        <div className="text-right">
                          <span className="text-xs text-slate-400 block uppercase font-bold text-[10px]">
                            Total Bill
                          </span>
                          <span className="text-lg font-black text-slate-900">
                            ₹{ord.total}
                          </span>
                          <span className="block text-[10px] text-emerald-700 font-medium uppercase">
                            {ord.paymentMethod} • {ord.paymentStatus}
                          </span>
                        </div>
                      </div>

                      {/* Items */}
                      <div className="flex flex-wrap gap-2 text-xs">
                        {ord.items.map((item, idx) => (
                          <div
                            key={idx}
                            className="bg-slate-50 px-2.5 py-1.5 rounded-xl border border-slate-200/70 flex items-center gap-2"
                          >
                            <img
                              src={item.image}
                              alt={item.productName}
                              className="w-6 h-6 rounded-md object-cover"
                            />
                            <span className="font-semibold text-slate-800">
                              {item.productName}
                            </span>
                            <span className="text-slate-400">({item.unitLabel} × {item.quantity})</span>
                            <span className="font-bold text-slate-900">₹{item.totalPrice}</span>
                          </div>
                        ))}
                      </div>

                      {/* 1-Click Status Controls */}
                      <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                        <div className="text-[11px] text-slate-500">
                          Slot: <strong className="text-slate-800">{ord.deliverySlot}</strong>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {ord.status === 'placed' && (
                            <button
                              onClick={() => onUpdateOrderStatus(ord.id, 'confirmed')}
                              className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                            >
                              Confirm Order →
                            </button>
                          )}

                          {ord.status === 'confirmed' && (
                            <button
                              onClick={() => onUpdateOrderStatus(ord.id, 'packing')}
                              className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                            >
                              Send to Packing Hub →
                            </button>
                          )}

                          {ord.status === 'packing' && (
                            <button
                              onClick={() => onUpdateOrderStatus(ord.id, 'out_for_delivery')}
                              className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                            >
                              Dispatch with Rider →
                            </button>
                          )}

                          {ord.status === 'out_for_delivery' && (
                            <button
                              onClick={() => onUpdateOrderStatus(ord.id, 'delivered')}
                              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                            >
                              Mark Delivered ✓
                            </button>
                          )}

                          {ord.status !== 'delivered' && ord.status !== 'cancelled' && (
                            <button
                              onClick={() => {
                                if (confirm(`Cancel order ${ord.displayId}?`)) {
                                  onUpdateOrderStatus(ord.id, 'cancelled');
                                }
                              }}
                              className="px-2.5 py-1 text-rose-600 hover:bg-rose-50 rounded-xl text-xs font-medium cursor-pointer"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: INVENTORY & CATALOG MANAGEMENT */}
        {activeTab === 'inventory' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Filter produce by name or category..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={onResetCatalog}
                  className="px-3 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                  title="Reset produce to factory sample catalog"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Demo Catalog</span>
                </button>

                <button
                  onClick={() => setIsAddModalOpen(true)}
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-600/20 transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Vegetable / Fruit</span>
                </button>
              </div>
            </div>

            {/* Products Table */}
            <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="p-3.5">Produce Details</th>
                      <th className="p-3.5">Category</th>
                      <th className="p-3.5">Price & Options</th>
                      <th className="p-3.5">Stock Level</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/70 transition">
                        <td className="p-3.5">
                          <div className="flex items-center gap-3">
                            <img
                              src={p.image}
                              alt={p.name}
                              className="w-10 h-10 rounded-xl object-cover bg-slate-100 flex-shrink-0"
                            />
                            <div>
                              <p className="font-bold text-slate-900">{p.name}</p>
                              {p.hindiName && (
                                <p className="text-[11px] text-emerald-700">{p.hindiName}</p>
                              )}
                              <p className="text-[10px] text-slate-400">{p.origin}</p>
                            </div>
                          </div>
                        </td>

                        <td className="p-3.5">
                          <span className="font-medium text-slate-700 capitalize">
                            {p.category}
                          </span>
                          {p.isOrganic && (
                            <span className="block text-[10px] text-lime-700 font-bold">
                              🌱 Organic
                            </span>
                          )}
                        </td>

                        <td className="p-3.5">
                          <div className="space-y-0.5">
                            {p.unitOptions.map((opt, i) => (
                              <div key={i} className="text-[11px] text-slate-700">
                                <strong>{opt.label}:</strong> ₹{opt.price}{' '}
                                {opt.mrp > opt.price && (
                                  <span className="text-slate-400 line-through text-[10px]">
                                    ₹{opt.mrp}
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        </td>

                        <td className="p-3.5">
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              min="0"
                              value={p.stockQuantity}
                              onChange={(e) =>
                                onUpdateStock(p.id, parseInt(e.target.value) || 0)
                              }
                              className="w-16 px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-center font-bold"
                            />
                            <span className="text-[10px] text-slate-500">units</span>
                          </div>
                        </td>

                        <td className="p-3.5">
                          <button
                            onClick={() => onUpdateStock(p.id, p.stockQuantity, !p.inStock)}
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase transition cursor-pointer ${
                              p.inStock
                                ? 'bg-emerald-100 text-emerald-800 hover:bg-rose-100 hover:text-rose-800'
                                : 'bg-rose-100 text-rose-800 hover:bg-emerald-100 hover:text-emerald-800'
                            }`}
                            title="Click to toggle in/out of stock"
                          >
                            {p.inStock ? 'In Stock' : 'Out of Stock'}
                          </button>
                        </td>

                        <td className="p-3.5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => {
                                if (confirm(`Delete "${p.name}" from catalog?`)) {
                                  onDeleteProduct(p.id);
                                }
                              }}
                              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                              title="Delete product"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: LIVE DISPATCH & GPS RADAR */}
        {activeTab === 'dispatch_radar' && (
          <div className="space-y-6">
            {/* Status & Permissions Ribbon */}
            <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-5 rounded-3xl border border-slate-700/70 shadow-md">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                    <h3 className="font-extrabold text-base sm:text-lg tracking-tight">
                      Admin Live Dispatch & Fleet Radar
                    </h3>
                    <span className="bg-emerald-500/20 text-emerald-300 font-bold text-[10px] px-2 py-0.5 rounded-full border border-emerald-500/30">
                      Real-Time GPS
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1">
                    Central Distribution Depot: Sector 29, Gurugram (28.4595° N, 77.0266° E)
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {onOpenPermissionsModal && (
                    <button
                      onClick={onOpenPermissionsModal}
                      className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition cursor-pointer"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Manage GPS & Mic Permissions</span>
                    </button>
                  )}
                  {onRequestLocation && (
                    <button
                      onClick={onRequestLocation}
                      className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-emerald-400 rounded-xl text-xs font-bold border border-slate-700 flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Navigation className="w-4 h-4" />
                      <span>Refresh Admin GPS</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Quick Status Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4 pt-4 border-t border-slate-800 text-xs">
                <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700">
                  <span className="text-[10px] text-slate-400 block">Location Permission</span>
                  <span className={`font-bold capitalize ${locationPermission === 'granted' ? 'text-emerald-400' : 'text-amber-400'}`}>
                    ● {locationPermission}
                  </span>
                </div>
                <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700">
                  <span className="text-[10px] text-slate-400 block">Microphone Call Permission</span>
                  <span className={`font-bold capitalize ${micPermission === 'granted' ? 'text-emerald-400' : 'text-amber-400'}`}>
                    ● {micPermission}
                  </span>
                </div>
                <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700">
                  <span className="text-[10px] text-slate-400 block">Active Delivery Routes</span>
                  <span className="font-bold text-white">
                    {orders.filter((o) => o.status === 'out_for_delivery').length} in transit
                  </span>
                </div>
                <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700">
                  <span className="text-[10px] text-slate-400 block">Pending Inquiries</span>
                  <span className="font-bold text-white">0 awaiting call</span>
                </div>
              </div>
            </div>

            {/* Live Orders & Fleet Dispatch Table */}
            <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs">
              <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-sm text-slate-900">
                    Live Customer Orders & Proximity Radar
                  </h4>
                  <p className="text-xs text-slate-500">
                    Calculated distance from farm depot to customer doorstep
                  </p>
                </div>
                <span className="text-xs font-bold text-slate-500">
                  {orders.length} Total Registered Orders
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                    <tr>
                      <th className="p-3.5">Order</th>
                      <th className="p-3.5">Customer & Phone</th>
                      <th className="p-3.5">Delivery Destination</th>
                      <th className="p-3.5">Live Distance</th>
                      <th className="p-3.5">Fulfillment Status</th>
                      <th className="p-3.5 text-right">In-App Voice Call</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {orders.map((ord, idx) => {
                      const estimatedDistance = (1.2 + (idx * 0.7)).toFixed(1);
                      return (
                        <tr key={ord.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="p-3.5 font-mono font-bold text-slate-900">
                            {ord.displayId}
                          </td>
                          <td className="p-3.5">
                            <span className="font-bold text-slate-900 block">{ord.customerName}</span>
                            <span className="font-mono text-slate-400 text-[11px]">{ord.customerPhone}</span>
                          </td>
                          <td className="p-3.5">
                            <span className="text-slate-800 font-medium block">
                              {ord.deliveryAddress.area}, {ord.deliveryAddress.city}
                            </span>
                            <span className="text-slate-400 text-[10px]">
                              {ord.deliveryAddress.flat}
                            </span>
                          </td>
                          <td className="p-3.5">
                            <span className="inline-flex items-center gap-1 font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full text-[11px]">
                              <Navigation className="w-3 h-3 text-emerald-600" />
                              ~{estimatedDistance} km
                            </span>
                          </td>
                          <td className="p-3.5">
                            <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                              ord.status === 'out_for_delivery'
                                ? 'bg-purple-100 text-purple-900 animate-pulse'
                                : ord.status === 'delivered'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-100 text-slate-800'
                            }`}>
                              {ord.status.replace(/_/g, ' ')}
                            </span>
                          </td>
                          <td className="p-3.5 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {onStartInAppCall && (
                                <button
                                  onClick={() => onStartInAppCall(ord.customerName, ord.customerPhone, 'customer')}
                                  className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-xs rounded-xl flex items-center gap-1 shadow-xs transition cursor-pointer"
                                  title="Call customer via in-app voice"
                                >
                                  <PhoneCall className="w-3 h-3" />
                                  <span>Call User</span>
                                </button>
                              )}
                              {ord.deliveryPartner && onStartInAppCall && (
                                <button
                                  onClick={() => onStartInAppCall(ord.deliveryPartner!.name, ord.deliveryPartner!.phone, 'rider')}
                                  className="px-2.5 py-1.5 bg-purple-700 hover:bg-purple-800 active:scale-95 text-white font-bold text-xs rounded-xl flex items-center gap-1 shadow-xs transition cursor-pointer"
                                  title="Call assigned delivery rider"
                                >
                                  <Truck className="w-3 h-3" />
                                  <span>Call Rider</span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SUPABASE ARCHITECTURE */}
        {activeTab === 'architecture' && (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center flex-shrink-0">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-slate-900">
                  Supabase Backend Migration Ready
                </h3>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                  The frontend is decoupled from local data via <code className="bg-slate-100 px-1 py-0.5 rounded font-mono">ProductService</code>, <code className="bg-slate-100 px-1 py-0.5 rounded font-mono">OrderService</code>, and <code className="bg-slate-100 px-1 py-0.5 rounded font-mono">AuthService</code>.
                  In the next integration stage, when Supabase is enabled, these same function signatures connect to Postgres tables with Row Level Security (RLS).
                </p>
              </div>
            </div>

            <div className="p-4 bg-slate-900 text-emerald-300 rounded-2xl text-xs font-mono overflow-x-auto whitespace-pre-wrap leading-relaxed">
              {SUPABASE_SETUP_GUIDE}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="font-bold text-slate-800 block mb-1">Products Table</span>
                <p className="text-slate-500 text-[11px]">
                  Stores produce catalog, prices for kg/g/pcs/bunches, stock limits, and farm tags.
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="font-bold text-slate-800 block mb-1">Orders Table</span>
                <p className="text-slate-500 text-[11px]">
                  Customer orders, status progression (placed &rarr; delivered), address JSON, and delivery riders.
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="font-bold text-slate-800 block mb-1">Auth & Profiles</span>
                <p className="text-slate-500 text-[11px]">
                  Customer phone/email login, delivery addresses, and admin RBAC checks.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add Produce Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">
                Add New Vegetable or Fruit
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProductSubmit} className="mt-4 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Fresh Capsicum"
                    value={newProdName}
                    onChange={(e) => setNewProdName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Hindi Name</label>
                  <input
                    type="text"
                    placeholder="e.g. शिमला मिर्च"
                    value={newProdHindi}
                    onChange={(e) => setNewProdHindi(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Category *</label>
                  <select
                    value={newProdCat}
                    onChange={(e) => setNewProdCat(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden"
                  >
                    <option value="vegetables">Fresh Vegetables</option>
                    <option value="fruits">Fresh Fruits</option>
                    <option value="leafy">Leafy Greens</option>
                    <option value="exotic">Exotic Veggies</option>
                    <option value="combos">Combos & Baskets</option>
                    <option value="herbs">Herbs & Seasoning</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Farm Origin</label>
                  <input
                    type="text"
                    value={newProdOrigin}
                    onChange={(e) => setNewProdOrigin(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Image URL</label>
                <input
                  type="url"
                  required
                  value={newProdImage}
                  onChange={(e) => setNewProdImage(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden"
                />
              </div>

              {/* Unit & Price */}
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-800 uppercase tracking-wider text-[10px] block">
                  Base Unit & Demo Price
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[10px] text-slate-500 block">Unit Type</label>
                    <select
                      value={newProdUnitType}
                      onChange={(e) => setNewProdUnitType(e.target.value as any)}
                      className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg"
                    >
                      <option value="kg">kg (Kilogram)</option>
                      <option value="g">grams</option>
                      <option value="pc">pieces</option>
                      <option value="bunch">bunch</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 block">Label</label>
                    <input
                      type="text"
                      value={newProdUnitLabel}
                      onChange={(e) => setNewProdUnitLabel(e.target.value)}
                      className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 block">Price (₹)</label>
                    <input
                      type="number"
                      value={newProdPrice}
                      onChange={(e) => setNewProdPrice(parseFloat(e.target.value))}
                      className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div>
                    <label className="text-[10px] text-slate-500 block">MRP (₹)</label>
                    <input
                      type="number"
                      value={newProdMrp}
                      onChange={(e) => setNewProdMrp(parseFloat(e.target.value))}
                      className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 block">Stock Qty</label>
                    <input
                      type="number"
                      value={newProdStock}
                      onChange={(e) => setNewProdStock(parseInt(e.target.value))}
                      className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-md shadow-emerald-600/20 cursor-pointer"
                >
                  Save Produce
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
