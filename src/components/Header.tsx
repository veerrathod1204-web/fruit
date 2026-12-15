import React, { useState } from 'react';
import { 
  ShoppingBag, 
  MapPin, 
  Search, 
  ShieldCheck, 
  User as UserIcon, 
  ChevronDown, 
  Leaf, 
  Sparkles,
  SlidersHorizontal,
  X,
  Mic,
  PhoneCall,
  Navigation,
  Lock
} from 'lucide-react';
import { Address, User, AppNotification, AppRole } from '../types';
import { NotificationDropdown } from './NotificationDropdown';
import { Briefcase, Terminal } from 'lucide-react';
import { PermissionStateStatus } from '../services/callAndLocationService';

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  currentRole: AppRole;
  onSwitchRole: (role: AppRole) => void;
  currentUser: User;
  onOpenProfile: () => void;
  onOpenAddressSelector: () => void;
  onNavigateHome: () => void;
  activeCategory: string;
  notifications: AppNotification[];
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
  onClearNotifications: () => void;
  onSelectNotificationOrder: (orderId: string) => void;
  onOpenRoleModal?: () => void;
  onOpenPermissionsModal?: () => void;
  onOpenGeminiAIInsights?: () => void;
  locationPermission?: PermissionStateStatus;
  micPermission?: PermissionStateStatus;
  onQuickInAppCall?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  cartCount,
  onOpenCart,
  searchQuery,
  onSearchChange,
  currentRole,
  onSwitchRole,
  currentUser,
  onOpenProfile,
  onOpenAddressSelector,
  onNavigateHome,
  notifications,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onClearNotifications,
  onSelectNotificationOrder,
  onOpenRoleModal,
  onOpenPermissionsModal,
  onOpenGeminiAIInsights,
  locationPermission = 'prompt',
  micPermission = 'prompt',
  onQuickInAppCall
}) => {
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const defaultAddress = currentUser.addresses.find((a) => a.isDefault) || currentUser.addresses[0];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-emerald-100 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3 sm:gap-6">
          
          {/* Logo & Brand */}
          <div 
            onClick={onNavigateHome}
            className="flex items-center gap-2.5 cursor-pointer flex-shrink-0 group"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-700 via-emerald-600 to-green-500 flex items-center justify-center text-white shadow-md shadow-emerald-600/20 group-hover:scale-105 transition-transform duration-200">
              <Leaf className="w-5 h-5 fill-emerald-100/30" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-lg tracking-tight text-slate-900 group-hover:text-emerald-700 transition-colors">
                  Nitin Fresh
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 uppercase tracking-wider">
                  Farm
                </span>
              </div>
              <p className="text-[11px] font-medium text-emerald-700/90 -mt-0.5 hidden xs:block">
                Vegetables & Fruits Delivery
              </p>
            </div>
          </div>

          {/* Delivery Location Pill (Mobile & Desktop) */}
          <button
            onClick={onOpenAddressSelector}
            className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 hover:bg-emerald-100/80 text-emerald-900 border border-emerald-200/60 transition-colors text-left max-w-[210px] cursor-pointer"
            title="Change Delivery Location"
          >
            <MapPin className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <div className="truncate">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                Delivering to
              </p>
              <p className="text-xs font-bold truncate text-slate-800">
                {defaultAddress ? `${defaultAddress.area}, ${defaultAddress.city}` : 'Select Location'}
              </p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0 ml-auto" />
          </button>

          {/* Desktop Search Bar (pure independent search) */}
          <div className="hidden lg:flex flex-1 max-w-md relative items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              placeholder="Search fresh tomatoes, spinach, apples, bhindi..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-10 pr-9 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-3 text-slate-400 hover:text-slate-600 p-0.5 rounded-full"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Right Action Icons */}
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            {/* Mobile Search Button */}
            <button
              onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 cursor-pointer"
              aria-label="Search"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Role / Portal Access Button */}
            {currentRole === 'customer' ? (
              <button
                onClick={() => (onOpenRoleModal ? onOpenRoleModal() : onSwitchRole('business'))}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer border bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200"
                title="Staff & Executive Login (Nitin Makwana / Veer)"
              >
                <Lock className="w-3.5 h-3.5 text-slate-500" />
                <span className="hidden xs:inline">Login</span>
              </button>
            ) : currentRole === 'business' ? (
              <div className="flex items-center gap-1.5">
                <span className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-blue-900 text-blue-200 border border-blue-700 shadow-xs">
                  <Briefcase className="w-3.5 h-3.5 text-blue-400" />
                  <span>Nitin Makwana</span>
                </span>
                <button
                  onClick={() => onSwitchRole('customer')}
                  className="text-[11px] font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2 py-1.5 rounded-xl border border-slate-200 transition cursor-pointer"
                  title="Return to Customer Storefront"
                >
                  Exit
                </button>
              </div>
            ) : currentRole === 'developer' ? (
              <div className="flex items-center gap-1.5">
                <span className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-purple-900 text-purple-200 border border-purple-700 shadow-xs">
                  <Terminal className="w-3.5 h-3.5 text-purple-400" />
                  <span>Veer (Dev)</span>
                </span>
                <button
                  onClick={() => onSwitchRole('customer')}
                  className="text-[11px] font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2 py-1.5 rounded-xl border border-slate-200 transition cursor-pointer"
                  title="Return to Customer Storefront"
                >
                  Exit
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <span className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-800 text-white border border-emerald-700 shadow-xs">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
                  <span>Admin</span>
                </span>
                <button
                  onClick={() => onSwitchRole('customer')}
                  className="text-[11px] font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2 py-1.5 rounded-xl border border-slate-200 transition cursor-pointer"
                  title="Return to Customer Storefront"
                >
                  Exit
                </button>
              </div>
            )}

            {/* Live Location & In-App Call Permissions Hub */}
            {onOpenPermissionsModal && (
              <button
                onClick={onOpenPermissionsModal}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-800 hover:text-emerald-900 border border-slate-200 hover:border-emerald-200 transition cursor-pointer text-xs font-bold"
                title="Manage Live GPS Location and In-App Call Permissions"
              >
                <div className="flex items-center -space-x-1">
                  <span 
                    className={`w-2 h-2 rounded-full border border-white ${
                      locationPermission === 'granted' ? 'bg-emerald-500' : 'bg-amber-500'
                    }`} 
                    title={`Location: ${locationPermission}`}
                  />
                  <span 
                    className={`w-2 h-2 rounded-full border border-white ${
                      micPermission === 'granted' ? 'bg-teal-500' : 'bg-amber-500'
                    }`} 
                    title={`Mic: ${micPermission}`}
                  />
                </div>
                <span className="hidden sm:inline">Live GPS & Call</span>
                <span className="sm:hidden flex items-center gap-0.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                  <Mic className="w-3.5 h-3.5 text-teal-600" />
                </span>
              </button>
            )}

            {/* Gemini AI Freshness & Delivery Advisor Trigger */}
            {onOpenGeminiAIInsights && (
              <button
                onClick={onOpenGeminiAIInsights}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-400/20 to-emerald-400/20 hover:from-amber-400/30 hover:to-emerald-400/30 text-emerald-950 border border-emerald-300/60 transition cursor-pointer text-xs font-bold shadow-2xs"
                title="Gemini AI Freshness, Route ETA & Chef Advice"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
                <span className="hidden md:inline">Gemini AI</span>
              </button>
            )}

            {/* Notification Bell Dropdown */}
            <NotificationDropdown
              notifications={notifications}
              onMarkAsRead={onMarkNotificationRead}
              onMarkAllAsRead={onMarkAllNotificationsRead}
              onClearAll={onClearNotifications}
              onSelectOrder={onSelectNotificationOrder}
            />

            {/* Profile Button (Desktop) */}
            <button
              onClick={onOpenProfile}
              className="hidden sm:flex items-center gap-2 p-1.5 pl-2 pr-3 rounded-xl hover:bg-emerald-50 text-slate-700 border border-transparent hover:border-emerald-200 cursor-pointer transition"
            >
              <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs">
                {currentUser.name ? currentUser.name.charAt(0) : 'U'}
              </div>
              <span className="text-xs font-semibold max-w-[80px] truncate">
                {currentUser.name.split(' ')[0]}
              </span>
            </button>

            {/* Cart Button */}
            <button
              onClick={onOpenCart}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-semibold text-xs shadow-md shadow-emerald-600/20 transition cursor-pointer"
            >
              <div className="relative">
                <ShoppingBag className="w-4 h-4" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-amber-400 text-slate-950 text-[10px] font-black h-4 min-w-[16px] px-1 rounded-full flex items-center justify-center shadow-xs">
                    {cartCount}
                  </span>
                )}
              </div>
              <span className="hidden xs:inline">Basket</span>
            </button>
          </div>
        </div>

        {/* Mobile Search Expandable Bar */}
        {mobileSearchOpen && (
          <div className="lg:hidden pb-3 pt-1">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                type="text"
                autoFocus
                placeholder="Search tomatoes, onions, spinach..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-9 pr-9 py-2 rounded-xl bg-slate-100 border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30"
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange('')}
                  className="absolute right-3 text-slate-400 hover:text-slate-600 p-0.5 rounded-full"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Mobile Delivery Location Strip */}
        <div 
          onClick={onOpenAddressSelector}
          className="md:hidden py-1.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-600 cursor-pointer"
        >
          <div className="flex items-center gap-1.5 truncate">
            <MapPin className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
            <span className="font-semibold text-emerald-800">Delivering to:</span>
            <span className="truncate font-medium text-slate-700">
              {defaultAddress ? `${defaultAddress.flat}, ${defaultAddress.area}` : 'Set delivery address'}
            </span>
          </div>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
        </div>
      </div>
    </header>
  );
};
