
import React from 'react';
import { AppNotification } from '../types';

interface AlertsProps {
  notifications: AppNotification[];
  onClearAll: () => void;
  onNavigate: (page: any) => void;
}

const Alerts: React.FC<AlertsProps> = ({ notifications, onClearAll }) => {
  return (
    <div className="h-full bg-background-dark p-6 pt-14 overflow-y-auto hide-scrollbar pb-32">
      <header className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-white">Alerts</h1>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">Real-time status updates</p>
        </div>
        {notifications.length > 0 && (
          <button 
            onClick={onClearAll}
            className="text-primary font-black uppercase tracking-widest text-sm active:scale-90 transition-transform"
          >
            Clear All
          </button>
        )}
      </header>

      {notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 animate-in fade-in duration-500">
          <div className="w-20 h-20 bg-slate-800/50 rounded-full flex items-center justify-center text-slate-600">
            <span className="material-icons-round text-4xl">notifications_none</span>
          </div>
          <div>
            <p className="text-lg font-bold text-slate-400">All caught up!</p>
            <p className="text-xs text-slate-600 uppercase tracking-widest font-black mt-1">No recent alerts found</p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {notifications.map(notif => (
            <div 
              key={notif.id} 
              className={`bg-slate-800/20 border rounded-3xl p-5 flex gap-4 transition-all hover:bg-slate-800/30 animate-in slide-in-from-bottom-2 duration-300
                ${notif.type === 'success' ? 'border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.05)]' : 
                  notif.type === 'warning' ? 'border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.05)]' : 
                  'border-primary/20 shadow-[0_0_15px_rgba(19,127,236,0.05)]'}`}
            >
              <div className={`w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center
                ${notif.type === 'success' ? 'bg-emerald-500/10 text-emerald-500' : 
                  notif.type === 'warning' ? 'bg-amber-500/10 text-amber-500' : 
                  'bg-primary/10 text-primary'}`}>
                <span className="material-icons-round">{notif.icon}</span>
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-bold text-white">{notif.title}</h3>
                  <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tighter">
                    {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed font-medium">
                  {notif.message}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Activity Insight */}
      <section className="mt-12">
        <h3 className="text-xs font-black uppercase tracking-[0.3em] text-slate-600 mb-6 px-1">Weekly Insight</h3>
        <div className="bg-primary/5 border border-primary/10 rounded-3xl p-6 relative overflow-hidden">
           <div className="absolute top-0 right-0 p-4 opacity-10">
              <span className="material-icons-round text-6xl">insights</span>
           </div>
           <p className="text-white font-bold mb-1">Efficiency Expert</p>
           <p className="text-xs text-slate-500 leading-relaxed">
             You've saved an average of 12 minutes per booking this week by using SmartPark live availability.
           </p>
           <button className="mt-4 text-[10px] font-black uppercase tracking-widest text-primary hover:underline">View Detailed Stats</button>
        </div>
      </section>
    </div>
  );
};

export default Alerts;
