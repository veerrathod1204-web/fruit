import React, { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { 
  Navigation, 
  MapPin, 
  Truck, 
  Crosshair, 
  Compass, 
  Zap, 
  PhoneCall, 
  Maximize2, 
  Minimize2, 
  RefreshCw,
  Radio,
  CheckCircle2,
  Clock,
  ExternalLink
} from 'lucide-react';
import { Order } from '../types';
import { 
  LocationCoordinates, 
  STORE_HUB_COORDINATES, 
  calculateDistanceKm 
} from '../services/callAndLocationService';

interface LiveOrderTrackingMapProps {
  order: Order;
  userCoords?: LocationCoordinates | null;
  onStartInAppCall?: (name: string, phone: string, role: 'admin' | 'rider') => void;
  onRequestLocation?: () => Promise<any>;
}

export const LiveOrderTrackingMap: React.FC<LiveOrderTrackingMapProps> = ({
  order,
  userCoords,
  onStartInAppCall,
  onRequestLocation
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const riderMarkerRef = useRef<L.Marker | null>(null);
  const remainingPolylineRef = useRef<L.Polyline | null>(null);
  const completedPolylineRef = useRef<L.Polyline | null>(null);

  const [isExpanded, setIsExpanded] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>('Just now');
  const [riderProgress, setRiderProgress] = useState<number>(0.68); // 0 to 1 progress from hub to destination

  // 1. Determine Hub Coordinates (Nitin Fresh Hub Sector 29, Gurugram)
  const hubCoords: [number, number] = [
    STORE_HUB_COORDINATES.latitude,
    STORE_HUB_COORDINATES.longitude
  ];

  // 2. Determine Customer Destination Coordinates
  // If userCoords exists, use live GPS; otherwise fallback to realistic coords for the address
  const destCoords: [number, number] = userCoords && userCoords.latitude && userCoords.longitude
    ? [userCoords.latitude, userCoords.longitude]
    : [28.4728, 77.0490]; // Sector 14, Gurugram fallback

  // 3. Compute Rider Coordinates based on order status and progress
  const getRiderCoords = useCallback((progress: number): [number, number] => {
    if (order.status === 'delivered') {
      return destCoords;
    }
    if (order.status === 'placed' || order.status === 'confirmed' || order.status === 'packing') {
      return hubCoords;
    }
    // For 'out_for_delivery', interpolate between hub and destination with curve offset
    const lat = hubCoords[0] + (destCoords[0] - hubCoords[0]) * progress;
    const lng = hubCoords[1] + (destCoords[1] - hubCoords[1]) * progress;
    return [lat, lng];
  }, [order.status, hubCoords, destCoords]);

  const currentRiderCoords = getRiderCoords(riderProgress);

  // Calculate live distance & ETA to customer destination
  const remainingDistanceKm = calculateDistanceKm(
    currentRiderCoords[0],
    currentRiderCoords[1],
    destCoords[0],
    destCoords[1]
  );

  // Speed approx: 25 km/h on EV bike in urban traffic
  const estimatedMinsRemaining = Math.max(2, Math.round((remainingDistanceKm / 22) * 60));

  // Rider info
  const riderName = order.deliveryPartner?.name || 'Ramesh Kumar (EV Partner)';
  const riderPhone = order.deliveryPartner?.phone || '+91 98111 22334';
  const riderVehicle = order.deliveryPartner?.vehicleNumber || 'HR-26-EV-9012';

  // Real-time animation pulse simulation when order is out_for_delivery
  useEffect(() => {
    if (order.status !== 'out_for_delivery') return;

    const interval = setInterval(() => {
      setRiderProgress((prev) => {
        // Slowly advance rider towards customer destination, loop realistically if it reaches 0.95
        const next = prev + 0.015;
        return next > 0.96 ? 0.65 : next;
      });
      setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }, 4500);

    return () => clearInterval(interval);
  }, [order.status]);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Avoid duplicate initialization
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapContainerRef.current, {
      zoomControl: false,
      attributionControl: true,
      scrollWheelZoom: false,
      doubleClickZoom: true,
      touchZoom: true
    });

    // High quality OpenStreetMap Tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>'
    }).addTo(map);

    // Zoom control at top right
    L.control.zoom({ position: 'topright' }).addTo(map);

    // Custom DivIcons
    const hubIcon = L.divIcon({
      className: 'custom-hub-marker',
      html: `
        <div class="relative flex flex-col items-center group cursor-pointer">
          <div class="w-8 h-8 rounded-full bg-emerald-800 text-white flex items-center justify-center shadow-lg border-2 border-white ring-2 ring-emerald-500/70">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-emerald-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
          </div>
          <span class="mt-1 bg-slate-900 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded shadow-md whitespace-nowrap border border-slate-700">Depot: Sec 29</span>
        </div>`,
      iconSize: [32, 44],
      iconAnchor: [16, 20],
      popupAnchor: [0, -22]
    });

    const destIcon = L.divIcon({
      className: 'custom-dest-marker',
      html: `
        <div class="relative flex flex-col items-center group cursor-pointer">
          <span class="absolute -top-1 w-9 h-9 rounded-full bg-teal-400 opacity-40 animate-ping"></span>
          <div class="w-8 h-8 rounded-full bg-teal-600 text-white flex items-center justify-center shadow-lg border-2 border-white ring-2 ring-teal-400">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
          </div>
          <span class="mt-1 bg-teal-900 text-teal-100 text-[9px] font-extrabold px-1.5 py-0.5 rounded shadow-md whitespace-nowrap border border-teal-700">Delivery Address</span>
        </div>`,
      iconSize: [32, 44],
      iconAnchor: [16, 20],
      popupAnchor: [0, -22]
    });

    const riderIcon = L.divIcon({
      className: 'custom-rider-marker',
      html: `
        <div class="relative flex flex-col items-center group cursor-pointer">
          <span class="absolute -top-1 w-11 h-11 rounded-full bg-amber-400 opacity-50 animate-ping"></span>
          <div class="w-9 h-9 rounded-full bg-gradient-to-tr from-amber-500 to-amber-300 text-slate-950 flex items-center justify-center shadow-xl border-2 border-white ring-3 ring-amber-400">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-slate-950" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
          </div>
          <span class="mt-1 bg-amber-500 text-slate-950 text-[9px] font-black px-1.5 py-0.5 rounded shadow-md whitespace-nowrap border border-amber-600">Rider: ${riderName.split(' ')[0]}</span>
        </div>`,
      iconSize: [36, 48],
      iconAnchor: [18, 22],
      popupAnchor: [0, -24]
    });

    // Add Hub Marker & Popup
    const hubMarker = L.marker(hubCoords, { icon: hubIcon }).addTo(map);
    hubMarker.bindPopup(`
      <div class="p-1 font-sans">
        <strong class="text-xs text-emerald-800 block">Nitin Fresh Cold Hub</strong>
        <p class="text-[11px] text-slate-600 m-0">Sector 29 Distribution Depot • Gurugram</p>
        <span class="text-[10px] text-emerald-700 font-semibold">Origin Dispatch Station</span>
      </div>
    `);

    // Add Destination Marker & Popup
    const destMarker = L.marker(destCoords, { icon: destIcon }).addTo(map);
    destMarker.bindPopup(`
      <div class="p-1 font-sans">
        <strong class="text-xs text-teal-800 block">${order.deliveryAddress.name || 'Customer Address'}</strong>
        <p class="text-[11px] text-slate-600 m-0">${order.deliveryAddress.flat}, ${order.deliveryAddress.area}</p>
        <p class="text-[10px] text-slate-400 m-0">${order.deliveryAddress.city} - ${order.deliveryAddress.pincode}</p>
        <span class="text-[10px] text-teal-700 font-bold">Delivery Doorstep</span>
      </div>
    `);

    // Add Rider Marker & Popup
    const riderMarker = L.marker(currentRiderCoords, { icon: riderIcon, zIndexOffset: 1000 }).addTo(map);
    riderMarker.bindPopup(`
      <div class="p-1 font-sans">
        <strong class="text-xs text-slate-900 block flex items-center gap-1">
          <span>🛵</span> ${riderName}
        </strong>
        <p class="text-[11px] text-emerald-700 font-semibold m-0">${riderVehicle} • Electric Cargo</p>
        <p class="text-[10px] text-slate-600 m-0 mt-0.5">Phone: ${riderPhone}</p>
        <div class="mt-1 pt-1 border-t border-slate-200 text-[10px] font-bold text-amber-600">
          ${order.status === 'out_for_delivery' ? 'En Route with Harvest' : order.status.replace(/_/g, ' ')}
        </div>
      </div>
    `);
    riderMarkerRef.current = riderMarker;

    // Draw Polylines
    // 1. Completed route segment (Hub -> Rider)
    const completedPolyline = L.polyline([hubCoords, currentRiderCoords], {
      color: '#059669',
      weight: 5,
      opacity: 0.85,
      lineCap: 'round',
      lineJoin: 'round'
    }).addTo(map);
    completedPolylineRef.current = completedPolyline;

    // 2. Remaining route segment (Rider -> Destination)
    const remainingPolyline = L.polyline([currentRiderCoords, destCoords], {
      color: '#f59e0b',
      weight: 4,
      opacity: 0.85,
      dashArray: '6, 8',
      lineCap: 'round',
      lineJoin: 'round'
    }).addTo(map);
    remainingPolylineRef.current = remainingPolyline;

    // Fit map bounds to show Hub, Rider, and Destination with clean padding
    const bounds = L.latLngBounds([hubCoords, currentRiderCoords, destCoords]);
    map.fitBounds(bounds, {
      padding: [40, 40],
      maxZoom: 15
    });

    mapInstanceRef.current = map;

    // Invalidate size after animation/render frames to ensure full tile rendering in modal
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 250);

    return () => {
      clearTimeout(timer);
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [hubCoords, destCoords, order.deliveryAddress]);

  // Update Rider position and polylines dynamically when riderProgress changes
  useEffect(() => {
    if (!mapInstanceRef.current || !riderMarkerRef.current) return;

    const coords = getRiderCoords(riderProgress);
    riderMarkerRef.current.setLatLng(coords);

    if (completedPolylineRef.current) {
      completedPolylineRef.current.setLatLngs([hubCoords, coords]);
    }
    if (remainingPolylineRef.current) {
      remainingPolylineRef.current.setLatLngs([coords, destCoords]);
    }
  }, [riderProgress, getRiderCoords, hubCoords, destCoords]);

  // Force map resize when toggling expanded mode
  useEffect(() => {
    if (mapInstanceRef.current) {
      setTimeout(() => {
        mapInstanceRef.current?.invalidateSize();
      }, 200);
    }
  }, [isExpanded]);

  // Center on Rider action
  const handleCenterOnRider = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo(currentRiderCoords, 15, { duration: 1 });
      riderMarkerRef.current?.openPopup();
    }
  };

  // Fit all markers in view action
  const handleFitBounds = () => {
    if (mapInstanceRef.current) {
      const bounds = L.latLngBounds([hubCoords, currentRiderCoords, destCoords]);
      mapInstanceRef.current.fitBounds(bounds, { padding: [40, 40] });
    }
  };

  return (
    <div className="bg-slate-900 text-white rounded-2xl border border-slate-800 shadow-md overflow-hidden relative">
      {/* Map Header Status Bar */}
      <div className="p-3 bg-slate-950/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 z-10">
        <div className="flex items-center gap-2">
          <div className="relative flex items-center justify-center">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping absolute" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 relative" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-black text-white flex items-center gap-1">
                <Navigation className="w-3.5 h-3.5 text-emerald-400" />
                Live Rider GPS Map
              </span>
              <span className="text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800 px-2 py-0.2 rounded-full uppercase">
                OpenStreetMap
              </span>
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Tracking: <strong className="text-emerald-300">{riderName}</strong> • {lastUpdated}
            </p>
          </div>
        </div>

        {/* Quick action buttons */}
        <div className="flex items-center gap-1.5">
          {order.deliveryPartner && onStartInAppCall && (
            <button
              type="button"
              onClick={() => onStartInAppCall(riderName, riderPhone, 'rider')}
              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] rounded-lg flex items-center gap-1 transition shadow-xs cursor-pointer"
              title="Call delivery partner via in-app HD audio"
            >
              <PhoneCall className="w-3 h-3 text-amber-300" />
              <span className="hidden sm:inline">Call Rider</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCenterOnRider}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 rounded-lg text-xs font-bold border border-slate-700 transition cursor-pointer"
            title="Focus on delivery rider"
          >
            <Crosshair className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleFitBounds}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg text-xs font-bold border border-slate-700 transition cursor-pointer"
            title="Fit full route view"
          >
            <Compass className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg text-xs font-bold border border-slate-700 transition cursor-pointer"
            title={isExpanded ? 'Collapse map' : 'Expand map view'}
          >
            {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Leaflet Map DOM Container */}
      <div className="relative">
        <div
          ref={mapContainerRef}
          className={`w-full transition-all duration-300 ${
            isExpanded ? 'h-96 sm:h-[420px]' : 'h-64 sm:h-72'
          } z-0 bg-slate-950`}
        />

        {/* Live Distance & ETA floating pill over map */}
        <div className="absolute top-3 left-3 z-[400] bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700 shadow-xl flex items-center gap-2.5 text-xs">
          <div className="w-7 h-7 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center font-bold">
            <Truck className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-white">
                {order.status === 'delivered'
                  ? 'Delivered at Doorstep'
                  : `${remainingDistanceKm} km away`}
              </span>
              {order.status === 'out_for_delivery' && (
                <span className="text-[10px] font-black text-amber-400 bg-amber-950 px-1.5 py-0.2 rounded border border-amber-800">
                  ~{estimatedMinsRemaining} mins
                </span>
              )}
            </div>
            <span className="text-[10px] text-slate-300 block truncate max-w-[170px] sm:max-w-[220px]">
              Destination: {order.deliveryAddress.area}, {order.deliveryAddress.city}
            </span>
          </div>
        </div>

        {/* Legend Overlay at bottom left of map */}
        <div className="absolute bottom-3 left-3 z-[400] bg-slate-900/85 backdrop-blur-md px-2.5 py-1.5 rounded-xl border border-slate-800 shadow-lg text-[10px] space-y-1">
          <div className="flex items-center gap-1.5 text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 border border-white" />
            <span>Nitin Fresh Central Hub</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 border border-slate-900 animate-pulse" />
            <span>Delivery EV Cargo Bike</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-500 border border-white" />
            <span>Your Delivery Address</span>
          </div>
        </div>
      </div>

      {/* Map Footer Bar with Route Details */}
      <div className="p-3 bg-slate-950/95 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-slate-300">
          <MapPin className="w-3.5 h-3.5 text-teal-400 flex-shrink-0" />
          <span className="truncate max-w-[240px] sm:max-w-md">
            Saved Address: <strong className="text-white">{order.deliveryAddress.flat}, {order.deliveryAddress.area}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          {onRequestLocation && (
            <button
              type="button"
              onClick={onRequestLocation}
              className="text-[10px] text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 cursor-pointer bg-emerald-950/60 hover:bg-emerald-900/60 px-2 py-1 rounded-lg border border-emerald-800 transition"
              title="Use current device GPS as pin"
            >
              <Radio className="w-3 h-3 animate-pulse text-emerald-400" />
              <span>Calibrate My Location</span>
            </button>
          )}

          <a
            href={`https://www.openstreetmap.org/?mlat=${destCoords[0]}&mlon=${destCoords[1]}#map=15/${destCoords[0]}/${destCoords[1]}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] text-slate-400 hover:text-white flex items-center gap-0.5 underline"
            title="Open destination in OpenStreetMap"
          >
            <span>OSM</span>
            <ExternalLink className="w-2.5 h-2.5" />
          </a>
        </div>
      </div>
    </div>
  );
};
