import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  X, 
  MapPin, 
  Clock, 
  Navigation, 
  ChefHat, 
  Leaf, 
  Send, 
  RefreshCw, 
  ShieldCheck, 
  CheckCircle2, 
  Compass,
  Flame,
  Info
} from 'lucide-react';
import { LocationCoordinates } from '../services/callAndLocationService';
import { GeminiService, GeminiLocationInsights } from '../services/geminiService';
import { Product } from '../types';

interface AILocationInsightsModalProps {
  isOpen: boolean;
  onClose: () => void;
  userCoords: LocationCoordinates | null;
  onRequestLocation: () => Promise<LocationCoordinates | null>;
  dailySpecials?: Product[];
}

export const AILocationInsightsModal: React.FC<AILocationInsightsModalProps> = ({
  isOpen,
  onClose,
  userCoords,
  onRequestLocation,
  dailySpecials = []
}) => {
  const [insights, setInsights] = useState<GeminiLocationInsights | null>(null);
  const [loading, setLoading] = useState(false);
  const [userQuery, setUserQuery] = useState('');
  const [chefResponse, setChefResponse] = useState<string | null>(null);
  const [askingChef, setAskingChef] = useState(false);

  const fetchInsights = async (coords: LocationCoordinates) => {
    setLoading(true);
    try {
      const specialsData = dailySpecials.slice(0, 3).map((p) => {
        const opt = p.unitOptions?.[0];
        const discountPercent = opt?.mrp && opt?.price ? Math.max(10, Math.round(((opt.mrp - opt.price) / opt.mrp) * 100)) : 20;
        return {
          name: p.name,
          discountPercent,
          price: opt?.price || 45
        };
      });
      const data = await GeminiService.getLocationInsights(coords, specialsData);
      setInsights(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && userCoords) {
      fetchInsights(userCoords);
    }
  }, [isOpen, userCoords?.latitude, userCoords?.longitude]);

  if (!isOpen) return null;

  const handleAskChef = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userQuery.trim() || askingChef) return;

    setAskingChef(true);
    try {
      const ans = await GeminiService.askChef(
        userQuery,
        undefined,
        userCoords?.addressLabel || 'Gurugram'
      );
      setChefResponse(ans);
    } catch (e) {
      setChefResponse('Store vegetables in cool, ventilated cotton bags to keep them crisp.');
    } finally {
      setAskingChef(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-3xl max-w-xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-900 via-teal-900 to-emerald-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-400/20 backdrop-blur-md flex items-center justify-center border border-amber-300/40 text-amber-300">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base sm:text-lg tracking-tight">
                  Gemini AI Location & Freshness
                </h3>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-500/40 text-emerald-200 px-2 py-0.5 rounded-full border border-emerald-400/30">
                  Free Gemini API
                </span>
              </div>
              <p className="text-xs text-emerald-100/80">
                Hyper-local ETA, seasonal picks & AI farm chef advice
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

        {/* Content body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {/* User Location Bar */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Target Live Delivery Zone
                </div>
                <div className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                  {userCoords?.addressLabel || 'Sector 29 Hub, Gurugram'}
                </div>
              </div>
            </div>
            <button
              onClick={() => userCoords && fetchInsights(userCoords)}
              disabled={loading}
              className="p-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 transition cursor-pointer text-xs font-bold flex items-center gap-1 shrink-0"
              title="Refresh AI Insights"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-emerald-600' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>

          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
              <div className="relative">
                <div className="w-12 h-12 rounded-full border-4 border-emerald-200 border-t-emerald-600 animate-spin" />
                <Sparkles className="w-5 h-5 text-amber-500 absolute inset-0 m-auto" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-800">
                  Consulting Gemini 3.8 Flash AI...
                </p>
                <p className="text-xs text-slate-500">
                  Analyzing route from Sector 29 Hub & today's fresh harvest
                </p>
              </div>
            </div>
          ) : insights ? (
            <div className="space-y-4">
              {/* ETA & Route Banner */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200/80 rounded-2xl p-3.5">
                  <div className="flex items-center gap-1.5 text-emerald-800 text-xs font-bold mb-1">
                    <Clock className="w-4 h-4 text-emerald-600" />
                    <span>Estimated Fast Delivery</span>
                  </div>
                  <div className="text-2xl font-black text-slate-900">
                    {insights.etaMinutes || 45} <span className="text-sm font-bold text-slate-500">mins</span>
                  </div>
                  <div className="text-[11px] text-emerald-700 font-medium mt-0.5">
                    Fastest dispatch from Sector 29 Hub
                  </div>
                </div>

                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200/80 rounded-2xl p-3.5">
                  <div className="flex items-center gap-1.5 text-blue-800 text-xs font-bold mb-1">
                    <Navigation className="w-4 h-4 text-blue-600" />
                    <span>Road Distance</span>
                  </div>
                  <div className="text-2xl font-black text-slate-900">
                    {insights.distanceKm || 4.6} <span className="text-sm font-bold text-slate-500">km</span>
                  </div>
                  <div className="text-[11px] text-blue-700 font-medium mt-0.5">
                    Doorstep thermal pouch tracking
                  </div>
                </div>
              </div>

              {/* Delivery Advice */}
              <div className="bg-emerald-950 text-white rounded-2xl p-4 space-y-1.5">
                <div className="flex items-center gap-1.5 text-amber-300 text-xs font-bold">
                  <Compass className="w-4 h-4" />
                  <span>AI Route & Doorstep Intelligence</span>
                </div>
                <p className="text-xs text-emerald-100 leading-relaxed">
                  {insights.deliveryAdvice}
                </p>
              </div>

              {/* Hyperlocal Seasonal Produce Picks */}
              {insights.seasonalPicks && insights.seasonalPicks.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <Leaf className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Best Farm Produce For Your Zone Today</span>
                    </h4>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {insights.seasonalPicks.map((pick, i) => (
                      <div key={i} className="bg-white border border-slate-200 rounded-xl p-3 shadow-xs hover:border-emerald-300 transition">
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span className="font-bold text-xs text-slate-900">{pick.name}</span>
                          <span className="text-[9px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded">
                            {pick.tag}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 leading-tight">
                          {pick.benefit}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* AI Chef Recipe based on Daily Specials */}
              {insights.aiChefRecipe && (
                <div className="bg-amber-50/70 border border-amber-200/90 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-amber-200/80 text-amber-900 flex items-center justify-center">
                        <ChefHat className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-[10px] font-bold text-amber-800 uppercase tracking-wider">
                          AI Chef's Special (Using Today's Specials)
                        </div>
                        <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                          {insights.aiChefRecipe.title}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
                      <span className="bg-amber-100 px-2 py-0.5 rounded-md border border-amber-300/50">
                        ⏱️ {insights.aiChefRecipe.prepTime}
                      </span>
                      <span className="bg-amber-100 px-2 py-0.5 rounded-md border border-amber-300/50">
                        🔥 {insights.aiChefRecipe.calories}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed italic">
                    "{insights.aiChefRecipe.summary}"
                  </p>

                  <div className="space-y-1.5 pt-1">
                    <div className="text-[11px] font-bold text-slate-900 uppercase tracking-wider">
                      Quick Steps:
                    </div>
                    {insights.aiChefRecipe.instructions?.map((step, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                        <span className="w-4 h-4 rounded-full bg-amber-200 text-amber-900 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Climate-Smart Storage Tip */}
              {insights.storageTip && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-start gap-2.5 text-xs text-slate-700">
                  <Info className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-900">Climate-Smart Freshness Tip: </span>
                    {insights.storageTip}
                  </div>
                </div>
              )}

              {/* Interactive Ask AI Chef Section */}
              <div className="border-t border-slate-200 pt-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  <h4 className="text-xs font-bold text-slate-900">
                    Ask Gemini AI Chef (Cooking & Nutrition)
                  </h4>
                </div>

                <form onSubmit={handleAskChef} className="flex gap-2">
                  <input
                    type="text"
                    value={userQuery}
                    onChange={(e) => setUserQuery(e.target.value)}
                    placeholder="e.g., Quick lunch idea with farm spinach & tomatoes?"
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-emerald-600 focus:bg-white"
                  />
                  <button
                    type="submit"
                    disabled={askingChef || !userQuery.trim()}
                    className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 transition cursor-pointer"
                  >
                    {askingChef ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Send className="w-3.5 h-3.5" />
                    )}
                    <span>Ask AI</span>
                  </button>
                </form>

                {chefResponse && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-slate-800 space-y-1 animate-in fade-in">
                    <div className="font-bold text-emerald-900 flex items-center gap-1">
                      <ChefHat className="w-3.5 h-3.5" />
                      <span>Gemini AI Chef Answer:</span>
                    </div>
                    <p className="leading-relaxed">{chefResponse}</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-8 space-y-3">
              <MapPin className="w-10 h-10 text-slate-400 mx-auto" />
              <p className="text-xs text-slate-500">
                Grant GPS permission to generate live delivery route insights and AI freshness recommendations.
              </p>
              <button
                onClick={onRequestLocation}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition cursor-pointer"
              >
                Allow GPS Location
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <span>Engineered with Google Gemini 3.8 Flash</span>
          <button
            onClick={onClose}
            className="font-bold text-emerald-700 hover:text-emerald-800 transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
