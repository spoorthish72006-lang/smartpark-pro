
import React, { useState } from 'react';
import { User } from '../types';

interface OnboardingProps {
  onNext: (user?: User) => void;
  addNotification?: (notif: { title: string; message: string; type: 'success' | 'error' | 'info'; icon: string }) => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onNext, addNotification }) => {
  const [mode, setMode] = useState<'landing' | 'login' | 'signup' | 'forgot'>('landing');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [gender, setGender] = useState('Male');
  const [age, setAge] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const getRegisteredUsers = () => {
    const data = localStorage.getItem('smartpark_users');
    return data ? JSON.parse(data) : [];
  };

  const handleSignUp = () => {
    if (!email || !password || !name || !age) {
      setError('Please fill in all fields');
      return;
    }

    const users = getRegisteredUsers();
    if (users.find((u: any) => u.email === email)) {
      setError('Email already registered');
      return;
    }

    const newUser: User = { 
      id: `u_${Date.now()}`,
      name, 
      email, 
      gender,
      age: parseInt(age),
      memberSince: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      tier: 'Silver',
      loyaltyPoints: 0,
      profileImage: `https://picsum.photos/seed/${name}/200`
    };

    const updatedUsers = [...users, { ...newUser, password }];
    localStorage.setItem('smartpark_users', JSON.stringify(updatedUsers));
    
    if (addNotification) {
      addNotification({
        title: 'Account Created',
        message: 'Please sign in to continue.',
        type: 'success',
        icon: 'person_check'
      });
    }

    setError('');
    setSuccessMsg('Account created successfully! Please sign in.');
    setMode('login');
    setPassword('');
  };

  const handleSignIn = () => {
    if (!email || !password) {
      setError('Please enter credentials');
      return;
    }

    const users = getRegisteredUsers();
    const foundUser = users.find((u: any) => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    const isMockUser = (email === 'alex@example.com' && password === 'password') || (email === 'test' && password === 'test');

    if (foundUser || isMockUser) {
      setError('');
      const userToLogin = foundUser || {
        id: 'user_1',
        name: 'smart-pro',
        email: email,
        gender: 'Male',
        age: 28,
        memberSince: 'May 2023',
        tier: 'Gold',
        loyaltyPoints: 2450,
        profileImage: 'https://picsum.photos/seed/smartpro/200'
      };
      
      localStorage.setItem('smartpark_session', JSON.stringify(userToLogin));
      onNext(userToLogin);
    } else {
      setError('Invalid email or password. Please try again.');
    }
  };

  const renderLanding = () => (
    <div className="flex-1 flex flex-col justify-between h-full py-16 px-6">
      <div className="flex flex-col items-center">
        <div className="relative w-full aspect-square max-w-[280px] mb-12">
          <div className="absolute inset-0 bg-primary/20 rounded-full blur-3xl animate-pulse"></div>
          <img 
            src="https://picsum.photos/seed/onboarding/600/600" 
            className="w-full h-full object-cover rounded-[3rem] mix-blend-lighten opacity-90 shadow-2xl border border-white/10"
            alt="Onboarding"
          />
          <div className="absolute -top-4 -right-4 bg-primary p-5 rounded-3xl shadow-2xl shadow-primary/40 rotate-12">
            <span className="material-icons-round text-white text-4xl">local_parking</span>
          </div>
        </div>

        <div className="text-center space-y-4">
          <h1 className="text-5xl font-black leading-tight tracking-tight">
            SmartPark <span className="text-primary">Pro</span>
          </h1>
          <p className="text-slate-400 text-lg leading-relaxed px-4">
            Real-time parking availability at your fingertips.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <button 
          onClick={() => setMode('signup')}
          className="w-full bg-primary hover:bg-primary/90 text-white font-black py-6 rounded-[2rem] text-xl transition-all active:scale-95 shadow-2xl shadow-primary/20"
        >
          Create Account
        </button>
        <button 
          onClick={() => setMode('login')}
          className="w-full bg-slate-800/50 text-white font-bold py-6 rounded-[2rem] text-xl hover:bg-slate-800 transition-all border border-slate-700/50"
        >
          Sign In
        </button>
      </div>
    </div>
  );

  const renderForm = (isLogin: boolean) => (
    <div className="flex-1 flex flex-col justify-center h-full p-8 overflow-y-auto hide-scrollbar">
      <header className="mb-12 text-center shrink-0">
        <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center text-primary mx-auto mb-8 border border-primary/20">
          <span className="material-icons-round text-4xl">{isLogin ? 'lock_open' : 'person_add'}</span>
        </div>
        <h2 className="text-4xl font-black text-white">{isLogin ? 'Welcome Back' : 'Get Started'}</h2>
        <p className="text-slate-500 text-sm mt-3 font-bold uppercase tracking-widest">
          {isLogin ? 'Sign in to access your garage' : 'Start parking smarter today'}
        </p>
      </header>

      {error && (
        <div className="mb-8 p-5 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center gap-4 animate-in fade-in zoom-in-95">
          <span className="material-icons-round text-red-500">error_outline</span>
          <p className="text-xs font-black text-red-500 uppercase tracking-widest">{error}</p>
        </div>
      )}

      <div className="space-y-6">
        {!isLogin && (
          <>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2">Full Name</label>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name" 
                className="w-full bg-slate-800/40 border-slate-700/50 rounded-2xl py-5 px-6 text-white focus:ring-primary focus:border-primary placeholder:text-slate-600 transition-all"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2">Gender</label>
                <select 
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full bg-slate-800/40 border-slate-700/50 rounded-2xl py-5 px-6 text-white focus:ring-primary focus:border-primary transition-all"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2">Age</label>
                <input 
                  type="number" 
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="25" 
                  className="w-full bg-slate-800/40 border-slate-700/50 rounded-2xl py-5 px-6 text-white focus:ring-primary focus:border-primary placeholder:text-slate-600 transition-all"
                />
              </div>
            </div>
          </>
        )}
        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2">Email Address</label>
          <input 
            type="email" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com" 
            className="w-full bg-slate-800/40 border-slate-700/50 rounded-2xl py-5 px-6 text-white focus:ring-primary focus:border-primary placeholder:text-slate-600 transition-all"
          />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2">Password</label>
          <div className="relative">
            <input 
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••" 
              className="w-full bg-slate-800/40 border-slate-700/50 rounded-2xl py-5 pl-6 pr-14 text-white focus:ring-primary focus:border-primary placeholder:text-slate-600 transition-all"
            />
            <button 
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-primary transition-colors"
            >
              <span className="material-icons-round">{showPassword ? 'visibility_off' : 'visibility'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mt-12 space-y-4 pb-12 shrink-0">
        <button 
          onClick={isLogin ? handleSignIn : handleSignUp}
          className="w-full bg-primary hover:bg-primary/90 text-white font-black py-6 rounded-[2rem] text-xl transition-transform active:scale-95 shadow-2xl shadow-primary/40"
        >
          {isLogin ? 'Sign In' : 'Create Account'}
        </button>
        <button 
          onClick={() => setMode('landing')}
          className="w-full text-slate-500 font-black py-4 hover:text-slate-400 transition-colors flex items-center justify-center gap-3 uppercase tracking-widest text-xs"
        >
          <span className="material-icons-round text-sm">arrow_back</span>
          Go Back
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-full flex flex-col bg-background-dark relative overflow-hidden">
      <div className="absolute -top-32 -left-32 w-80 h-80 bg-primary/10 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute -bottom-32 -right-32 w-80 h-80 bg-primary/5 blur-[120px] rounded-full pointer-events-none"></div>
      {mode === 'landing' ? renderLanding() : renderForm(mode === 'login')}
    </div>
  );
};

export default Onboarding;
