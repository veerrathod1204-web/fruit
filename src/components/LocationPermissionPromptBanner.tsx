import React, { useState } from 'react';
import { 
  MapPin, 
  Navigation, 
  Sparkles, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  X, 
  ArrowRight,
  Radio
} from 'lucide-react';
import { PermissionStateStatus, LocationCoordinates } from '../services/callAndLocationService';

interface LocationPermissionPromptBannerProps {
  locationPermission: PermissionStateStatus;
  userCoords: LocationCoordinates | null;
  onRequestLocation: () => Promise<LocationCoordinates | null>;
  onOpenPermissionsHub: () => void;
  onOpenGeminiAIInsights: () => void;
  onOpenManualAddressModal: () => void;
}

export const LocationPermissionPromptBanner: React.FC<LocationPermissionPromptBannerProps> = ({
  locationPermission,
  userCoords,
  onRequestLocation,
  onOpenPermissionsHub,
  onOpenGeminiAIInsights,
  onOpenManualAddressModal
}) => {
  const [isDismissed, setIsDismissed] = useState(false);
  const [isRequesting, setIsRequesting] = useState(false);

  const handleRequest = async () => {
    setIsRequesting(true);
    try {
      await onRequestLocation();
    } finally {
      setIsRequesting(false);
    }
  };

  if (isDismissed) return null;

  // 1. Permission GRANTED State
  if (locationPermission === 'granted' && userCoords) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 text-white rounded-2xl p-3 sm:p-4 border border-emerald-500/30 shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center shrink-0">
              <Navigation className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider bg-emerald-500/30 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-400/20 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live GPS Active
                </span>
                <span className="text-xs text-slate-300 hidden md:inline">
                  ±{userCoords.accuracy}m Accuracy
                </span>
              </div>
              <p className="text-xs sm:text-sm font-bold text-white truncate mt-0.5">
                {userCoords.addressLabel || 'Sector 29, Gurugram'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={onOpenGeminiAIInsights}
              className="bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs px-3.5 py-2 rounded-xl transition cursor-pointer flex items-center gap-1.5 shadow-sm shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-slate-950" />
              <span>Gemini AI Insights</span>
            </button>
            <button
              onClick={handleRequest}
              disabled={isRequesting}
              title="Refresh GPS Location"
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-emerald-200 transition cursor-pointer text-xs shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRequesting ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. Permission DENIED / BLOCKED State
  if (locationPermission === 'denied') {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-slate-900 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0 mt-0.5">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-rose-900 uppercase tracking-wider">
                  Location Permission Blocked
                </span>
                <span className="text-[10px] bg-rose-200/60 text-rose-800 font-semibold px-2 py-0.5 rounded-full">
                  Browser Settings Required
                </span>
              </div>
              <p className="text-xs text-rose-800 leading-relaxed max-w-2xl">
                Nitin Fresh needs your location to dispatch 90-minute farm orders and activate Gemini AI delivery routing. Please click the <strong>🔒 lock / site settings icon</strong> in your browser address bar to allow location.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto justify-end pt-1 md:pt-0">
            <button
              onClick={handleRequest}
              disabled={isRequesting}
              className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition cursor-pointer flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRequesting ? 'animate-spin' : ''}`} />
              <span>Retry Permission</span>
            </button>
            <button
              onClick={onOpenManualAddressModal}
              className="bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 font-bold text-xs px-3.5 py-2 rounded-xl transition cursor-pointer"
            >
              Set Manually
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. Permission PROMPT / DEFAULT State (Request Permission)
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white p-4 sm:p-5 border border-emerald-400/30 shadow-lg">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 max-w-2xl">
            <div className="w-11 h-11 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 shadow-md">
              <MapPin className="w-6 h-6 animate-bounce" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-black uppercase tracking-wider text-amber-300 flex items-center gap-1">
                  <Radio className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                  Live GPS Permission Request
                </span>
                <span className="text-[10px] font-bold bg-white/10 text-emerald-200 px-2 py-0.5 rounded-full">
                  Fast 90-Min Delivery & Gemini AI
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-extrabold text-white">
                Enable Live Location For Doorstep Tracking & Freshness Advice
              </h3>
              <p className="text-xs text-emerald-100/80 leading-relaxed">
                Allow Nitin Fresh to detect your GPS coordinates to compute live delivery ETA from our Sector 29 Hub and unlock AI seasonal recommendations via free Gemini API.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 w-full md:w-auto justify-end flex-wrap">
            <button
              onClick={handleRequest}
              disabled={isRequesting}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm px-4 py-2.5 rounded-xl transition cursor-pointer flex items-center gap-2 shadow-md hover:scale-105"
            >
              {isRequesting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                  <span>Waiting for browser prompt...</span>
                </>
              ) : (
                <>
                  <MapPin className="w-4 h-4 text-slate-950" />
                  <span>Allow Location Access</span>
                </>
              )}
            </button>
            <button
              onClick={onOpenPermissionsHub}
              className="bg-white/10 hover:bg-white/20 text-white font-bold text-xs px-3 py-2.5 rounded-xl transition cursor-pointer border border-white/20"
            >
              Permissions Hub
            </button>
            <button
              onClick={() => setIsDismissed(true)}
              className="p-2 text-emerald-200 hover:text-white transition cursor-pointer"
              title="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
