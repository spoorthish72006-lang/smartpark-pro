
import React from 'react';
import { Booking } from '../types';

interface HistoryProps {
  history: Booking[];
  onBack: () => void;
}

const History: React.FC<HistoryProps> = ({ history, onBack }) => {
  return (
    <div className="h-full bg-background-dark p-6 pt-14 overflow-y-auto hide-scrollbar pb-32">
      <header className="flex items-center gap-4 mb-10">
        <button onClick={onBack} className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-primary transition-transform active:scale-90">
          <span className="material-icons-round">arrow_back_ios_new</span>
        </button>
        <h1 className="text-3xl font-black tracking-tight text-white">History</h1>
      </header>

      {history.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-24 h-24 bg-slate-800/30 rounded-full flex items-center justify-center text-slate-700 mb-6">
            <span className="material-icons-round text-5xl">receipt_long</span>
          </div>
          <h2 className="text-xl font-bold text-slate-400">No past bookings</h2>
          <p className="text-xs text-slate-600 uppercase tracking-widest font-black mt-2">Your journey starts here</p>
        </div>
      ) : (
        <div className="space-y-6">
          {history.map(item => (
            <div key={item.id} className="bg-slate-800/20 border border-slate-800 rounded-[2rem] overflow-hidden">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white">{item.spotName}</h3>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">{item.spotDetails}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-black text-primary">₹{item.cost.toFixed(0)}</p>
                    <p className="text-[10px] text-slate-600 font-black uppercase tracking-widest mt-0.5">Paid via Card</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 py-4 border-y border-slate-800/50">
                  <div>
                    <p className="text-[9px] text-slate-600 font-black uppercase tracking-[0.2em] mb-1">Duration</p>
                    <p className="text-sm font-bold text-slate-300">{item.duration}</p>
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-600 font-black uppercase tracking-[0.2em] mb-1">Vehicle</p>
                    <p className="text-sm font-bold text-slate-300">{item.vehiclePlate}</p>
                  </div>
                </div>

                <div className="mt-4 flex justify-between items-center">
                   <div className="flex items-center gap-2">
                     <span className="material-icons-round text-xs text-emerald-500">check_circle</span>
                     <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500">Completed</span>
                   </div>
                   <span className="text-[10px] font-bold text-slate-600">
                     {new Date(item.startTime).toLocaleDateString()}
                   </span>
                </div>
              </div>
              <button className="w-full py-4 bg-primary/5 text-primary text-[10px] font-black uppercase tracking-widest hover:bg-primary/10 transition-colors">
                Download Receipt
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;
