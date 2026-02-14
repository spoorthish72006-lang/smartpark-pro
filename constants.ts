
import { ParkingSpot, Vehicle, User } from './types';

export const MOCK_USER: User = {
  id: 'user_1',
  name: 'smart-pro',
  email: 'alex@example.com',
  memberSince: 'May 2023',
  tier: 'Gold',
  loyaltyPoints: 2450,
  profileImage: 'https://picsum.photos/seed/smartpro/200',
  gender: 'Male',
  age: 28
};

export const MOCK_VEHICLES: Vehicle[] = [
  {
    id: 'v1',
    model: 'Tesla Model 3',
    color: 'Deep Blue Metallic',
    plate: '7ABC123',
    isActive: true
  },
  {
    id: 'v2',
    model: 'Porsche 911',
    color: 'Chalk Gray',
    plate: 'LUX911P',
    isActive: false
  }
];

export const MOCK_SPOTS: ParkingSpot[] = [
  {
    id: 's1',
    name: 'Main Street Parking',
    address: 'Near current location',
    pricePerHour: 150,
    availableSpots: 12,
    totalSpots: 100,
    distance: '0.2 km',
    duration: '4 min',
    image: 'https://picsum.photos/seed/garage1/400/300',
    rating: 4.8,
    reviewCount: '2.1k',
    features: ['Security', '24/7', 'EV Charging'],
    lat: 0,
    lng: 0
  },
  {
    id: 's2',
    name: 'Grand Plaza Garage',
    address: 'City Center',
    pricePerHour: 200,
    availableSpots: 8,
    totalSpots: 50,
    distance: '0.5 km',
    duration: '6 min',
    image: 'https://picsum.photos/seed/garage2/400/300',
    rating: 4.5,
    reviewCount: '1.2k',
    features: ['Valet', 'Security', 'EV Charging'],
    lat: 0,
    lng: 0
  },
  {
    id: 's3',
    name: 'Sector 5 Smart Lot',
    address: 'Commercial Hub',
    pricePerHour: 120,
    availableSpots: 15,
    totalSpots: 80,
    distance: '0.8 km',
    duration: '10 min',
    image: 'https://picsum.photos/seed/garage3/400/300',
    rating: 4.7,
    reviewCount: '800',
    features: ['Covered', 'Security'],
    lat: 0,
    lng: 0
  }
];
