import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './lib/AuthContext';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { AssetList } from './components/AssetList';
import { CheckInOut } from './components/CheckInOut';
import { Reports } from './components/Reports';
import { seedDemoData } from './lib/seedData';
import { Wrench, ShieldCheck, Mail, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const Login: React.FC = () => {
  const [email, setEmail] = useState('admin@assetflow.com');
  const [password, setPassword] = useState('password123');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth() as any;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Dummy delay for realism
    setTimeout(() => {
      signIn(email);
      setLoading(false);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-600 rounded-full blur-[120px] animate-pulse delay-700"></div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-[2rem] p-10 shadow-2xl relative z-10 border border-white/20"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="mb-6 flex justify-center">
            <img 
              src="https://savvyplumbing.co.za/wp-content/uploads/2025/04/Savvy-civels-logo-copy.webp" 
              alt="Savvy Civils and Plumbing"
              className="h-24 w-auto object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <h1 className="text-xl font-black text-secondary tracking-tight text-center leading-tight">SAVVY CIVILS & PLUMBING</h1>
          <p className="text-slate-500 font-bold text-[10px] mt-2 uppercase tracking-[0.2em] flex items-center gap-2">
             <ShieldCheck className="w-3.5 h-3.5 text-primary" />
             Operations Portal
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div className="space-y-3">
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="email" 
                placeholder="Email Address"
                className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary focus:bg-white transition-all outline-none text-slate-900 font-medium text-sm"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="password" 
                placeholder="Password"
                className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary focus:bg-white transition-all outline-none text-slate-900 font-medium text-sm"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-secondary hover:bg-slate-800 text-white py-4 rounded-xl font-bold text-sm shadow-xl transition-all uppercase tracking-widest disabled:opacity-50"
          >
            {loading ? 'Authenticating...' : 'Start Session'}
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-slate-100 text-center text-slate-400 italic text-[10px]">
          Live Cloud Demo Mode Active
        </div>
      </motion.div>
    </div>
  );
};

const AuthenticatedApp: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const { profile } = useAuth();

  useEffect(() => {
    if (profile) {
      seedDemoData(profile.uid, profile.displayName || profile.email);
    }
  }, [profile]);

  return (
    <div className="min-h-screen bg-bg pl-[220px]">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="p-8 max-w-[1400px] mx-auto min-h-screen">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'dashboard' && <Dashboard />}
            {activeTab === 'assets' && <AssetList />}
            {activeTab === 'checkout' && <CheckInOut />}
            {activeTab === 'reports' && <Reports />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-white font-mono text-xs tracking-widest uppercase">Initializing Systems...</p>
      </div>
    );
  }

  // Show Login if no mock user is present, otherwise show AuthenticatedApp
  return user ? <AuthenticatedApp /> : <Login />;
}
