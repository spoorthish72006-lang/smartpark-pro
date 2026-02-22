import React, { useState, useEffect, useMemo } from 'react';
import { ParkingSpot, Booking } from '../types';
import { getParkingAdvice, getCurrentAreaName } from '../geminiService';

declare const L: any;

interface MapExplorerProps {
  spots: ParkingSpot[];
  activeBooking: Booking | null;
  userLocation: { lat: number; lng: number } | null;
  lastUpdatedId: string | null;
  onSelectSpot: (spot: ParkingSpot) => void;
  onNavigate: (page: any) => void;
}

const MapExplorer: React.FC<MapExplorerProps> = ({ spots, activeBooking, userLocation, lastUpdatedId, onSelectSpot }) => {
  const [activeSpotId, setActiveSpotId] = useState<string>('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiRecommendation, setAiRecommendation] = useState<string | null>(null);
  const [currentArea, setCurrentArea] = useState<string>('Detecting location...');
  const [isLocating, setIsLocating] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [showGuide, setShowGuide] = useState(false);
  const [showCard, setShowCard] = useState(true);

  const [mapInstance, setMapInstance] = useState<any>(null);
  const [routeLayer, setRouteLayer] = useState<any>(null);
  const [isNavigating, setIsNavigating] = useState(false);

  const filteredSpots = useMemo(() => {
    if (selectedFilters.length === 0) return spots;
    return spots.filter(spot => {
      return selectedFilters.every(filter => {
        const f = filter.toLowerCase();
        return spot.features.some(feat => feat.toLowerCase().includes(f));
      });
    });
  }, [spots, selectedFilters]);

  useEffect(() => {
    handleLocateUser();
  }, []);

  // INITIALIZE LEAFLET MAP
  useEffect(() => {
    if (userLocation && !mapInstance && typeof L !== 'undefined') {
      const map = L.map('leaflet-map', { zoomControl: false }).setView([userLocation.lat, userLocation.lng], 16);
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap &copy; CARTO'
      }).addTo(map);
      setMapInstance(map);
    }
  }, [userLocation, mapInstance]);

  // UPDATE MAP VIEW WHEN LOCATION CHANGES
  useEffect(() => {
    if (mapInstance && userLocation && typeof L !== 'undefined' && !isNavigating) {
      mapInstance.setView([userLocation.lat, userLocation.lng]);
    }
  }, [userLocation, mapInstance, isNavigating]);

  // SYNC ROUTE LAYER WITH MAP
  useEffect(() => {
    if (mapInstance) {
      if (routeLayer) {
        routeLayer.addTo(mapInstance);
        mapInstance.fitBounds(routeLayer.getBounds(), { padding: [50, 50] });
      }
      return () => {
        if (routeLayer) routeLayer.remove();
      };
    }
  }, [mapInstance, routeLayer]);

  useEffect(() => {
    if (filteredSpots.length > 0) {
      if (!activeSpotId || !filteredSpots.some(s => s.id === activeSpotId)) {
        setActiveSpotId(filteredSpots[0].id);
      }
    } else {
      setActiveSpotId('');
      setShowCard(false);
    }
  }, [filteredSpots, activeSpotId]);

  const handleLocateUser = () => {
    setIsLocating(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          setIsLocating(false);
          useGeminiReverseGeocode(latitude, longitude);
        },
        (error) => {
          console.error("Location error:", error);
          setIsLocating(false);
          setCurrentArea("Default Area (New Delhi)");
        },
        { enableHighAccuracy: true }
      );
    } else {
      setIsLocating(false);
      setCurrentArea("Location Unavailable");
    }
  };

  const useGeminiReverseGeocode = async (lat: number, lng: number) => {
    const areaName = await getCurrentAreaName(lat, lng);
    setCurrentArea(areaName);
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    if (!lat1 || !lat2) return 0;
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const getDisplayDistance = (spot: ParkingSpot) => {
    if (!userLocation || !spot.lat) return spot.distance;
    const dist = calculateDistance(userLocation.lat, userLocation.lng, spot.lat, spot.lng);
    return dist < 1 ? `${(dist * 1000).toFixed(0)}m` : `${dist.toFixed(1)}km`;
  };

  const handleSmartAdvice = async () => {
    setIsAiLoading(true);
    setShowGuide(true);
    const advice = await getParkingAdvice("Find best parking nearby and guide me on how to get there safely.", filteredSpots, userLocation ? { latitude: userLocation.lat, longitude: userLocation.lng } : undefined);
    setAiRecommendation(advice);
    setIsAiLoading(false);
  };

  const toggleFilter = (filter: string) => {
    setSelectedFilters(prev =>
      prev.includes(filter)
        ? prev.filter(f => f !== filter)
        : [...prev, filter]
    );
  };

  const activeSpot = filteredSpots.find(s => s.id === activeSpotId);

  const fetchRoute = async (start: { lat: number, lng: number }, end: { lat: number, lng: number }) => {
    try {
      const response = await fetch(`https://router.project-osrm.org/route/v1/driving/${start.lng},${start.lat};${end.lng},${end.lat}?overview=full&geometries=polyline`);
      const data = await response.json();
      if (data.routes && data.routes[0]) {
        return data.routes[0].geometry;
      }
    } catch (error) {
      console.error("OSRM Routing Error:", error);
    }
    return null;
  };

  const handleInternalNavigation = async (lat: number, lng: number) => {
    if (!userLocation || !lat || !lng || typeof L === 'undefined') return;

    setIsNavigating(true);
    setActiveSpotId('');
    const polylineStr = await fetchRoute(userLocation, { lat, lng });

    if (polylineStr && mapInstance) {
      // Simple polyline decoder or just use coordinate pairs if we had them.
      // OSRM returns polyline6 by default or standard polyline.
      // For simplicity in this demo environment, let's assume we can use a basic library-less decoder 
      // or just fetch with geometries=geojson which is easier.

      const geoResponse = await fetch(`https://router.project-osrm.org/route/v1/driving/${userLocation.lng},${userLocation.lat};${lng},${lat}?overview=full&geometries=geojson`);
      const geoData = await geoResponse.json();

      if (geoData.routes && geoData.routes[0]) {
        const coords = geoData.routes[0].geometry.coordinates.map((c: any) => [c[1], c[0]]);

        if (routeLayer) routeLayer.remove();

        const newLayer = L.polyline(coords, {
          color: '#137fec',
          weight: 6,
          opacity: 0.8,
          lineJoin: 'round',
          dashArray: isNavigating ? '1, 10' : undefined // We'll make it solid actually
        });

        setRouteLayer(newLayer);
      }
    }
    setShowGuide(false);
  };

  const exitNavigation = () => {
    setIsNavigating(false);
    if (routeLayer) routeLayer.remove();
    setRouteLayer(null);
    if (userLocation && mapInstance) {
      mapInstance.setView([userLocation.lat, userLocation.lng], 16);
    }
  };

  const handleExternalNavigation = (lat: number, lng: number) => {
    handleInternalNavigation(lat, lng);
    setShowGuide(false);
    setShowCard(false);
  };

  const centerOnAsset = () => {
    if (mapInstance && activeBooking?.assetLocation) {
      mapInstance.setView([activeBooking.assetLocation.lat, activeBooking.assetLocation.lng], 18);
    }
  };

  const [tick, setTick] = useState(0); // Used to force re-render on map move

  useEffect(() => {
    if (!mapInstance) return;
    const onMove = () => setTick(t => t + 1);
    mapInstance.on('move', onMove);
    mapInstance.on('zoom', onMove);
    return () => {
      mapInstance.off('move', onMove);
      mapInstance.off('zoom', onMove);
    };
  }, [mapInstance]);

  const getMarkerPos = (coords: { lat: number, lng: number }) => {
    if (!mapInstance || !coords.lat || typeof L === 'undefined') {
      return { top: '-100%', left: '-100%', opacity: 0 };
    }
    try {
      const point = mapInstance.latLngToContainerPoint([coords.lat, coords.lng]);
      return {
        top: `${point.y}px`,
        left: `${point.x}px`,
        opacity: 1
      };
    } catch (e) {
      return { top: '-100%', left: '-100%', opacity: 0 };
    }
  };

  return (
    <div className="h-full relative overflow-hidden bg-background-dark font-display">
      {/* Guidance Modal */}
      {showGuide && (
        <div className="absolute inset-0 z-[100] flex items-end bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="w-full bg-slate-900 border-t border-slate-700 rounded-t-[2.5rem] p-6 pb-12 animate-in slide-in-from-bottom-full duration-500">
            <div className="w-12 h-1.5 bg-slate-700 rounded-full mx-auto mb-6"></div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-primary/20 rounded-2xl flex items-center justify-center text-primary">
                <span className="material-icons-round text-2xl">auto_awesome</span>
              </div>
              <div>
                <h3 className="text-xl font-black text-white">Smart Guidance</h3>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">AI Concierge active</p>
              </div>
              <button onClick={() => setShowGuide(false)} className="ml-auto w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center text-slate-400">
                <span className="material-icons-round">close</span>
              </button>
            </div>
            <div className="bg-slate-800/40 rounded-3xl p-6 border border-slate-700/50 min-h-[120px]">
              {isAiLoading ? (
                <div className="space-y-3">
                  <div className="h-4 bg-slate-700 rounded-full w-3/4 animate-pulse"></div>
                  <div className="h-4 bg-slate-700 rounded-full w-full animate-pulse"></div>
                  <div className="h-4 bg-slate-700 rounded-full w-1/2 animate-pulse"></div>
                </div>
              ) : (
                <p className="text-sm text-slate-200 leading-relaxed font-medium">
                  {aiRecommendation}
                </p>
              )}
            </div>
            <button
              onClick={() => {
                const bestSpot = filteredSpots[0]; // Logic for "best" could be improved
                if (bestSpot) handleInternalNavigation(bestSpot.lat, bestSpot.lng);
              }}
              className="w-full bg-primary text-white py-4.5 rounded-2xl font-black text-sm shadow-xl shadow-primary/20 mt-8 uppercase tracking-widest active:scale-95 transition-transform"
            >
              Start Navigation
            </button>
          </div>
        </div>
      )}

      {/* Real Map Background */}
      <div className="absolute inset-0 z-0 bg-slate-900">
        {userLocation ? (
          <div className="w-full h-full relative">
            <div id="leaflet-map" className="w-full h-full opacity-60 grayscale brightness-75 invert-[0.85] hue-rotate-[180deg]"></div>
          </div>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 animate-pulse">
            <span className="material-icons-round text-6xl mb-4">map</span>
            <p className="text-xs font-black uppercase tracking-widest">Initializing real-time map...</p>
          </div>
        )}

        {/* Custom Overlay Layer (for UI Markers) */}
        <div className="absolute inset-0 z-20 pointer-events-none">
          {userLocation && (
            <div className="absolute transition-all duration-500" style={getMarkerPos(userLocation)}>
              <div className="relative -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                <div className="absolute -inset-10 bg-primary/30 rounded-full animate-ping"></div>
                <div className="w-10 h-10 bg-primary border-[6px] border-white rounded-full shadow-[0_0_25px_rgba(19,127,236,0.8)] flex items-center justify-center relative">
                  <div className="w-3 h-3 bg-white rounded-full"></div>
                </div>
                <div className="mt-4 bg-white ios-blur px-4 py-2 rounded-2xl shadow-2xl border-2 border-primary/20 pointer-events-auto">
                  <div className="flex flex-col items-center">
                    <span className="text-[10px] font-black text-primary uppercase tracking-widest leading-none mb-1">Your Location</span>
                    <span className="text-xs font-black text-slate-900 whitespace-nowrap">{currentArea}</span>
                  </div>
                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-white rotate-45 border-r border-b border-primary/10"></div>
                </div>
              </div>
            </div>
          )}

          {filteredSpots.map((spot) => {
            const isActive = activeSpotId === spot.id;
            const pos = getMarkerPos(spot);
            return (
              <button
                key={spot.id}
                onClick={() => {
                  setActiveSpotId(spot.id);
                  setShowCard(true);
                }}
                style={{ top: pos.top, left: pos.left }}
                className={`absolute pointer-events-auto transition-all duration-500 transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group ${isActive ? 'z-40 scale-125' : 'z-30 scale-100'}`}
              >
                <div className={`px-4 py-2 rounded-2xl font-black text-xs shadow-2xl flex items-center gap-2 border-2 transition-all duration-300 relative
                  ${isActive ? 'bg-primary text-white border-white ring-8 ring-primary/20' : 'bg-slate-900/90 text-slate-100 border-white/20 ios-blur'}`}>
                  {isActive && <div className="absolute -inset-1 bg-white/20 rounded-2xl animate-pulse pointer-events-none"></div>}
                  {spot.features.includes('EV Charging') && <span className="material-icons-round text-[12px] text-green-400">bolt</span>}
                  <span>₹{spot.pricePerHour}</span>
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                </div>
                <div className={`w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] -mt-0.5 ${isActive ? 'border-t-primary' : 'border-t-slate-900/90'}`}></div>
              </button>
            );
          })}

          {activeBooking?.assetLocation && (
            <div
              className="absolute pointer-events-auto transition-all duration-500 transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-50"
              style={getMarkerPos(activeBooking.assetLocation)}
            >
              <div className="bg-emerald-500 text-white px-3 py-1.5 rounded-full flex items-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.5)] border-2 border-white animate-bounce-slow">
                <span className="material-icons-round text-sm">directions_car</span>
                <span className="text-[9px] font-black uppercase tracking-widest whitespace-nowrap">Your Asset</span>
              </div>
              <div className="w-0.5 h-4 bg-emerald-500"></div>
            </div>
          )}
        </div>
      </div>

      {/* Controls Overlay */}
      <div className="absolute top-0 left-0 right-0 p-6 pt-16 space-y-4 z-50">
        {isNavigating && (
          <button
            onClick={exitNavigation}
            className="w-full bg-red-500 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-2xl animate-in slide-in-from-top-10 duration-500 flex items-center justify-center gap-3 border-2 border-white/20"
          >
            <span className="material-icons-round text-sm">close</span>
            Exit Navigation
          </button>
        )}
        <div className="flex gap-4">
          <div className="flex-1 bg-slate-900/80 ios-blur border border-white/10 rounded-[2rem] px-6 py-4 flex items-center gap-4 shadow-2xl">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary">
              <span className="material-icons-round">my_location</span>
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 leading-none">Current Area</span>
                <span className="flex items-center gap-1 bg-emerald-500/10 px-1.5 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="text-[8px] font-black text-emerald-500 uppercase tracking-tighter">Live</span>
                </span>
              </div>
              <div className="text-white text-sm font-bold truncate leading-tight">
                {currentArea}
              </div>
            </div>
          </div>
          {activeBooking?.assetLocation ? (
            <button
              onClick={centerOnAsset}
              className="w-16 h-16 rounded-[2rem] bg-emerald-500 text-white shadow-2xl shadow-emerald-500/40 active:scale-90 transition-transform flex items-center justify-center border-4 border-slate-900"
            >
              <span className="material-icons-round text-2xl">directions_car</span>
            </button>
          ) : (
            <button
              onClick={handleSmartAdvice}
              disabled={isAiLoading}
              className="w-16 h-16 rounded-[2rem] bg-primary text-white shadow-2xl shadow-primary/40 active:scale-90 transition-transform disabled:opacity-50 flex items-center justify-center border-4 border-slate-900"
            >
              <span className={`material-icons-round text-2xl ${isAiLoading ? 'animate-spin' : ''}`}>auto_awesome</span>
            </button>
          )}
        </div>

        <div className="flex gap-3 overflow-x-auto hide-scrollbar pb-2">
          {userLocation && (
            <div className="flex-shrink-0 flex items-center gap-2 bg-slate-800/80 ios-blur text-slate-300 px-6 py-3 rounded-2xl text-[9px] font-mono border border-white/5 shadow-xl uppercase tracking-tighter">
              <span className="text-primary font-black">LAT:</span> {userLocation.lat.toFixed(4)}
              <span className="text-primary font-black ml-1">LNG:</span> {userLocation.lng.toFixed(4)}
            </div>
          )}
          <button
            onClick={handleLocateUser}
            className="flex-shrink-0 flex items-center gap-2 bg-white text-slate-900 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest active:scale-95 transition-all shadow-xl"
          >
            <span className={`material-icons-round text-sm ${isLocating ? 'animate-spin' : ''}`}>sync</span>
            {isLocating ? 'Syncing...' : 'Sync GPS'}
          </button>
          {['Security', '24/7', 'EV Charging'].map(filter => {
            const isActive = selectedFilters.includes(filter);
            return (
              <button
                key={filter}
                onClick={() => toggleFilter(filter)}
                className={`flex-shrink-0 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border-2 ${isActive ? 'bg-primary text-white border-primary shadow-2xl shadow-primary/30' : 'bg-slate-900/80 text-slate-400 border-white/5 ios-blur'}`}
              >
                {filter}
              </button>
            );
          })}
        </div>
      </div>

      {/* Spot Detail Card Overlay */}
      <div className="absolute bottom-28 left-6 right-6 z-50">
        {filteredSpots.length === 0 ? (
          <div className="bg-slate-900/95 ios-blur border border-white/10 rounded-[2.5rem] p-10 shadow-2xl flex flex-col items-center text-center">
            <div className="w-20 h-20 bg-slate-800 rounded-3xl flex items-center justify-center text-slate-500 mb-6">
              <span className="material-icons-round text-4xl">location_off</span>
            </div>
            <h3 className="text-white font-black text-xl">No spots in view</h3>
            <p className="text-slate-500 text-xs mt-3 px-6 leading-relaxed font-bold uppercase tracking-widest">
              Try adjusting your filters or moving the map to discover parking
            </p>
            <button
              onClick={() => setSelectedFilters([])}
              className="mt-8 bg-primary/10 text-primary px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-primary/20 transition-all"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          showCard && activeSpot && (
            <div className="bg-slate-900/90 ios-blur border border-white/10 rounded-[2.5rem] p-6 shadow-2xl animate-in slide-in-from-bottom-8 duration-500">
              <div className="flex gap-5 mb-6">
                <img src={activeSpot.image} className="w-24 h-24 rounded-3xl object-cover shadow-2xl border-2 border-white/10" alt={activeSpot.name} />
                <div className="flex-1 flex flex-col justify-center min-w-0">
                  <h3 className="font-black text-white text-xl leading-tight truncate">{activeSpot.name}</h3>
                  <div className="flex items-center gap-1.5 mt-2">
                    <span className="material-icons-round text-[16px] text-primary">place</span>
                    <p className="text-[11px] text-slate-400 font-bold truncate">{activeSpot.address}</p>
                  </div>
                  <div className="flex items-center gap-3 mt-3">
                    <span className={`text-[10px] font-black px-3 py-1 rounded-full border-2 uppercase tracking-widest flex items-center gap-1.5 ${activeSpot.availableSpots > 0 ? 'bg-green-500/20 text-green-400 border-green-500/20' : 'bg-red-500/20 text-red-400 border-red-500/20'}`}>
                      {activeSpot.availableSpots > 0 && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>}
                      {activeSpot.availableSpots > 0 ? `${activeSpot.availableSpots} Free` : 'Full'}
                    </span>
                    <span className="text-[11px] text-slate-500 font-black uppercase tracking-[0.15em]">
                      {getDisplayDistance(activeSpot)}
                    </span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => handleExternalNavigation(activeSpot.lat, activeSpot.lng)}
                  className="bg-slate-800/80 text-white py-4 rounded-2xl font-black text-[10px] border-2 border-white/5 flex items-center justify-center gap-3 transition-all active:scale-95 uppercase tracking-widest shadow-xl"
                >
                  <span className="material-icons-round text-lg text-primary">navigation</span>
                  Guide Me
                </button>
                <button
                  onClick={() => onSelectSpot(activeSpot)}
                  className="bg-primary text-white py-4 rounded-2xl font-black text-[10px] shadow-2xl shadow-primary/40 flex items-center justify-center gap-3 transition-all active:scale-95 uppercase tracking-widest"
                >
                  <span className="material-icons-round text-lg">bolt</span>
                  Reserve
                </button>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default MapExplorer;
