
import React, { useState, useEffect, useCallback } from 'react';
import { MOCK_USER, MOCK_VEHICLES, MOCK_SPOTS } from './constants';
import { ParkingSpot, Booking, AppNotification, User, Vehicle } from './types';

// Page Components
import Onboarding from './pages/Onboarding';
import MapExplorer from './pages/MapExplorer';
import SpotDetails from './pages/SpotDetails';
import Checkout from './pages/Checkout';
import ActiveSession from './pages/ActiveSession';
import Profile from './pages/Profile';
import Saved from './pages/Saved';
import Alerts from './pages/Alerts';
import History from './pages/History';
import Support from './pages/Support';

type Page = 'onboarding' | 'map' | 'details' | 'checkout' | 'session' | 'profile' | 'saved' | 'alerts' | 'history' | 'support';

const App: React.FC = () => {
  const getInitialData = (key: string, fallback: any) => {
    const saved = localStorage.getItem(key);
    try {
      return saved ? JSON.parse(saved) : fallback;
    } catch {
      return fallback;
    }
  };

  const [user, setUser] = useState<User>(getInitialData('smartpark_session', MOCK_USER));
  const [currentPage, setCurrentPage] = useState<Page>(localStorage.getItem('smartpark_session') ? 'map' : 'onboarding');
  const [selectedSpotId, setSelectedSpotId] = useState<string | null>(null);
  const [activeBooking, setActiveBooking] = useState<Booking | null>(getInitialData('activeBooking', null));
  const [bookingHistory, setBookingHistory] = useState<Booking[]>(getInitialData('bookingHistory', []));
  const [spots, setSpots] = useState<ParkingSpot[]>(MOCK_SPOTS);
  const [notifications, setNotifications] = useState<AppNotification[]>(getInitialData('notifications', []));
  const [unreadAlerts, setUnreadAlerts] = useState(notifications.length > 0);
  const [pushEnabled, setPushEnabled] = useState(getInitialData('pushEnabled', true));
  const [activeToasts, setActiveToasts] = useState<AppNotification[]>([]);
  const [currentUserLocation, setCurrentUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>(getInitialData('vehicles', MOCK_VEHICLES));
  const addNotification = useCallback((notif: Omit<AppNotification, 'id' | 'timestamp'>) => {
    if (!pushEnabled) return;
    const id = Math.random().toString(36).substr(2, 9);
    const newNotif = { ...notif, id, timestamp: Date.now() };
    setNotifications(prev => [newNotif, ...prev]);
    setUnreadAlerts(true);
  }, [pushEnabled]);

  // REAL-TIME LOCATION SYNC
  useEffect(() => {
    const updateLocation = () => {
      if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition((position) => {
          const { latitude, longitude } = position.coords;
          setCurrentUserLocation({ lat: latitude, lng: longitude });
          setSpots(prevSpots => prevSpots.map((spot, index) => {
            const offsets = [
              { lat: 0.0035, lng: 0.0012 },
              { lat: -0.0028, lng: 0.0045 },
              { lat: 0.0055, lng: -0.0032 },
              { lat: -0.0012, lng: -0.0058 },
              { lat: 0.0042, lng: 0.0065 }
            ];
            const offset = offsets[index % offsets.length];
            return {
              ...spot,
              lat: latitude + offset.lat,
              lng: longitude + offset.lng,
              distance: `${(Math.abs(offset.lat) + Math.abs(offset.lng) * 111).toFixed(1)} km`
            };
          }));
        }, (err) => {
          console.warn("Location permission denied. Using default coordinates.", err);
          // Fallback to New Delhi coordinates to prevent infinite loading
          setCurrentUserLocation({ lat: 28.6139, lng: 77.2090 });
        }, { enableHighAccuracy: true });
      }
    };
    updateLocation();
    updateLocation();
    const locInterval = setInterval(updateLocation, 5000); // High-frequency sync (5s)
    return () => clearInterval(locInterval);
  }, []);

  // LIVE SIMULATION ENGINE: Updates availability and pricing every 10-20 seconds
  useEffect(() => {
    const simulateMarketChanges = () => {
      setSpots(prevSpots => prevSpots.map(spot => {
        // Randomly fluctuate availability and price
        const occupancyChange = Math.random() > 0.7 ? (Math.random() > 0.5 ? 1 : -1) : 0;
        const newAvailability = Math.max(0, Math.min(spot.totalSpots, spot.availableSpots + occupancyChange));

        // Price fluctuations (surge pricing simulation)
        const priceChange = Math.random() > 0.8 ? (Math.random() > 0.5 ? 5 : -5) : 0;
        const newPrice = Math.max(20, spot.pricePerHour + priceChange);

        return {
          ...spot,
          availableSpots: newAvailability,
          pricePerHour: newPrice
        };
      }));

      // Occasionally push a live event notification
      if (Math.random() > 0.85) {
        const events = [
          { title: 'Surge Pricing', message: 'High demand in your area. Prices adjusted.', type: 'warning', icon: 'trending_up' },
          { title: 'Spot Alert', message: 'A premium spot just opened up nearby!', type: 'success', icon: 'stars' },
          { title: 'Traffic Update', message: 'Congestion detected on Main St. Plan accordingly.', type: 'info', icon: 'traffic' }
        ];
        const event = events[Math.floor(Math.random() * events.length)];
        addNotification(event as any);
      }
    };

    const simInterval = setInterval(simulateMarketChanges, 12000);
    return () => clearInterval(simInterval);
  }, [addNotification]);

  useEffect(() => {
    if (currentPage !== 'onboarding') {
      localStorage.setItem('smartpark_session', JSON.stringify(user));
    }
    localStorage.setItem('activeBooking', JSON.stringify(activeBooking));
    localStorage.setItem('bookingHistory', JSON.stringify(bookingHistory));
    localStorage.setItem('notifications', JSON.stringify(notifications));
    localStorage.setItem('vehicles', JSON.stringify(vehicles));
  }, [user, currentPage, activeBooking, bookingHistory, notifications, vehicles]);

  useEffect(() => {
    const updateToasts = () => {
      const now = Date.now();
      const fresh = notifications.filter(n => (now - n.timestamp) < 5000);
      setActiveToasts(fresh.slice(0, 3));
    };
    updateToasts();
    const interval = setInterval(updateToasts, 1000);
    return () => clearInterval(interval);
  }, [notifications]);


  const clearNotifications = () => {
    setNotifications([]);
    setUnreadAlerts(false);
  };

  const navigateTo = (page: Page, data?: any) => {
    if (page === 'details') setSelectedSpotId(data.id);
    if (page === 'alerts') setUnreadAlerts(false);
    setCurrentPage(page);
  };

  const handleLogout = () => {
    localStorage.removeItem('smartpark_session');
    setUser(MOCK_USER);
    setCurrentPage('onboarding');
  };

  const handleAddVehicle = (vehicle: Omit<Vehicle, 'id' | 'isActive'>) => {
    const newVehicle: Vehicle = {
      ...vehicle,
      id: `v_${Date.now()}`,
      isActive: false
    };
    setVehicles(prev => [...prev, newVehicle]);
    addNotification({
      title: 'Vehicle Added',
      message: `${vehicle.model} has been registered successfully.`,
      type: 'success',
      icon: 'directions_car'
    });
  };

  const handleBooking = (spot: ParkingSpot) => {
    const startTime = Date.now();
    const durationMs = 2.5 * 60 * 60 * 1000;
    const newBooking: Booking = {
      id: `b_${Date.now()}`,
      spotId: spot.id,
      spotName: spot.name,
      spotDetails: 'Level 1, Section C',
      entryTime: new Date(startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      startTime,
      endTime: startTime + durationMs,
      duration: '2h 30m',
      cost: spot.pricePerHour * 2.5,
      status: 'active',
      vehiclePlate: vehicles.length > 0 ? vehicles[0].plate : '---'
    };
    setActiveBooking(newBooking);
    navigateTo('session');
    addNotification({ title: 'Booking Confirmed', message: `Entry pass for ${spot.name} is ready.`, type: 'success', icon: 'check_circle' });
  };

  const updateAssetLocation = () => {
    if (activeBooking && currentUserLocation) {
      const updated = {
        ...activeBooking,
        assetLocation: {
          lat: currentUserLocation.lat,
          lng: currentUserLocation.lng,
          timestamp: Date.now()
        }
      };
      setActiveBooking(updated);
      addNotification({
        title: 'Location Saved',
        message: 'Your asset location has been pinned and added to the map.',
        type: 'success',
        icon: 'push_pin'
      });
    }
  };

  const completeSession = () => {
    if (activeBooking) {
      setBookingHistory(prev => [{ ...activeBooking, status: 'completed' }, ...prev]);
      setActiveBooking(null);
      navigateTo('history');
      addNotification({ title: 'Session Ended', message: 'Session completed successfully.', type: 'info', icon: 'receipt' });
    }
  };

  const currentSelectedSpot = spots.find(s => s.id === selectedSpotId) || null;

  return (
    <div className="w-full h-[100dvh] bg-black overflow-hidden flex justify-center font-display">
      {/* Container scales from full-width on mobile to max-w-md on desktop */}
      <div className="w-full sm:max-w-md h-full relative bg-background-dark shadow-[0_0_100px_rgba(0,0,0,0.5)] sm:border-x sm:border-slate-800/50">

        {/* Real-time Toasts - Constrained to the relative parent */}
        <div className="absolute top-0 left-0 right-0 z-[100] p-4 pointer-events-none flex flex-col gap-3">
          {activeToasts.map(notif => (
            <div key={notif.id} className="pointer-events-auto flex items-center gap-3 p-4 rounded-2xl ios-blur border shadow-2xl bg-primary/95 border-primary/20 animate-in slide-in-from-top-full duration-300">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white shrink-0">
                <span className="material-icons-round">{notif.icon}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-black text-white leading-none mb-1">{notif.title}</p>
                <p className="text-xs text-white/80 leading-tight truncate">{notif.message}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Content Area with dynamic padding for safe areas */}
        <div className="h-full overflow-hidden">
          {currentPage === 'onboarding' && (
            <Onboarding
              onNext={(loggedInUser?: User) => {
                if (loggedInUser) setUser(loggedInUser);
                navigateTo('map');
              }}
              addNotification={addNotification}
            />
          )}
          {currentPage === 'map' && (
            <MapExplorer
              spots={spots}
              activeBooking={activeBooking}
              userLocation={currentUserLocation}
              lastUpdatedId={null}
              onSelectSpot={(spot) => navigateTo('details', spot)}
              onNavigate={navigateTo}
            />
          )}
          {currentPage === 'details' && currentSelectedSpot && (
            <SpotDetails spot={currentSelectedSpot} onBack={() => navigateTo('map')} onBook={() => navigateTo('checkout', currentSelectedSpot)} />
          )}
          {currentPage === 'checkout' && currentSelectedSpot && (
            <Checkout spot={currentSelectedSpot} onBack={() => navigateTo('details', currentSelectedSpot)} onConfirm={() => handleBooking(currentSelectedSpot)} />
          )}
          {currentPage === 'session' && activeBooking && (
            <ActiveSession
              booking={activeBooking}
              userLocation={currentUserLocation}
              onBack={() => navigateTo('map')}
              addNotification={addNotification}
              onPinLocation={updateAssetLocation}
              onEndSession={completeSession}
            />
          )}
          {currentPage === 'profile' && (
            <Profile
              user={user}
              onUpdateUser={setUser}
              vehicles={vehicles}
              onAddVehicle={handleAddVehicle}
              pushEnabled={pushEnabled}
              setPushEnabled={setPushEnabled}
              onNavigate={navigateTo}
              onLogout={handleLogout}
              onBackup={() => { }}
            />
          )}
          {currentPage === 'saved' && <Saved spots={spots} onNavigate={navigateTo} onSelectSpot={(spot) => navigateTo('details', spot)} />}
          {currentPage === 'alerts' && <Alerts notifications={notifications} onClearAll={clearNotifications} onNavigate={navigateTo} />}
          {currentPage === 'history' && <History history={bookingHistory} onBack={() => navigateTo('profile')} />}
          {currentPage === 'support' && <Support onBack={() => navigateTo('profile')} />}
        </div>

        {/* Global Navigation - Absolute to the container, not the viewport */}
        {['map', 'saved', 'profile', 'alerts'].includes(currentPage) && (
          <nav className="absolute bottom-0 left-0 right-0 bg-background-dark/95 ios-blur border-t border-slate-800 flex justify-between px-6 py-4 pb-8 z-50">
            <NavItem icon="explore" label="Find" active={currentPage === 'map'} onClick={() => navigateTo('map')} />
            <NavItem icon="bookmark" label="Saved" active={currentPage === 'saved'} onClick={() => navigateTo('saved')} />
            <div className="relative -mt-10">
              <button
                onClick={() => activeBooking ? navigateTo('session') : navigateTo('map')}
                className="w-16 h-16 bg-primary rounded-[1.5rem] flex items-center justify-center text-white shadow-2xl shadow-primary/40 active:scale-90 transition-transform ring-4 ring-background-dark"
              >
                <span className="material-icons-round text-3xl">local_parking</span>
              </button>
            </div>
            <NavItem icon="notifications" label="Alerts" active={currentPage === 'alerts'} onClick={() => navigateTo('alerts')} badge={unreadAlerts} />
            <NavItem icon="person" label="Profile" active={currentPage === 'profile'} onClick={() => navigateTo('profile')} />
          </nav>
        )}
      </div>
    </div>
  );
};

const NavItem: React.FC<{ icon: string; label: string; active: boolean; onClick: () => void; badge?: boolean }> = ({ icon, label, active, onClick, badge }) => (
  <button onClick={onClick} className={`flex flex-col items-center gap-1 transition-all relative px-2 py-1 ${active ? 'text-primary scale-110' : 'text-slate-500'}`}>
    <span className="material-icons-round text-2xl">{icon}</span>
    <span className="text-[9px] font-black uppercase tracking-widest">{label}</span>
    {badge && <div className="absolute top-1 right-2 w-2 h-2 bg-red-500 border-2 border-background-dark rounded-full animate-pulse"></div>}
  </button>
);

export default App;
