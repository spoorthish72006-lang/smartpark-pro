
export interface ParkingSpot {
  id: string;
  name: string;
  address: string;
  pricePerHour: number;
  availableSpots: number;
  totalSpots: number;
  distance: string;
  duration: string;
  image: string;
  rating: number;
  reviewCount: string;
  features: string[];
  lat: number;
  lng: number;
}

export interface Booking {
  id: string;
  spotId: string;
  entryTime: string;
  startTime: number; // timestamp
  endTime: number;   // timestamp
  duration: string;
  cost: number;
  status: 'active' | 'pending' | 'completed';
  vehiclePlate: string;
  spotName: string;
  spotDetails: string;
  assetLocation?: { lat: number; lng: number; timestamp: number };
}

export interface User {
  id: string;
  name: string;
  email: string;
  memberSince: string;
  tier: 'Gold' | 'Platinum' | 'Silver';
  loyaltyPoints: number;
  profileImage: string;
  gender?: string;
  age?: number;
}

export interface Vehicle {
  id: string;
  model: string;
  color: string;
  plate: string;
  isActive: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  icon: string;
  timestamp: number;
}
