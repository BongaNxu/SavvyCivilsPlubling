import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

export type Role = 'Admin' | 'Technician';

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  role: Role;
}

export interface Tool {
  id: string;
  name: string;
  category: 'Plumbing' | 'Civils' | 'Electrical' | 'Mechanical' | 'General';
  status: 'Available' | 'In Use' | 'Lost' | 'Maintenance';
  imageUrl?: string;
  qrCodeData: string;
  lastCheckedOutBy?: string;
  lastCheckedOutAt?: string;
  location?: { lat: number; lng: number };
}

export interface Transaction {
  id: string;
  toolId: string;
  userId: string;
  userName: string;
  type: 'check-out' | 'check-in';
  timestamp: any;
  location?: { lat: number; lng: number };
}
