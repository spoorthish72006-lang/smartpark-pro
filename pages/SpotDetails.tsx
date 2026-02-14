
import React from 'react';
import { ParkingSpot } from '../types';

interface SpotDetailsProps {
  spot: ParkingSpot;
  onBack: () => void;
  onBook: () => void;
}

const SpotDetails: React.FC<SpotDetailsProps> = ({ spot, onBack, onBook }) => {
  return (
    <div className="h-full bg-background-dark flex flex-col overflow-y-auto hide-scrollbar">
      {/* Hero Image */}
      <div className="relative w-full h-[320px] shrink-0">
        <img src={spot.image} className="w-full h-full object-cover" alt={spot.name} />
        <div className="absolute inset-0 bg-gradient-to-t from-background-dark via-transparent to-transparent"></div>
        <div className="absolute top-12 left-6 right-6 flex justify-between">
          <button onClick={onBack} className="w-11 h-11 rounded-full bg-black/40 ios-blur flex items-center justify-center text-white border border-white/10">
            <span className="material-icons-round">arrow_back_ios_new</span>
          </button>
          <div className="flex gap-2">
            <button className="w-11 h-11 rounded-full bg-black/40 ios-blur flex items-center justify-center text-white border border-white/10">
              <span className="material-icons-round">share</span>
            </button>
            <button className="w-11 h-11 rounded-full bg-black/40 ios-blur flex items-center justify-center text-red-500 border border-white/10">
              <span className="material-icons-round">favorite</span>
            </button>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 -mt-8 relative z-10 bg-background-dark rounded-t-3xl px-6 pt-8 pb-32">
        <div className="flex justify-between items-start mb-6">
          <div className="flex-1">
            <h1 className="text-3xl font-bold tracking-tight mb-2">{spot.name}</h1>
            <div className="flex items-center text-slate-400 text-sm">
              <span className="material-icons-round text-primary text-sm mr-1">location_on</span>
              <span>{spot.address}</span>
            </div>
          </div>
          <div className="bg-primary/10 border border-primary/20 rounded-2xl px-4 py-2 text-right">
            <span className="block text-xs font-bold text-primary uppercase tracking-widest mb-1">Available</span>
            <span className="text-xl font-black text-primary">{spot.availableSpots} spots</span>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="flex items-center gap-8 py-6 border-y border-slate-800 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-yellow-500/10 flex items-center justify-center text-yellow-500">
              <span className="material-icons-round">star</span>
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium">Rating</p>
              <p className="font-bold">{spot.rating} ({spot.reviewCount})</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500">
              <span className="material-icons-round">near_me</span>
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium">Distance</p>
              <p className="font-bold">{spot.distance}</p>
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="mb-8">
          <h3 className="text-xl font-bold mb-4">Features</h3>
          <div className="grid grid-cols-2 gap-4">
            {spot.features.map(feature => (
              <div key={feature} className="flex items-center p-4 rounded-2xl bg-slate-800/40 border border-slate-800">
                <span className="material-icons-round text-primary mr-3">verified</span>
                <span className="text-sm font-semibold">{feature}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Info Box */}
        <div className="p-5 rounded-2xl bg-primary/5 border border-primary/10 flex gap-4">
          <span className="material-icons-round text-primary">info</span>
          <div>
            <p className="text-sm font-bold text-white">Entrance Instructions</p>
            <p className="text-xs text-slate-500 leading-relaxed mt-1">
              Scan your digital pass at the gate. The system will recognize your reservation automatically via license plate recognition.
            </p>
          </div>
        </div>
      </div>

      {/* Sticky Bottom CTA */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-background-dark/95 ios-blur border-t border-slate-800 p-6 pb-10 flex items-center justify-between gap-6 z-40">
        <div>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black">₹{spot.pricePerHour.toFixed(0)}</span>
            <span className="text-slate-500 text-sm font-bold">/ hr</span>
          </div>
          <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mt-1">Daily Cap: ₹800</p>
        </div>
        <button 
          onClick={onBook}
          className="flex-1 bg-primary hover:bg-primary/90 text-white font-black py-4.5 rounded-2xl shadow-xl shadow-primary/20 transition-transform active:scale-95 flex items-center justify-center gap-2"
        >
          <span>Book Now</span>
          <span className="material-icons-round text-xl">arrow_forward</span>
        </button>
      </div>
    </div>
  );
};

export default SpotDetails;
