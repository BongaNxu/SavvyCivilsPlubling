import React, { useEffect, useState } from 'react';
import { collection, query, onSnapshot, where, getDocs, writeBatch } from 'firebase/firestore';
import { db, Tool, Transaction } from '../lib/firebase';
import { useAuth } from '../lib/AuthContext';
import { seedDemoData } from '../lib/seedData';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line, Legend 
} from 'recharts';
import { Package, Lock, Unlock, AlertTriangle, TrendingUp, Sparkles, RefreshCcw } from 'lucide-react';
import { cn } from '../lib/utils';

const COLORS = ['#de1f1f', '#22C55E', '#F59E0B', '#EF4444', '#8B5CF6'];

export const Dashboard: React.FC = () => {
  const [tools, setTools] = useState<Tool[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isSeeding, setIsSeeding] = useState(false);
  const { profile } = useAuth();

  const handleSeedData = async () => {
    if (!profile) return;
    setIsSeeding(true);
    try {
      await seedDemoData(profile.uid, profile.displayName || profile.email);
    } catch (err) {
      console.error('Seeding failed:', err);
    } finally {
      setIsSeeding(false);
    }
  };

  const clearData = async () => {
    setIsSeeding(true);
    try {
      const toolsSnap = await getDocs(collection(db, 'tools'));
      const transSnap = await getDocs(collection(db, 'transactions'));
      
      const batch = writeBatch(db);
      let count = 0;
      
      toolsSnap.forEach(d => {
        batch.delete(d.ref);
        count++;
      });
      
      transSnap.forEach(d => {
        batch.delete(d.ref);
        count++;
      });
      
      if (count > 0) {
        await batch.commit();
      }
    } catch (err) {
      console.error('Clearing failed:', err);
    } finally {
      setIsSeeding(false);
    }
  };

  useEffect(() => {
    const unsubTools = onSnapshot(collection(db, 'tools'), (snap) => {
      setTools(snap.docs.map(doc => doc.data() as Tool));
    });

    const unsubTrans = onSnapshot(collection(db, 'transactions'), (snap) => {
      setTransactions(snap.docs.map(doc => doc.data() as Transaction));
    });

    return () => {
      unsubTools();
      unsubTrans();
    };
  }, []);

  const totalTools = tools.length;
  const inUse = tools.filter(t => t.status === 'In Use').length;
  const lost = tools.filter(t => t.status === 'Lost').length;
  const maintenance = tools.filter(t => t.status === 'Maintenance').length;

  const categoryData = Object.entries(
    tools.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  // Mock usage data for line chart
  const usageData = [
    { name: 'Mon', count: 12 },
    { name: 'Tue', count: 18 },
    { name: 'Wed', count: 15 },
    { name: 'Thu', count: 25 },
    { name: 'Fri', count: 20 },
    { name: 'Sat', count: 8 },
    { name: 'Sun', count: 5 },
  ];

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-end pb-2">
        <div>
          <h1 className="text-2xl font-bold text-secondary tracking-tight">System Overview</h1>
          <p className="text-slate-500 text-sm">Real-time asset tracking and inventory status</p>
        </div>
        <div className="flex gap-2">
          {tools.length === 0 && (
             <button 
              onClick={handleSeedData}
              disabled={isSeeding}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 border border-emerald-500 shadow-sm transition-all active:scale-95 disabled:opacity-50"
             >
               <Sparkles className="w-3.5 h-3.5" />
               {isSeeding ? 'Populating...' : 'Seed Demo Data'}
             </button>
          )}
          {tools.length > 0 && (
             <button 
                onClick={clearData}
                disabled={isSeeding}
                className="bg-white hover:bg-slate-50 text-slate-400 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 border border-slate-200 shadow-sm transition-all active:scale-95 disabled:opacity-50"
             >
               <RefreshCcw className={cn("w-3.5 h-3.5", isSeeding && "animate-spin")} />
               {isSeeding ? 'Clearing...' : 'Reset'}
             </button>
          )}
          <div className="bg-primary/10 text-primary px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 border border-primary/20">
            <TrendingUp className="w-3.5 h-3.5" />
            Live Cloud Active
          </div>
        </div>
      </header>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Assets', value: totalTools, icon: Package, color: 'primary' },
          { label: 'Tools In Use', value: inUse, icon: Unlock, color: 'green' },
          { label: 'Lost / Missing', value: lost, icon: AlertTriangle, color: 'red' },
          { label: 'Maintenance', value: maintenance, icon: Lock, color: 'amber' },
        ].map((m) => (
          <div key={m.label} className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
            <div className={cn(
              "p-2.5 rounded-lg",
              m.color === 'primary' && "bg-primary/10 text-primary",
              m.color === 'green' && "bg-emerald-50 text-emerald-600",
              m.color === 'red' && "bg-rose-50 text-rose-600",
              m.color === 'amber' && "bg-amber-50 text-amber-600",
            )}>
              <m.icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{m.label}</p>
              <p className="text-xl font-extrabold text-secondary">{m.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Partition */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-sm font-bold text-secondary mb-4 flex items-center gap-2 uppercase tracking-widest">
            Usage Trends
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={usageData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} dy={5} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                />
                <Line type="monotone" dataKey="count" stroke="#de1f1f" strokeWidth={2.5} dot={{r: 3, fill: '#de1f1f'}} activeDot={{r: 5}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-sm font-bold text-secondary mb-4 flex items-center gap-2 uppercase tracking-widest">
            Asset Distribution
          </h3>
          <div className="h-56 flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend layout="vertical" align="right" verticalAlign="middle" wrapperStyle={{fontSize: '10px', fontWeight: 'bold'}} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activity Mini-Feed */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="text-sm font-bold text-secondary uppercase tracking-widest">Recent Activity Audit</h3>
          <button className="text-primary text-[10px] font-bold uppercase hover:underline">Full Logs</button>
        </div>
        <div className="divide-y divide-slate-100">
          {transactions.slice(0, 5).map((t) => (
            <div key={t.id} className="p-4 flex items-center gap-4 hover:bg-slate-50 transition-colors">
              <div className={cn(
                "w-8 h-8 rounded-lg flex items-center justify-center shadow-sm",
                t.type === 'check-out' ? "bg-amber-100 text-amber-600" : "bg-emerald-100 text-emerald-600"
              )}>
                {t.type === 'check-out' ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              </div>
              <div className="flex-1">
                <p className="text-xs font-bold text-slate-900 leading-tight">
                  {t.userName.split(' ')[0]} <span className="font-medium text-slate-500">{t.type === 'check-out' ? 'checked out' : 'checked in'}</span> {t.toolId}
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  {new Date(t.timestamp?.toDate ? t.timestamp.toDate() : t.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </p>
              </div>
              <div className="text-right">
                <span className="text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-mono font-bold border border-slate-200">
                  #{t.id.slice(0, 5)}
                </span>
              </div>
            </div>
          ))}
          {transactions.length === 0 && (
            <div className="p-10 text-center text-slate-400 italic">No recent activity detected.</div>
          )}
        </div>
      </div>
    </div>
  );
};
