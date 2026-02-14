
import React from 'react';
import { ParkingSpot } from '../types';

interface SavedProps {
  spots: ParkingSpot[];
  onNavigate: (page: any) => void;
  onSelectSpot: (spot: ParkingSpot) => void;
}

const Saved: React.FC<SavedProps> = ({ spots, onSelectSpot }) => {
  const handleExternalNavigation = (lat: number, lng: number) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    window.open(url, '_blank');
  };

  return (
    <div className="h-full bg-background-dark p-6 pt-14 overflow-y-auto hide-scrollbar pb-32">
      <header className="flex justify-between items-end mb-8">
        <h1 className="text-4xl font-black tracking-tight text-white">Saved</h1>
        <button className="text-primary font-black uppercase tracking-widest text-sm">Edit</button>
      </header>

      <div className="relative mb-8">
        <span className="material-icons-round absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">search</span>
        <input 
          type="text" 
          placeholder="Search saved spots..." 
          className="w-full bg-slate-800/40 border-slate-800 rounded-2xl py-4 pl-12 pr-4 focus:ring-primary focus:border-primary text-white"
        />
      </div>

      <div className="space-y-4">
        {spots.map(spot => (
          <div key={spot.id} className="bg-slate-800/20 border border-slate-800 rounded-3xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="flex p-5 gap-5">
              <div className="relative w-24 h-24 shrink-0">
                <img src={spot.image} className="w-full h-full object-cover rounded-2xl" alt={spot.name} />
                <div className={`absolute top-1.5 left-1.5 rounded-full h-3 w-3 border-2 border-slate-900 shadow-xl
                  ${spot.availableSpots > 0 ? 'bg-green-500' : 'bg-red-500'}`}></div>
              </div>
              <div className="flex-1 flex flex-col justify-between py-1">
                <div>
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-lg leading-tight text-white">{spot.name}</h3>
                    <span className="material-icons-round text-primary">bookmark</span>
                  </div>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">
                    {spot.distance} away • ₹{spot.pricePerHour.toFixed(0)}/hr
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-tighter border
                    ${spot.availableSpots > 0 ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-red-500/10 text-red-500 border-red-500/20'}`}>
                    {spot.availableSpots} SPOTS LEFT
                  </span>
                  <div className="flex items-center gap-1">
                    <div className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse"></div>
                    <span className="text-[9px] text-slate-600 font-bold uppercase tracking-widest italic">Live now</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex border-t border-slate-800/50">
              <button 
                onClick={() => handleExternalNavigation(spot.lat, spot.lng)}
                className="flex-1 py-4 flex items-center justify-center gap-2 text-slate-400 font-black uppercase tracking-widest text-[10px] border-r border-slate-800/50 transition-all active:bg-white/5 active:scale-95"
              >
                <span className="material-icons-round text-lg text-primary">near_me</span>
                Navigate
              </button>
              <button 
                onClick={() => onSelectSpot(spot)}
                className="flex-1 py-4 flex items-center justify-center gap-2 bg-primary text-white font-black uppercase tracking-widest text-[10px] transition-all active:bg-primary/90 active:scale-95"
              >
                <span className="material-icons-round text-lg">calendar_today</span>
                Book Now
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Saved;
