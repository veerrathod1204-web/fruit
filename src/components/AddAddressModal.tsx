import React, { useState } from 'react';
import { X, MapPin, Check, Radio } from 'lucide-react';
import { Address } from '../types';

interface AddAddressModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (address: Omit<Address, 'id'>) => void;
  onRequestLocation?: () => Promise<any>;
}

export const AddAddressModal: React.FC<AddAddressModalProps> = ({
  isOpen,
  onClose,
  onSave,
  onRequestLocation
}) => {
  if (!isOpen) return null;

  const [type, setType] = useState<'home' | 'work' | 'other'>('home');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [flat, setFlat] = useState('');
  const [area, setArea] = useState('');
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState('Gurugram');
  const [pincode, setPincode] = useState('122001');
  const [isDefault, setIsDefault] = useState(true);
  const [isLocating, setIsLocating] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !flat || !area || !pincode) {
      alert('Please fill all required address fields.');
      return;
    }

    onSave({
      type,
      name,
      phone,
      flat,
      area,
      landmark,
      city,
      pincode,
      isDefault
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <MapPin className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">Add Delivery Address</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
          {/* Quick GPS Location Autofill */}
          {onRequestLocation && (
            <button
              type="button"
              onClick={async () => {
                setIsLocating(true);
                try {
                  const coords = await onRequestLocation();
                  if (coords) {
                    setArea(coords.addressLabel || 'Sector 29, Near Central Hub');
                    setCity('Gurugram');
                    setPincode('122001');
                    if (!landmark) setLandmark('Near Live GPS Point');
                  }
                } catch (e) {
                } finally {
                  setIsLocating(false);
                }
              }}
              className="w-full py-2 px-3 bg-emerald-50 hover:bg-emerald-100/90 text-emerald-900 border border-emerald-200 rounded-xl font-bold flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Radio className={`w-3.5 h-3.5 text-emerald-600 ${isLocating ? 'animate-spin' : 'animate-pulse'}`} />
              <span>{isLocating ? 'Detecting GPS Coordinates...' : 'Auto-fill with Live GPS Location'}</span>
            </button>
          )}

          {/* Address Type */}
          <div>
            <label className="font-bold text-slate-700 block mb-1.5 uppercase tracking-wider text-[10px]">
              Address Type
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['home', 'work', 'other'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`py-2 rounded-xl border text-center font-bold capitalize transition cursor-pointer ${
                    type === t
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Full Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Veer Rathod"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Mobile Number *</label>
              <input
                type="tel"
                required
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">House / Flat / Tower / Floor *</label>
            <input
              type="text"
              required
              placeholder="e.g. Flat 402, Tower B, Green Valley"
              value={flat}
              onChange={(e) => setFlat(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Area / Street / Sector *</label>
            <input
              type="text"
              required
              placeholder="e.g. Sector 14, Near MG Road"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-1">
              <label className="font-bold text-slate-700 block mb-1">City *</label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30"
              />
            </div>
            <div className="col-span-1">
              <label className="font-bold text-slate-700 block mb-1">Pincode *</label>
              <input
                type="text"
                required
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30"
              />
            </div>
            <div className="col-span-1">
              <label className="font-bold text-slate-700 block mb-1">Landmark</label>
              <input
                type="text"
                placeholder="Optional"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="rounded text-emerald-600 focus:ring-emerald-500"
            />
            <span className="text-slate-700 font-medium">Set as default delivery address</span>
          </label>

          <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-md shadow-emerald-600/20 cursor-pointer"
            >
              Save Address
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
