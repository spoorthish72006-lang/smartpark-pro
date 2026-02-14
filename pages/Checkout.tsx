
import React, { useState } from 'react';
import { ParkingSpot } from '../types';

interface CheckoutProps {
  spot: ParkingSpot;
  onBack: () => void;
  onConfirm: () => void;
}

const Checkout: React.FC<CheckoutProps> = ({ spot, onBack, onConfirm }) => {
  const [selectedMethod, setSelectedMethod] = useState('apple');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleConfirm = () => {
    setIsProcessing(true);
    // Simulate payment processing delay for realism
    setTimeout(() => {
      onConfirm();
    }, 1500);
  };

  return (
    <div className="h-full bg-background-dark flex flex-col p-6 pt-14 relative overflow-y-auto hide-scrollbar">
      <header className="flex items-center justify-between mb-10 shrink-0">
        <button onClick={onBack} className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-primary transition-transform active:scale-90">
          <span className="material-icons-round">arrow_back_ios_new</span>
        </button>
        <h1 className="text-2xl font-bold">Checkout</h1>
        <div className="w-10"></div>
      </header>

      {/* Summary Card */}
      <section className="bg-slate-800/40 border border-slate-800 p-5 rounded-3xl mb-8 shrink-0 shadow-lg">
        <div className="flex items-center gap-4 mb-6">
          <img src={spot.image} className="w-16 h-16 rounded-2xl object-cover shrink-0" alt={spot.name} />
          <div className="flex-1">
            <h2 className="text-lg font-bold leading-tight">{spot.name}</h2>
            <p className="text-sm text-slate-500">Level 2 • Spot #42B</p>
          </div>
          <span className="bg-primary/10 text-primary text-[10px] font-black px-2 py-1 rounded uppercase tracking-widest border border-primary/20">Premium</span>
        </div>
        <div className="grid grid-cols-2 gap-4 py-4 border-y border-slate-700/50">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-1">Entry Time</p>
            <p className="font-bold text-white">Today, 14:30</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-1">Duration</p>
            <p className="font-bold text-white">2h 30m</p>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-2 text-primary">
          <span className="material-icons-round text-sm">location_on</span>
          <span className="text-xs font-bold">{spot.distance} away from your location</span>
        </div>
      </section>

      {/* Payment Options */}
      <div className="mb-32">
        <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-500 mb-4 px-1">Digital Wallets</h3>
        <div className="space-y-3 mb-8">
          <PaymentOption 
            active={selectedMethod === 'apple'} 
            onClick={() => setSelectedMethod('apple')}
            label="Apple Pay" 
            icon="apple" 
          />
          <PaymentOption 
            active={selectedMethod === 'google'} 
            onClick={() => setSelectedMethod('google')}
            label="Google Pay" 
            icon="google" 
          />
          <PaymentOption 
            active={selectedMethod === 'paypal'} 
            onClick={() => setSelectedMethod('paypal')}
            label="PayPal" 
            icon="account_balance_wallet" 
          />
          <PaymentOption 
            active={selectedMethod === 'samsung'} 
            onClick={() => setSelectedMethod('samsung')}
            label="Samsung Pay" 
            icon="smartphone" 
          />
        </div>

        <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-500 mb-4 px-1">Credit / Debit Cards</h3>
        <div className="space-y-3">
          <PaymentOption 
            active={selectedMethod === 'card'} 
            onClick={() => setSelectedMethod('card')}
            label="•••• 4829" 
            icon="credit_card" 
            isCard
          />
          <button className="w-full py-5 flex items-center justify-center gap-3 text-primary font-bold border-2 border-dashed border-primary/20 rounded-2xl hover:bg-primary/5 transition-all active:scale-95 group">
            <span className="material-icons-round group-hover:rotate-90 transition-transform">add</span>
            Add New Payment Method
          </button>
        </div>
      </div>

      {/* Footer Info & CTA */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md p-6 bg-background-dark/95 ios-blur border-t border-slate-800 z-50 pb-10 shadow-2xl">
        <div className="space-y-3 mb-6">
          <div className="flex justify-between text-sm text-slate-400">
            <span>Parking Fee (2.5h)</span>
            <span className="text-white font-bold">₹{(spot.pricePerHour * 2.5).toFixed(0)}</span>
          </div>
          <div className="flex justify-between text-sm text-slate-400">
            <span>Service & AI Assistant Fee</span>
            <span className="text-white font-bold">₹80</span>
          </div>
          <div className="flex justify-between text-sm text-slate-400">
            <span>Tax (GST)</span>
            <span className="text-white font-bold">₹45</span>
          </div>
          <div className="pt-4 border-t border-slate-800/50 flex justify-between items-center">
            <span className="text-xl font-bold text-slate-300">Total</span>
            <span className="text-3xl font-black text-primary">₹{(spot.pricePerHour * 2.5 + 125).toFixed(0)}</span>
          </div>
        </div>
        <button 
          onClick={handleConfirm}
          disabled={isProcessing}
          className={`w-full text-white font-black py-5 rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-95 shadow-xl 
            ${isProcessing ? 'bg-slate-700 cursor-wait' : 'bg-primary hover:bg-primary/90 shadow-primary/30'}`}
        >
          {isProcessing ? (
            <>
              <span className="material-icons-round animate-spin">refresh</span>
              Processing Payment...
            </>
          ) : (
            <>
              <span className="material-icons-round">lock</span>
              Confirm & Pay
            </>
          )}
        </button>
      </div>
    </div>
  );
};

const PaymentOption: React.FC<{ 
  active?: boolean; 
  label: string; 
  icon: string; 
  onClick: () => void;
  isCard?: boolean;
}> = ({ active, label, icon, onClick, isCard }) => (
  <div 
    onClick={onClick}
    className={`flex items-center justify-between p-4.5 rounded-2xl border-2 transition-all cursor-pointer 
    ${active ? 'bg-primary/5 border-primary shadow-lg shadow-primary/10' : 'bg-slate-800/40 border-slate-800 hover:border-slate-700'}`}
  >
    <div className="flex items-center gap-4">
      <div className={`w-12 h-8 rounded-lg flex items-center justify-center border ${active ? 'bg-primary/20 border-primary/30 text-primary' : 'bg-slate-700 border-slate-600 text-slate-400'}`}>
        <span className="material-icons-round text-xl">{icon}</span>
      </div>
      <div className="flex flex-col">
        <span className={`font-bold transition-colors ${active ? 'text-white' : 'text-slate-400'}`}>{label}</span>
        {isCard && <span className="text-[10px] text-slate-600 font-bold uppercase tracking-wider">Visa • Corporate</span>}
      </div>
    </div>
    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300
      ${active ? 'border-primary' : 'border-slate-700'}`}>
      {active && <div className="w-3 h-3 bg-primary rounded-full animate-in zoom-in-50 duration-300"></div>}
    </div>
  </div>
);

export default Checkout;
