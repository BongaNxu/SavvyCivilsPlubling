import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, doc, updateDoc, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, Tool, Transaction } from '../lib/firebase';
import { useAuth } from '../lib/AuthContext';
import { QrCode, Search, CheckCircle2, XCircle, Info, MapPin } from 'lucide-react';
import { cn } from '../lib/utils';

export const CheckInOut: React.FC = () => {
  const [tools, setTools] = useState<Tool[]>([]);
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null);
  const [loading, setLoading] = useState(false);
  const { profile } = useAuth();
  const [scanMode, setScanMode] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    return onSnapshot(collection(db, 'tools'), (snap) => {
      setTools(snap.docs.map(doc => doc.data() as Tool));
    });
  }, []);

  const handleAction = async (type: 'check-out' | 'check-in') => {
    if (!selectedTool || !profile) return;
    setLoading(true);

    try {
      // Simulate GPS capture
      const location = { lat: -26.2041, lng: 28.0473 };

      const batch: Promise<any>[] = [];

      // 1. Update Tool Status
      batch.push(updateDoc(doc(db, 'tools', selectedTool.id), {
        status: type === 'check-out' ? 'In Use' : 'Available',
        lastCheckedOutBy: type === 'check-out' ? profile.uid : null,
        lastCheckedOutAt: type === 'check-out' ? new Date().toISOString() : null,
        location: location
      }));

      // 2. Create Transaction Log
      batch.push(addDoc(collection(db, 'transactions'), {
        toolId: selectedTool.name,
        userId: profile.uid,
        userName: profile.displayName || profile.email,
        type: type,
        timestamp: serverTimestamp(),
        location: location
      }));

      await Promise.all(batch);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      setSelectedTool(null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const availableTools = tools.filter(t => t.status === 'Available');
  const inUseByMe = tools.filter(t => t.status === 'In Use' && t.lastCheckedOutBy === profile?.uid);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header className="text-center">
        <h1 className="text-3xl font-black text-secondary tracking-tight uppercase">Check In / Out</h1>
        <p className="text-slate-500 mt-2 text-sm font-medium">Scan tool ID or select from indexed inventory</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Selection Area */}
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <h3 className="font-bold text-sm mb-4 flex items-center gap-2 uppercase tracking-widest text-secondary">
              <Search className="w-4 h-4 text-primary" />
              Quick Index
            </h3>
            
            <div className="space-y-4 overflow-y-auto max-h-[400px] pr-2 scrollbar-thin scrollbar-thumb-slate-200">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase mb-2 block tracking-widest">Available for Release</label>
                <div className="grid grid-cols-1 gap-2">
                  {availableTools.map(tool => (
                    <button
                      key={tool.id}
                      onClick={() => setSelectedTool(tool)}
                      className={cn(
                        "text-left p-2.5 rounded-lg border transition-all flex items-center justify-between",
                        selectedTool?.id === tool.id ? "bg-primary/5 border-primary/50" : "bg-white border-slate-100 hover:border-slate-200"
                      )}
                    >
                      <div>
                        <p className="font-bold text-xs text-secondary">{tool.name}</p>
                        <p className="text-[9px] text-slate-400 font-mono font-bold tracking-tighter uppercase">#{tool.id}</p>
                      </div>
                      <span className="text-[9px] font-extrabold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded tracking-tighter uppercase">Available</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase mb-2 block tracking-widest">Active Custody</label>
                <div className="grid grid-cols-1 gap-2">
                  {inUseByMe.map(tool => (
                    <button
                      key={tool.id}
                      onClick={() => setSelectedTool(tool)}
                      className={cn(
                        "text-left p-2.5 rounded-lg border transition-all flex items-center justify-between",
                        selectedTool?.id === tool.id ? "bg-primary/5 border-primary/50" : "bg-white border-slate-100 hover:border-slate-200"
                      )}
                    >
                      <div>
                        <p className="font-bold text-xs text-secondary">{tool.name}</p>
                        <p className="text-[9px] text-slate-400 font-mono font-bold tracking-tighter uppercase">#{tool.id}</p>
                      </div>
                      <span className="text-[9px] font-extrabold text-primary bg-primary/10 px-1.5 py-0.5 rounded tracking-tighter uppercase">In Use</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <button 
            onClick={() => setScanMode(!scanMode)}
            className="w-full bg-secondary text-white rounded-xl py-3 flex items-center justify-center gap-3 font-bold hover:bg-slate-800 transition-colors shadow-sm text-sm uppercase tracking-widest"
          >
            <QrCode className="w-5 h-5 text-primary" />
            {scanMode ? 'Abort Scanning' : 'Trigger Scanner'}
          </button>
        </div>

        {/* Action Area */}
        <div className="border-l-0 md:border-l border-slate-200 md:pl-6">
          {scanMode && (
            <div className="aspect-square bg-slate-900 rounded-xl relative overflow-hidden flex flex-col items-center justify-center text-white/50 animate-pulse border-4 border-primary/30">
              <QrCode className="w-24 h-24 mb-4" />
              <p className="text-[10px] font-bold uppercase tracking-widest">Awaiting Asset Capture...</p>
              <div className="absolute inset-0 border-[30px] border-slate-900/80"></div>
              <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-primary shadow-[0_0_15px_rgba(222,31,31,0.8)] animate-bounce"></div>
            </div>
          )}

          {!scanMode && selectedTool && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden animate-in slide-in-from-right duration-300">
              <img src={selectedTool.imageUrl} className="w-full h-40 object-cover" referrerPolicy="no-referrer" />
              <div className="p-6">
                <div className="flex items-center gap-2 text-primary font-bold text-[10px] uppercase mb-1 tracking-widest">
                  <Info className="w-3.5 h-3.5" />
                  Asset Identification
                </div>
                <h2 className="text-xl font-black text-secondary mb-1 leading-tight">{selectedTool.name}</h2>
                <p className="text-slate-400 text-[10px] mb-6 flex items-center gap-1 font-mono font-bold uppercase tracking-tight">System Ref: #{selectedTool.id}</p>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm border border-slate-100">
                        <MapPin className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Site Location</p>
                        <p className="font-bold text-xs text-secondary tracking-tight">Active GPS Lock</p>
                      </div>
                    </div>
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></div>
                  </div>

                  {selectedTool.status === 'Available' ? (
                    <button 
                      disabled={loading}
                      onClick={() => handleAction('check-out')}
                      className="w-full bg-primary hover:bg-red-700 text-white rounded-xl py-3.5 font-bold transition-all shadow-md active:scale-95 disabled:opacity-50 text-sm uppercase tracking-widest"
                    >
                      {loading ? 'Processing...' : 'Secure Checkout'}
                    </button>
                  ) : (
                    <button 
                      disabled={loading}
                      onClick={() => handleAction('check-in')}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl py-3.5 font-bold transition-all shadow-md active:scale-95 disabled:opacity-50 text-sm uppercase tracking-widest"
                    >
                      {loading ? 'Processing...' : 'Verify Return'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {!scanMode && !selectedTool && !success && (
            <div className="h-full flex flex-col items-center justify-center text-center p-12 bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm border border-slate-100">
                <QrCode className="w-6 h-6 text-slate-300" />
              </div>
              <h4 className="font-bold text-slate-400 text-sm uppercase tracking-widest">No Asset Selected</h4>
              <p className="text-[10px] text-slate-400 mt-1 max-w-[180px] font-bold leading-relaxed">USE QUICK INDEX OR TRIGGER SCANNER TO INITIALIZE</p>
            </div>
          )}

          {success && (
            <div className="h-full flex flex-col items-center justify-center text-center p-10 bg-emerald-50 rounded-xl border border-emerald-200 animate-in zoom-in duration-300">
              <div className="w-16 h-16 bg-white border-2 border-emerald-100 rounded-full flex items-center justify-center mb-6 shadow-lg">
                <CheckCircle2 className="w-8 h-8 text-emerald-500" />
              </div>
              <h2 className="text-xl font-black text-emerald-900 mb-2 uppercase tracking-tight">Sync Complete</h2>
              <p className="text-emerald-700 text-[10px] font-bold uppercase tracking-wider">Inventory records updated in real-time</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
