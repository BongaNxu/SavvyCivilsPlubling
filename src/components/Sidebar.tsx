import React from 'react';
import { LayoutDashboard, Package, RefreshCw, BarChart3, LogOut, Wrench, ShieldAlert } from 'lucide-react';
import { useAuth } from '../lib/AuthContext';
import { cn } from '../lib/utils';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const { profile, signOut } = useAuth();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'assets', label: 'Assets', icon: Package },
    { id: 'checkout', label: 'Check In/Out', icon: RefreshCw },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
  ];

  return (
    <div className="w-[220px] bg-secondary text-white h-screen flex flex-col p-5 fixed left-0 top-0 z-50">
      <div className="flex flex-col items-start gap-4 mb-8 px-2 tracking-tight">
        <div className="flex items-center justify-center p-1 bg-white/10 rounded-lg">
          <img 
            src="https://savvyplumbing.co.za/wp-content/uploads/2025/04/Savvy-civels-logo-copy.webp" 
            alt="Savvy Logo"
            className="w-full h-10 object-contain"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="flex flex-col">
          <span className="font-black text-sm text-white leading-tight uppercase">Savvy Civils</span>
          <span className="font-bold text-[10px] text-primary uppercase">& Plumbing</span>
        </div>
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors",
              activeTab === item.id 
                ? "bg-white/10 text-primary font-bold" 
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            )}
          >
            <item.icon className={cn("w-5 h-5", activeTab === item.id ? "text-primary" : "text-slate-400")} />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="mt-auto space-y-4 pt-6 border-t border-slate-700/50">
        <div className="bg-primary/10 border border-primary/30 p-4 rounded-lg">
          <p className="text-[10px] font-bold text-primary uppercase mb-1 tracking-wider">System Alert</p>
          <p className="text-[10px] text-white/80 leading-snug">3 items overdue for return</p>
        </div>

        <div className="px-1 text-slate-400">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-full bg-slate-700 border-2 border-slate-600"></div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-white truncate">{profile?.email?.split('@')[0]}</p>
              <p className="text-[10px] uppercase font-bold text-primary">{profile?.role}</p>
            </div>
          </div>
          <button
            onClick={signOut}
            className="w-full flex items-center gap-3 px-3 py-2 text-xs font-bold text-slate-400 hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};
