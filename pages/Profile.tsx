
import React, { useState } from 'react';
import { User, Vehicle } from '../types';

interface ProfileProps {
  user: User;
  vehicles: Vehicle[];
  onNavigate: (page: any) => void;
  onLogout: () => void;
  onBackup: () => void;
  pushEnabled: boolean;
  setPushEnabled: (val: boolean) => void;
  onUpdateUser: (updatedUser: User) => void;
  onAddVehicle: (vehicle: Omit<Vehicle, 'id' | 'isActive'>) => void;
}

const Profile: React.FC<ProfileProps> = ({ user, vehicles, onLogout, onNavigate, onBackup, pushEnabled, setPushEnabled, onUpdateUser, onAddVehicle }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [editName, setEditName] = useState(user.name);
  const [editEmail, setEditEmail] = useState(user.email);
  const [editGender, setEditGender] = useState(user.gender || 'Not Specified');
  const [editAge, setEditAge] = useState(user.age || 18);

  const [newVehicleModel, setNewVehicleModel] = useState('');
  const [newVehiclePlate, setNewVehiclePlate] = useState('');
  const [newVehicleColor, setNewVehicleColor] = useState('');

  const handleSave = () => {
    onUpdateUser({
      ...user,
      name: editName,
      email: editEmail,
      gender: editGender,
      age: editAge
    });
    setIsEditing(false);
  };

  const handleAddVehicleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVehicleModel || !newVehiclePlate || !newVehicleColor) return;

    onAddVehicle({
      model: newVehicleModel,
      plate: newVehiclePlate,
      color: newVehicleColor
    });

    setNewVehicleModel('');
    setNewVehiclePlate('');
    setNewVehicleColor('');
    setShowAddVehicle(false);
  };

  return (
    <div className="h-full bg-background-dark p-6 pt-14 overflow-y-auto hide-scrollbar pb-32">
      <header className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-5">
          <button
            onClick={() => onNavigate('map')}
            className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-primary transition-transform active:scale-90"
          >
            <span className="material-icons-round">arrow_back</span>
          </button>
          <div className="relative">
            <img src={user.profileImage} className="w-14 h-14 rounded-full border-2 border-primary object-cover shadow-lg" alt={user.name} />
          </div>
          <div className="flex-1">
            {isEditing ? (
              <div className="space-y-1">
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="bg-slate-800 border-slate-700 rounded-lg py-1 px-3 text-white text-sm focus:ring-primary w-full"
                />
              </div>
            ) : (
              <>
                <h1 className="text-xl font-black tracking-tight">{user.name}</h1>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Premium Member</p>
              </>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <button
            onClick={() => {
              if (isEditing) handleSave();
              else setIsEditing(true);
            }}
            className={`${isEditing ? 'bg-emerald-500 text-white shadow-emerald-500/20 shadow-lg' : 'bg-primary/10 text-primary'} p-2.5 rounded-xl transition-all active:scale-90`}
          >
            <span className="material-icons-round text-xl">{isEditing ? 'check' : 'edit'}</span>
          </button>
        </div>
      </header>

      {/* Basic Info Details */}
      {!isEditing && (
        <div className="flex gap-4 mb-8">
          <div className="flex-1 bg-slate-800/40 border border-slate-800/50 p-4 rounded-3xl text-center">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Gender</p>
            <p className="text-sm font-bold text-white">{user.gender || '---'}</p>
          </div>
          <div className="flex-1 bg-slate-800/40 border border-slate-800/50 p-4 rounded-3xl text-center">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Age</p>
            <p className="text-sm font-bold text-white">{user.age || '--'} yrs</p>
          </div>
        </div>
      )}

      {/* Edit Mode Extension */}
      {isEditing && (
        <div className="space-y-4 mb-8 bg-slate-800/20 p-6 rounded-3xl border border-slate-800/40">
          <h3 className="text-xs font-black uppercase tracking-widest text-primary mb-4">Personal Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Gender</label>
              <select
                value={editGender}
                onChange={(e) => setEditGender(e.target.value)}
                className="w-full bg-slate-900 border-slate-800 rounded-xl py-2.5 text-xs font-bold text-white focus:ring-primary"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
                <option value="Not Specified">Prefer not to say</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Age</label>
              <input
                type="number"
                value={editAge}
                onChange={(e) => setEditAge(parseInt(e.target.value) || 0)}
                className="w-full bg-slate-900 border-slate-800 rounded-xl py-2 text-xs font-bold text-white focus:ring-primary"
              />
            </div>
          </div>
        </div>
      )}

      {/* Rewards Card */}
      <section className="mb-10">
        <div className="bg-primary rounded-[2rem] p-6 text-white shadow-2xl shadow-primary/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 blur-3xl -mr-10 -mt-10"></div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80">Loyalty Points</p>
          <h2 className="text-4xl font-black mt-1">{user.loyaltyPoints.toLocaleString()} <span className="text-sm font-bold opacity-60">pts</span></h2>
          <div className="mt-4 w-full bg-white/20 rounded-full h-1.5">
            <div className="bg-white h-1.5 rounded-full" style={{ width: '75%' }}></div>
          </div>
        </div>
      </section>

      {/* Vehicles */}
      <section className="mb-10">
        <div className="flex justify-between items-center mb-5 px-1">
          <h3 className="text-lg font-bold">My Vehicles</h3>
          <button
            onClick={() => setShowAddVehicle(!showAddVehicle)}
            className="text-primary text-[10px] font-black uppercase tracking-wider"
          >
            {showAddVehicle ? 'Cancel' : 'Add New'}
          </button>
        </div>

        {showAddVehicle && (
          <form
            onSubmit={handleAddVehicleSubmit}
            className="mb-6 bg-slate-800/30 border border-slate-800/60 p-5 rounded-3xl space-y-4 animate-in slide-in-from-top-4 duration-300"
          >
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Vehicle Model (e.g. Tesla Model 3)"
                value={newVehicleModel}
                onChange={(e) => setNewVehicleModel(e.target.value)}
                className="w-full bg-slate-900/50 border-slate-800 rounded-2xl py-3 px-4 text-sm text-white focus:ring-primary outline-none"
                required
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Plate Number"
                  value={newVehiclePlate}
                  onChange={(e) => setNewVehiclePlate(e.target.value)}
                  className="bg-slate-900/50 border-slate-800 rounded-2xl py-3 px-4 text-sm text-white focus:ring-primary outline-none"
                  required
                />
                <input
                  type="text"
                  placeholder="Color"
                  value={newVehicleColor}
                  onChange={(e) => setNewVehicleColor(e.target.value)}
                  className="bg-slate-900/50 border-slate-800 rounded-2xl py-3 px-4 text-sm text-white focus:ring-primary outline-none"
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full bg-primary text-white py-3 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-lg shadow-primary/20 active:scale-[0.98] transition-all"
            >
              Register Vehicle
            </button>
          </form>
        )}

        <div className="flex gap-4 overflow-x-auto hide-scrollbar pb-2">
          {vehicles.map(v => (
            <div key={v.id} className="flex-shrink-0 w-64 p-5 rounded-3xl border-2 bg-slate-800/20 border-slate-800">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 rounded-xl bg-primary/20 text-primary">
                  <span className="material-icons-round">directions_car</span>
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">{v.model}</h4>
                  <p className="text-[9px] font-bold text-slate-500 uppercase">{v.color}</p>
                </div>
              </div>
              <div className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-center">
                <span className="text-xs font-mono font-black text-white uppercase tracking-widest">{v.plate}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Settings */}
      <section className="space-y-4">
        <h3 className="text-lg font-bold mb-4 px-1">Settings</h3>
        <div className="bg-slate-800/40 rounded-3xl border border-slate-800/50 overflow-hidden">
          <SettingsItem icon="history" label="Booking History" color="blue" onClick={() => onNavigate('history')} />
          <SettingsItem icon="notifications_active" label="Notifications" color="amber" toggle toggleValue={pushEnabled} onToggle={() => setPushEnabled(!pushEnabled)} />
          <SettingsItem icon="help_outline" label="Help & Support" color="purple" onClick={() => onNavigate('support')} />
        </div>
      </section>

      <div className="mt-12 text-center pb-20">
        <button onClick={onLogout} className="text-red-500 font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 mx-auto py-3 px-8 rounded-2xl hover:bg-red-500/10 transition-all">
          <span className="material-icons-round text-lg">logout</span>
          Log Out
        </button>
      </div>
    </div>
  );
};

const SettingsItem: React.FC<{
  icon: string;
  label: string;
  color: string;
  toggle?: boolean;
  toggleValue?: boolean;
  onToggle?: () => void;
  onClick?: () => void;
}> = ({ icon, label, color, toggle, toggleValue, onToggle, onClick }) => (
  <button
    onClick={toggle ? onToggle : onClick}
    className="w-full flex items-center justify-between p-5 border-b border-slate-800/50 last:border-0"
  >
    <div className="flex items-center gap-4">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center 
        ${color === 'blue' ? 'bg-blue-500/10 text-blue-500' :
          color === 'amber' ? 'bg-amber-500/10 text-amber-500' : 'bg-purple-500/10 text-purple-500'}`}>
        <span className="material-icons-round text-xl">{icon}</span>
      </div>
      <span className="font-bold text-white text-sm">{label}</span>
    </div>
    {toggle ? (
      <div className={`w-10 h-5 rounded-full relative transition-colors duration-300 ${toggleValue ? 'bg-primary' : 'bg-slate-700'}`}>
        <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-all duration-300 ${toggleValue ? 'right-0.5' : 'left-0.5'}`}></div>
      </div>
    ) : (
      <span className="material-icons-round text-slate-600">chevron_right</span>
    )}
  </button>
);

export default Profile;
