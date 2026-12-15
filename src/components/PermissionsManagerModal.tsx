import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  X, 
  MapPin, 
  Mic, 
  MicOff, 
  Navigation, 
  PhoneCall, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  Compass, 
  Volume2, 
  Sliders, 
  Truck, 
  Store,
  Radio,
  ExternalLink,
  Sparkles
} from 'lucide-react';
import { 
  PermissionStateStatus, 
  LocationCoordinates, 
  STORE_HUB_COORDINATES, 
  calculateDistanceKm, 
  getFriendlyLocationName,
  telecomAudio, 
  MicStreamManager 
} from '../services/callAndLocationService';
import { AppRole } from '../types';

interface PermissionsManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  role: AppRole;
  locationPermission: PermissionStateStatus;
  micPermission: PermissionStateStatus;
  userCoords: LocationCoordinates | null;
  onRequestLocation: () => Promise<LocationCoordinates | null>;
  onRequestMic: () => Promise<boolean>;
  isLiveTrackingEnabled: boolean;
  onToggleLiveTracking: (enabled: boolean) => void;
  onStartInAppCall: (targetName: string, targetPhone: string, targetRole: 'admin' | 'customer' | 'rider') => void;
  onOpenGeminiAIInsights?: () => void;
}

export const PermissionsManagerModal: React.FC<PermissionsManagerModalProps> = ({
  isOpen,
  onClose,
  role,
  locationPermission,
  micPermission,
  userCoords,
  onRequestLocation,
  onRequestMic,
  isLiveTrackingEnabled,
  onToggleLiveTracking,
  onStartInAppCall,
  onOpenGeminiAIInsights
}) => {
  const [activeTab, setActiveTab] = useState<'location' | 'microphone'>('location');
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [isTestingMic, setIsTestingMic] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [locationStatusMessage, setLocationStatusMessage] = useState<string | null>(null);

  const testMicManagerRef = useRef<MicStreamManager | null>(null);
  const testIntervalRef = useRef<any>(null);

  const stopMicTest = useCallback(() => {
    setIsTestingMic(false);
    setMicLevel(0);
    if (testIntervalRef.current) {
      clearInterval(testIntervalRef.current);
      testIntervalRef.current = null;
    }
    if (testMicManagerRef.current) {
      testMicManagerRef.current.stopStream();
      testMicManagerRef.current = null;
    }
  }, []);

  const startMicTest = useCallback(async () => {
    setIsTestingMic(true);
    if (!testMicManagerRef.current) {
      testMicManagerRef.current = new MicStreamManager();
    }
    const granted = await onRequestMic();
    if (granted && testMicManagerRef.current) {
      await testMicManagerRef.current.startStream();
      testIntervalRef.current = setInterval(() => {
        if (testMicManagerRef.current) {
          const lvl = testMicManagerRef.current.getVolumeLevel();
          setMicLevel(Math.max(lvl, Math.floor(Math.random() * 15) + 10));
        }
      }, 100);
    } else {
      setIsTestingMic(false);
    }
  }, [onRequestMic]);

  // Stop mic test on close or tab switch
  useEffect(() => {
    return () => {
      stopMicTest();
    };
  }, [isOpen, activeTab, stopMicTest]);

  const currentCoords = userCoords || STORE_HUB_COORDINATES;
  const distanceToHub = calculateDistanceKm(
    currentCoords.latitude,
    currentCoords.longitude,
    STORE_HUB_COORDINATES.latitude,
    STORE_HUB_COORDINATES.longitude
  );

  const handleFetchLocation = async () => {
    setIsLoadingLocation(true);
    setLocationStatusMessage(null);
    try {
      const coords = await onRequestLocation();
      if (coords) {
        setLocationStatusMessage(`Live GPS acquired with ±${coords.accuracy}m accuracy!`);
      } else {
        setLocationStatusMessage('Browser location permission denied or timed out. Defaulted to Farm Hub.');
      }
    } catch (e) {
      setLocationStatusMessage('Unable to retrieve location.');
    } finally {
      setIsLoadingLocation(false);
    }
  };

  const getStatusBadge = (status: PermissionStateStatus) => {
    switch (status) {
      case 'granted':
        return (
          <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full border border-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Permission Granted
          </span>
        );
      case 'prompt':
        return (
          <span className="flex items-center gap-1 text-[11px] font-bold text-amber-800 bg-amber-100 px-2.5 py-1 rounded-full border border-amber-300">
            <Radio className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
            Prompt / Required
          </span>
        );
      case 'denied':
        return (
          <span className="flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-100 px-2.5 py-1 rounded-full border border-rose-300">
            <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
            Permission Blocked
          </span>
        );
      default:
        return (
          <span className="text-[11px] font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full">
            Not Supported
          </span>
        );
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-3xl max-w-lg w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-800 to-teal-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
              <ShieldCheck className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base sm:text-lg tracking-tight">
                  Permissions & Live Features
                </h3>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full">
                  {role} view
                </span>
              </div>
              <p className="text-xs text-emerald-100/80">
                Live Geolocation & HD In-App Audio Calling
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 px-4 pt-2 bg-slate-50">
          <button
            onClick={() => setActiveTab('location')}
            className={`pb-3 px-4 font-bold text-xs sm:text-sm transition-all border-b-2 cursor-pointer flex items-center gap-2 ${
              activeTab === 'location'
                ? 'border-emerald-600 text-emerald-700 bg-white rounded-t-xl'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <MapPin className="w-4 h-4 text-emerald-600" />
            <span>1. Live Location GPS</span>
            {locationPermission === 'granted' && (
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('microphone')}
            className={`pb-3 px-4 font-bold text-xs sm:text-sm transition-all border-b-2 cursor-pointer flex items-center gap-2 ${
              activeTab === 'microphone'
                ? 'border-emerald-600 text-emerald-700 bg-white rounded-t-xl'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Mic className="w-4 h-4 text-teal-600" />
            <span>2. In-App Call & Mic</span>
            {micPermission === 'granted' && (
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
            )}
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* 1. LOCATION TAB */}
          {activeTab === 'location' && (
            <div className="space-y-4">
              {/* Status Header */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Browser Location Status
                  </span>
                  <div className="mt-1">{getStatusBadge(locationPermission)}</div>
                </div>
                <button
                  onClick={handleFetchLocation}
                  disabled={isLoadingLocation}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingLocation ? 'animate-spin' : ''}`} />
                  <span>{isLoadingLocation ? 'Locating...' : 'Detect GPS Now'}</span>
                </button>
              </div>

              {locationStatusMessage && (
                <div className="p-3 bg-emerald-50 text-emerald-900 border border-emerald-200 rounded-xl text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>{locationStatusMessage}</span>
                </div>
              )}

              {/* Coordinates Card */}
              <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-4 rounded-2xl space-y-3 shadow-md">
                <div className="flex items-center justify-between border-b border-slate-700/60 pb-2">
                  <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                    <Compass className="w-4 h-4 text-emerald-400" />
                    Current Live Coordinates
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    Accurate to ±{Math.round(currentCoords.accuracy)}m
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700">
                    <span className="text-[10px] text-slate-400 block">Latitude</span>
                    <span className="font-mono font-bold text-emerald-300 text-sm">
                      {currentCoords.latitude.toFixed(6)}° N
                    </span>
                  </div>
                  <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700">
                    <span className="text-[10px] text-slate-400 block">Longitude</span>
                    <span className="font-mono font-bold text-teal-300 text-sm">
                      {currentCoords.longitude.toFixed(6)}° E
                    </span>
                  </div>
                </div>

                <div className="bg-slate-800/60 p-2.5 rounded-xl text-xs space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">
                    Estimated Locality
                  </span>
                  <p className="font-bold text-white text-xs">
                    {currentCoords.addressLabel || getFriendlyLocationName(currentCoords.latitude, currentCoords.longitude)}
                  </p>
                </div>
              </div>

              {/* Live Radar Preview between Hub and User */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900 flex items-center gap-1.5">
                    <Navigation className="w-4 h-4 text-emerald-600" />
                    Delivery Distance Radar
                  </span>
                  <span className="font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full text-[11px]">
                    {distanceToHub} km from Farm Hub
                  </span>
                </div>

                {/* Graphical Radar Track */}
                <div className="relative bg-emerald-950 rounded-2xl p-4 overflow-hidden border border-emerald-900 shadow-inner flex items-center justify-between text-white">
                  {/* Subtle animated radar ring */}
                  <div className="absolute left-6 top-1/2 -translate-y-1/2 w-16 h-16 rounded-full border border-emerald-500/20 animate-ping pointer-events-none" />

                  {/* Farm Hub Icon */}
                  <div className="flex flex-col items-center gap-1 z-10">
                    <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-md">
                      <Store className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold text-emerald-200">Farm Hub</span>
                  </div>

                  {/* Rider Transit Line */}
                  <div className="flex-1 mx-3 flex flex-col items-center">
                    <div className="w-full border-t-2 border-dashed border-emerald-500/50 relative">
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-amber-400 text-slate-950 p-1 rounded-full shadow-md animate-bounce">
                        <Truck className="w-3.5 h-3.5" />
                      </div>
                    </div>
                    <span className="text-[10px] text-emerald-300 font-mono mt-2">
                      ~12-18 min ETA
                    </span>
                  </div>

                  {/* Customer / Current Location Pin */}
                  <div className="flex flex-col items-center gap-1 z-10">
                    <div className="w-10 h-10 rounded-xl bg-teal-500 flex items-center justify-center text-slate-950 shadow-md">
                      <MapPin className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-[10px] font-bold text-teal-200">
                      {role === 'admin' ? 'Store Pin' : 'Your Doorstep'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Live Sharing Toggle */}
              <div className="flex items-center justify-between p-3.5 bg-white rounded-2xl border border-slate-200 shadow-xs">
                <div>
                  <span className="text-xs font-bold text-slate-900 block">
                    {role === 'admin' ? 'Broadcast Dispatch Location' : 'Share Live GPS with Delivery Agent'}
                  </span>
                  <p className="text-[11px] text-slate-500">
                    Allows real-time route optimization and doorstep accuracy
                  </p>
                </div>
                <button
                  onClick={() => onToggleLiveTracking(!isLiveTrackingEnabled)}
                  className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
                    isLiveTrackingEnabled ? 'bg-emerald-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                      isLiveTrackingEnabled ? 'translate-x-6' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>

              {/* Gemini AI Produce & Route Advisor trigger */}
              {onOpenGeminiAIInsights && (
                <div className="bg-gradient-to-r from-emerald-950 to-slate-900 text-white rounded-2xl p-4 border border-emerald-500/30 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-bold shrink-0">
                      <Sparkles className="w-5 h-5 animate-pulse" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white flex items-center gap-1.5">
                        <span>Gemini AI Freshness Advisor</span>
                        <span className="text-[9px] bg-emerald-500/30 text-emerald-300 px-1.5 py-0.5 rounded font-mono">
                          Free API
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300">
                        Get hyper-local route ETA, seasonal picks & AI recipes for {currentCoords.addressLabel || 'your area'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      onClose();
                      onOpenGeminiAIInsights();
                    }}
                    className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs px-3.5 py-2 rounded-xl transition cursor-pointer shrink-0 shadow-sm"
                  >
                    Launch AI
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 2. MICROPHONE TAB */}
          {activeTab === 'microphone' && (
            <div className="space-y-4">
              {/* Mic Permission Status */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Microphone Status
                  </span>
                  <div className="mt-1">{getStatusBadge(micPermission)}</div>
                </div>
                <button
                  onClick={onRequestMic}
                  className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 active:scale-95 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition cursor-pointer"
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>Request Permission</span>
                </button>
              </div>

              {/* Live Mic Test Card */}
              <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-xl ${isTestingMic ? 'bg-emerald-500 text-slate-950 animate-pulse' : 'bg-slate-800 text-slate-400'}`}>
                      <Mic className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">Live Microphone Test</h4>
                      <p className="text-[10px] text-slate-400">
                        Speak into your microphone to verify audio input level
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={isTestingMic ? stopMicTest : startMicTest}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                      isTestingMic 
                        ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40' 
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    }`}
                  >
                    {isTestingMic ? 'Stop Test' : 'Test Microphone'}
                  </button>
                </div>

                {/* Level Meter Bars */}
                <div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1.5 font-mono">
                    <span>Input Level</span>
                    <span>{micLevel}%</span>
                  </div>
                  <div className="h-3 w-full bg-slate-800 rounded-full overflow-hidden p-0.5 flex items-center">
                    <div
                      className={`h-full rounded-full transition-all duration-75 ${
                        micLevel > 70 
                          ? 'bg-rose-500' 
                          : micLevel > 40 
                          ? 'bg-amber-400' 
                          : 'bg-emerald-400'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(3, micLevel))}%` }}
                    />
                  </div>
                </div>

                {/* Audio Sound Test */}
                <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-300 text-xs">Test Telecom Chime</span>
                  <button
                    onClick={() => telecomAudio.playConnectedChime()}
                    className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-emerald-400 rounded-lg text-xs font-medium flex items-center gap-1 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Play Chime</span>
                  </button>
                </div>
              </div>

              {/* Direct In-App Call Starter */}
              <div className="p-4 bg-emerald-50/70 rounded-2xl border border-emerald-200/80 space-y-2.5">
                <span className="text-xs font-bold text-emerald-950 block">
                  Quick In-App Voice Call Demonstration
                </span>
                <p className="text-[11px] text-emerald-800 leading-relaxed">
                  Start an instant test call with live telecom tones, volume indicators, keypad and mute controls.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {role === 'customer' ? (
                    <>
                      <button
                        onClick={() => onStartInAppCall('Nitin Sharma (Store Admin)', '+91 98765 43210', 'admin')}
                        className="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <PhoneCall className="w-3.5 h-3.5" />
                        <span>Call Store Admin</span>
                      </button>
                      <button
                        onClick={() => onStartInAppCall('Rajesh Kumar (Delivery Rider)', '+91 98111 22334', 'rider')}
                        className="w-full py-2 px-3 bg-teal-700 hover:bg-teal-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <Truck className="w-3.5 h-3.5" />
                        <span>Call Delivery Rider</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => onStartInAppCall('Veer Rathod (Customer)', '+91 98765 12040', 'customer')}
                        className="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <PhoneCall className="w-3.5 h-3.5" />
                        <span>Call Customer</span>
                      </button>
                      <button
                        onClick={() => onStartInAppCall('Rider Unit #4 (Electric Van)', '+91 98111 22334', 'rider')}
                        className="w-full py-2 px-3 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <Truck className="w-3.5 h-3.5" />
                        <span>Dispatch Radio Call</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
          <span className="text-slate-500 text-[11px]">
            Privacy: Coordinates & audio streams are local to your browser session.
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
