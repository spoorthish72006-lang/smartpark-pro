import React, { useState, useEffect, useRef } from 'react';
import { Booking, AppNotification } from '../types';

interface ActiveSessionProps {
  booking: Booking;
  userLocation: { lat: number; lng: number } | null;
  onBack: () => void;
  addNotification: (notif: Omit<AppNotification, 'id' | 'timestamp'>) => void;
  onPinLocation: () => void;
  onEndSession: () => void;
}

const ActiveSession: React.FC<ActiveSessionProps> = ({ booking, userLocation, onBack, addNotification, onPinLocation, onEndSession }) => {
  const [msRemaining, setMsRemaining] = useState<number>(booking.endTime - Date.now());
  const expiryAlertSent = useRef(false);

  useEffect(() => {
    const timer = setInterval(() => {
      const remaining = booking.endTime - Date.now();
      setMsRemaining(remaining > 0 ? remaining : 0);

      if (remaining > 0 && remaining < 5 * 60 * 1000 && !expiryAlertSent.current) {
        addNotification({
          title: 'Session Expiring Soon',
          message: 'Your parking session ends in less than 5 minutes.',
          type: 'warning',
          icon: 'timer_off'
        });
        expiryAlertSent.current = true;
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [booking.endTime, addNotification]);

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;

    if (h > 0) {
      return `${h}:${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
    }
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const totalDuration = booking.endTime - booking.startTime;
  const progress = Math.max(0, Math.min(1, msRemaining / totalDuration));
  const dashOffset = 628 * (1 - progress);

  const endTimeString = new Date(booking.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="h-full bg-background-dark flex flex-col p-6 pt-14 relative overflow-y-auto hide-scrollbar">
      <header className="flex justify-between items-start mb-8 shrink-0">
        <div>
          <h1 className="text-3xl font-black tracking-tight">Active Session</h1>
          <p className="text-primary font-bold flex items-center gap-1.5 mt-1 text-sm">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-[0_0_10px_rgba(19,127,236,0.6)]"></span>
            Live Tracking Enabled
          </p>
        </div>
        <button onClick={onBack} className="w-11 h-11 bg-primary/10 rounded-full text-primary flex items-center justify-center transition-transform active:scale-90">
          <span className="material-icons-round">help_outline</span>
        </button>
      </header>

      {/* Timer Section */}
      <div className="bg-primary/5 rounded-[2.5rem] p-10 border border-primary/20 flex flex-col items-center justify-center mb-8 relative overflow-hidden shrink-0">
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-primary/10 blur-3xl rounded-full"></div>
        <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-primary/5 blur-3xl rounded-full"></div>

        <div className="relative w-56 h-56 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90">
            <circle cx="112" cy="112" r="100" fill="transparent" stroke="#137fec15" strokeWidth="6" />
            <circle
              cx="112"
              cy="112"
              r="100"
              fill="transparent"
              stroke={msRemaining < 300000 ? "#f59e0b" : "#137fec"}
              strokeWidth="8"
              strokeDasharray="628"
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-linear"
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className={`text-5xl font-black font-mono tabular-nums ${msRemaining < 300000 ? 'text-amber-500 animate-pulse' : 'text-white'}`}>
              {formatTime(msRemaining)}
            </span>
            <span className="text-[10px] uppercase font-black tracking-[0.2em] text-slate-500 mt-2">Time Remaining</span>
          </div>
        </div>

        <div className="mt-8 text-center">
          <h2 className="text-2xl font-bold text-white leading-tight">{booking.spotName}</h2>
          <div className="flex items-center justify-center gap-2 mt-2">
            <span className="text-sm text-slate-500 font-medium">{booking.spotDetails}</span>
            <span className="w-1 h-1 bg-slate-700 rounded-full"></span>
            <span className="text-xs font-bold text-primary">Ends at {endTimeString}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-8 shrink-0">
        <div className="bg-slate-800/40 rounded-3xl p-5 border border-slate-800/50 flex flex-col">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-1">Entry Pass</span>
          <div className="flex-1 flex items-center justify-center py-2">
            <img src="https://picsum.photos/seed/qr/100/100" className="w-16 h-16 rounded-lg opacity-80" alt="QR Mini" />
          </div>
          <button className="text-[10px] font-black text-primary uppercase tracking-widest mt-2">View Full QR</button>
        </div>
        <div className="bg-slate-800/40 rounded-3xl p-5 border border-slate-800/50 flex flex-col">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-1">Current Cost</span>
          <div className="flex-1 flex flex-col items-center justify-center">
            <span className="text-3xl font-black text-white">₹{booking.cost.toFixed(0)}</span>
            <span className="text-[8px] text-slate-500 font-bold uppercase tracking-tighter">Incl. Service Fee</span>
          </div>
          <button className="text-[10px] font-black text-primary uppercase tracking-widest mt-2">Manage Payment</button>
        </div>
      </div>

      <div className="bg-slate-800/20 rounded-3xl p-6 border border-slate-800/30 mb-8 shrink-0">
        <div className="flex items-start gap-4 mb-4">
          <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
            <span className="material-icons-round">gps_fixed</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <h3 className="font-bold text-sm text-white">Geographical Whereabouts</h3>
              <span className="flex items-center gap-1 bg-emerald-500/10 px-1.5 py-0.5 rounded-full">
                <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[7px] font-black text-emerald-500 uppercase tracking-tighter">Live Feed</span>
              </span>
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed mt-0.5 uppercase font-black tracking-widest">High-Precision Location Data</p>
            {userLocation ? (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <div className="bg-slate-900/50 rounded-xl p-2 border border-white/5">
                  <span className="text-[8px] text-slate-500 font-bold uppercase block">Latitude</span>
                  <span className="text-xs font-mono text-white truncate">{userLocation.lat.toFixed(6)}</span>
                </div>
                <div className="bg-slate-900/50 rounded-xl p-2 border border-white/5">
                  <span className="text-[8px] text-slate-500 font-bold uppercase block">Longitude</span>
                  <span className="text-xs font-mono text-white truncate">{userLocation.lng.toFixed(6)}</span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 mt-2 italic">Acquiring precise GPS signal...</p>
            )}
          </div>
        </div>

        {booking.assetLocation ? (
          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white">
              <span className="material-icons-round text-sm">check</span>
            </div>
            <div>
              <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Asset Pinned</p>
              <p className="text-[11px] text-white font-medium">Location saved at {new Date(booking.assetLocation.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
            </div>
            <button onClick={onPinLocation} className="ml-auto w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-slate-400 hover:text-white transition-colors">
              <span className="material-icons-round text-sm">refresh</span>
            </button>
          </div>
        ) : (
          <button
            onClick={onPinLocation}
            className="w-full bg-slate-900/50 hover:bg-slate-900 border border-white/10 text-white rounded-2xl py-3 text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
          >
            <span className="material-icons-round text-sm text-primary">push_pin</span>
            Pin Parking Spot Location
          </button>
        )}
      </div>

      <div className="bg-slate-800/20 rounded-3xl p-6 border border-slate-800/30 mb-32 shrink-0">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 shrink-0">
            <span className="material-icons-round">info</span>
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-sm text-white">Smart Exit Enabled</h3>
            <p className="text-xs text-slate-500 leading-relaxed mt-1">
              Your license plate <span className="text-white font-mono">{booking.vehiclePlate}</span> is verified. The gate will open automatically on exit.
            </p>
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md p-6 bg-background-dark/95 ios-blur border-t border-slate-800 z-50 pb-10 flex gap-4">
        <button className="flex-1 bg-primary hover:bg-primary/90 text-white font-black py-4.5 rounded-2xl shadow-xl shadow-primary/20 transition-transform active:scale-95 flex items-center justify-center gap-3">
          <span className="material-icons-round">add_time</span>
          Extend Time
        </button>
        <button
          onClick={onEndSession}
          className="w-14 h-14 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center justify-center text-red-500 transition-colors hover:bg-red-500/20 active:scale-90"
        >
          <span className="material-icons-round text-2xl">exit_to_app</span>
        </button>
      </div>
    </div>
  );
};

export default ActiveSession;
