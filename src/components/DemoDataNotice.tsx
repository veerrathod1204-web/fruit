import React, { useState } from 'react';
import { Info, X, Database, CheckCircle2 } from 'lucide-react';
import { SUPABASE_SETUP_GUIDE } from '../services/supabaseConfig';

export const DemoDataNotice: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <>
      <div className="bg-emerald-50 border-b border-emerald-200/80 px-3 py-2 text-xs text-emerald-900 flex items-center justify-between">
        <div className="flex items-center gap-2 max-w-[90%]">
          <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse flex-shrink-0" />
          <span className="font-bold text-emerald-950">Active:</span>
          <span className="truncate text-emerald-800">
            4 Role Views • 📍 Live GPS Location & 🎙️ In-App Voice Calling for User & Admin
          </span>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={() => setIsOpen(true)}
            className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-900 underline cursor-pointer"
          >
            Supabase Info
          </button>
          <button
            onClick={() => setDismissed(true)}
            className="text-emerald-600 hover:text-emerald-950 p-0.5 rounded cursor-pointer"
            title="Dismiss notice"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Supabase Architecture Ready</h3>
                  <p className="text-xs text-slate-500">Service Layer & DB Migration Blueprint</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs text-slate-600 leading-relaxed">
              <div className="bg-emerald-50/70 p-3 rounded-xl border border-emerald-100 flex items-start gap-2.5 text-emerald-900">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <p>
                  <strong>No UI changes needed:</strong> The frontend is fully decoupled via <code className="bg-emerald-100/70 px-1 py-0.5 rounded font-mono">ProductService</code> and <code className="bg-emerald-100/70 px-1 py-0.5 rounded font-mono">OrderService</code>. In the next step, replacing local storage calls with the Supabase client seamlessly syncs live cloud orders.
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-slate-900 text-xs uppercase tracking-wider mb-1.5">
                  Next Step Supabase Integration:
                </h4>
                <pre className="bg-slate-900 text-emerald-300 p-3 rounded-xl font-mono text-[11px] overflow-x-auto leading-normal whitespace-pre-wrap">
                  {SUPABASE_SETUP_GUIDE}
                </pre>
              </div>

              <div className="border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                Current mode: In-browser stateful simulated database. You can add/edit products in Admin and place test orders as a customer!
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setIsOpen(false)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold cursor-pointer"
              >
                Understood, Continue Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
