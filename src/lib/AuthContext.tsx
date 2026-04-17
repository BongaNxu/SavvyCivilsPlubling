import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, UserProfile } from './firebase';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for "remembered" dummy session
    const saved = localStorage.getItem('dummy_session');
    if (saved) {
      const mockUser = JSON.parse(saved);
      setUser(mockUser);
      setProfile({
        uid: mockUser.uid,
        email: mockUser.email,
        role: 'Admin',
        displayName: mockUser.displayName
      });
    }
    setLoading(false);
  }, []);

  const signIn = async (email: string) => {
    const mockUser = {
      uid: 'demo-admin-uid',
      email: email,
      displayName: 'System Admin'
    };
    
    setUser(mockUser);
    setProfile({
      uid: mockUser.uid,
      email: mockUser.email,
      role: 'Admin',
      displayName: mockUser.displayName
    });
    localStorage.setItem('dummy_session', JSON.stringify(mockUser));
  };

  const signOut = async () => {
    localStorage.removeItem('dummy_session');
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, signOut, signIn } as any}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
