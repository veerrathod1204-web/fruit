import React from 'react';
import { 
  X, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Truck, 
  Package, 
  PhoneCall, 
  FileText, 
  RotateCcw, 
  AlertCircle,
  ShieldCheck,
  UserCheck
} from 'lucide-react';
import { Order, OrderStatus, OrderFeedback } from '../types';
import { LocationCoordinates } from '../services/callAndLocationService';
import { Navigation, Radio, Mic, Sparkles } from 'lucide-react';
import { OrderFeedbackCard } from './OrderFeedbackCard';
import { LiveOrderTrackingMap } from './LiveOrderTrackingMap';

interface OrderTrackingModalProps {
  order: Order | null;
  onClose: () => void;
  onCancelOrder?: (orderId: string) => void;
  onReorder?: (order: Order) => void;
  onStartInAppCall?: (name: string, phone: string, role: 'admin' | 'rider') => void;
  onRequestLocation?: () => Promise<any>;
  userCoords?: LocationCoordinates | null;
  isLiveTrackingEnabled?: boolean;
  onOpenPermissionsModal?: () => void;
  onOpenGeminiAIInsights?: () => void;
  onSubmitFeedback?: (orderId: string, feedback: OrderFeedback) => Promise<void> | void;
}

const STEPS: { status: OrderStatus; label: string; icon: any; description: string }[] = [
  {
    status: 'placed',
    label: 'Order Placed',
    icon: Clock,
    description: 'We received your order and sent it to the packing hub.'
  },
  {
    status: 'confirmed',
    label: 'Confirmed',
    icon: CheckCircle2,
    description: 'Fresh inventory allocated from morning harvest.'
  },
  {
    status: 'packing',
    label: 'Packed & Quality Checked',
    icon: Package,
    description: 'Ozone-washed, weighed, and sealed in eco-friendly pouches.'
  },
  {
    status: 'out_for_delivery',
    label: 'Out for Delivery',
    icon: Truck,
    description: 'Handed over to delivery rider on electric vehicle.'
  },
  {
    status: 'delivered',
    label: 'Delivered',
    icon: ShieldCheck,
    description: 'Delivered safely at your doorstep.'
  }
];

export const OrderTrackingModal: React.FC<OrderTrackingModalProps> = ({
  order,
  onClose,
  onCancelOrder,
  onReorder,
  onStartInAppCall,
  onRequestLocation,
  userCoords,
  isLiveTrackingEnabled = true,
  onOpenPermissionsModal,
  onOpenGeminiAIInsights,
  onSubmitFeedback
}) => {
  if (!order) return null;

  const getStepIndex = (status: OrderStatus) => {
    switch (status) {
      case 'placed':
        return 0;
      case 'confirmed':
        return 1;
      case 'packing':
        return 2;
      case 'out_for_delivery':
        return 3;
      case 'delivered':
        return 4;
      case 'cancelled':
        return -1;
      default:
        return 0;
    }
  };

  const currentStepIdx = getStepIndex(order.status);
  const isCancelled = order.status === 'cancelled';

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-800 to-emerald-700 text-white flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-xs bg-emerald-900/60 px-2 py-0.5 rounded-lg border border-emerald-600/50">
                {order.displayId}
              </span>
              {isCancelled ? (
                <span className="bg-rose-500 text-white font-bold text-[10px] px-2 py-0.5 rounded-full uppercase">
                  Cancelled
                </span>
              ) : order.status === 'delivered' ? (
                <span className="bg-emerald-400 text-emerald-950 font-bold text-[10px] px-2 py-0.5 rounded-full uppercase">
                  Delivered
                </span>
              ) : (
                <span className="bg-amber-400 text-slate-950 font-extrabold text-[10px] px-2 py-0.5 rounded-full uppercase animate-pulse">
                  Live Tracking
                </span>
              )}
            </div>
            <h3 className="text-base sm:text-lg font-black tracking-tight mt-1">
              {isCancelled
                ? 'Order Has Been Cancelled'
                : order.status === 'delivered'
                ? 'Order Delivered Successfully!'
                : 'Your Farm Fresh Produce is on its way'}
            </h3>
            <p className="text-xs text-emerald-100/80">
              Estimated Delivery: <strong className="text-white">{order.deliverySlot}</strong>
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* Timeline tracking */}
          {!isCancelled ? (
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">
                Delivery Progress
              </h4>
              <div className="space-y-4 relative before:absolute before:left-3.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
                {STEPS.map((step, idx) => {
                  const isDone = currentStepIdx >= idx;
                  const isCurrent = currentStepIdx === idx;
                  const Icon = step.icon;

                  return (
                    <div key={step.status} className="flex items-start gap-3 relative">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 z-10 transition-colors ${
                          isDone
                            ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30 ring-4 ring-emerald-50'
                            : 'bg-white border-2 border-slate-300 text-slate-400'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p
                            className={`text-xs font-bold ${
                              isDone ? 'text-slate-900' : 'text-slate-400'
                            }`}
                          >
                            {step.label}
                          </p>
                          {isCurrent && (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                              In Progress
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 leading-tight mt-0.5">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="bg-rose-50 p-4 rounded-2xl border border-rose-200 text-rose-900 text-xs flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
              <p>This order was marked cancelled. Any refund has been credited back to your original source.</p>
            </div>
          )}

          {/* Interactive Leaflet / OpenStreetMap Rider Tracking Map */}
          {!isCancelled && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Navigation className="w-3.5 h-3.5 text-emerald-600" />
                  Live Rider Route Map
                </span>
                <div className="flex items-center gap-2">
                  {onOpenGeminiAIInsights && (
                    <button
                      onClick={onOpenGeminiAIInsights}
                      className="text-[10px] text-amber-700 hover:text-amber-900 font-bold flex items-center gap-1 cursor-pointer bg-amber-50 px-2 py-0.5 rounded border border-amber-200"
                    >
                      <Sparkles className="w-3 h-3 text-amber-500" />
                      <span>Gemini AI Route Advice</span>
                    </button>
                  )}
                  {onOpenPermissionsModal && (
                    <button
                      onClick={onOpenPermissionsModal}
                      className="text-[10px] text-slate-500 hover:text-emerald-700 font-medium underline cursor-pointer"
                    >
                      GPS Calibration
                    </button>
                  )}
                </div>
              </div>

              <LiveOrderTrackingMap
                order={order}
                userCoords={userCoords}
                onStartInAppCall={onStartInAppCall}
                onRequestLocation={onRequestLocation}
              />
            </div>
          )}

          {/* Delivery Partner & In-App Calling Info */}
          {order.deliveryPartner && order.status === 'out_for_delivery' && (
            <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200/80 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-sm">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] text-emerald-800 font-bold uppercase tracking-wider block">
                      Assigned Delivery Partner
                    </span>
                    <p className="text-xs font-bold text-slate-900">
                      {order.deliveryPartner.name} ({order.deliveryPartner.vehicleNumber})
                    </p>
                    <p className="text-[11px] text-emerald-700">
                      Electric Cargo Bike • Masked & Sanitized
                    </p>
                  </div>
                </div>

                {/* Direct In-App Audio Call button */}
                <div className="flex items-center gap-2">
                  {onStartInAppCall ? (
                    <button
                      onClick={() => onStartInAppCall(order.deliveryPartner!.name, order.deliveryPartner!.phone, 'rider')}
                      className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition cursor-pointer"
                      title="Start In-App Voice Call with Rider"
                    >
                      <PhoneCall className="w-4 h-4" />
                      <span>In-App Call</span>
                    </button>
                  ) : null}
                  <a
                    href={`tel:${order.deliveryPartner.phone}`}
                    className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition"
                    title="Phone dialer fallback"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* In-App Call Store Support Button */}
          {onStartInAppCall && (
            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <div>
                  <p className="font-bold text-slate-900 text-xs">Need help with order {order.displayId}?</p>
                  <p className="text-[11px] text-slate-500">Instant in-app voice call with Farm Support Admin</p>
                </div>
              </div>
              <button
                onClick={() => onStartInAppCall('Nitin Fresh Store Admin', '+91 98765 43210', 'admin')}
                className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-xs transition cursor-pointer"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>In-App Call Store</span>
              </button>
            </div>
          )}

          {/* Delivery Address & Notes */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-1.5 text-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Delivering to
            </span>
            <p className="font-bold text-slate-900">
              {order.deliveryAddress.name} ({order.deliveryAddress.phone})
            </p>
            <p className="text-slate-600">
              {order.deliveryAddress.flat}, {order.deliveryAddress.area}
            </p>
            <p className="text-slate-500 text-[11px]">
              {order.deliveryAddress.city} - {order.deliveryAddress.pincode}
            </p>
            {order.deliveryInstructions && (
              <p className="text-emerald-800 font-medium pt-1 border-t border-slate-200/60">
                Note: {order.deliveryInstructions}
              </p>
            )}
          </div>

          {/* Ordered Items Summary */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
              Items in this Harvest ({order.items.length})
            </h4>
            <div className="space-y-2">
              {order.items.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-slate-200/80 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <img
                      src={item.image}
                      alt={item.productName}
                      className="w-10 h-10 rounded-lg object-cover bg-slate-100 flex-shrink-0"
                    />
                    <div>
                      <p className="font-bold text-slate-900 truncate max-w-[200px]">
                        {item.productName}
                      </p>
                      <p className="text-[11px] text-emerald-800">
                        {item.unitLabel} × {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-extrabold text-slate-900">
                    ₹{item.totalPrice}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Feedback UI when Delivered */}
          {order.status === 'delivered' && (
            <div className="bg-white rounded-2xl p-1 border border-emerald-100 shadow-2xs">
              <OrderFeedbackCard
                order={order}
                onSubmitFeedback={onSubmitFeedback || (async () => {})}
              />
            </div>
          )}

          {/* Price Breakdown */}
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Item Total</span>
              <span>₹{order.subtotal}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Delivery Fee</span>
              <span>{order.deliveryFee === 0 ? 'FREE' : `₹${order.deliveryFee}`}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Packaging & Handling</span>
              <span>₹{order.packagingFee}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-700 font-bold">
                <span>Coupon ({order.couponCode})</span>
                <span>- ₹{order.discount}</span>
              </div>
            )}
            <div className="pt-2 border-t border-slate-200 flex justify-between font-extrabold text-sm text-slate-900">
              <span>Total Paid ({order.paymentMethod.toUpperCase()})</span>
              <span>₹{order.total}</span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-white border-t border-slate-200/80 flex items-center justify-between gap-3 safe-bottom">
          {order.status === 'placed' && onCancelOrder && (
            <button
              onClick={() => {
                if (confirm('Are you sure you want to cancel this order?')) {
                  onCancelOrder(order.id);
                }
              }}
              className="px-4 py-2 text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-xl font-bold text-xs cursor-pointer"
            >
              Cancel Order
            </button>
          )}

          {onReorder && (
            <button
              onClick={() => {
                onReorder(order);
                onClose();
              }}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-xl font-bold text-xs border border-emerald-300 cursor-pointer ml-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reorder All Items</span>
            </button>
          )}

          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
