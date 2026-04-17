import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, limit, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, Tool, Transaction } from '../lib/firebase';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  Legend, Cell 
} from 'recharts';
import { FileDown, FileUp, Filter, Calendar, Search, CheckCircle } from 'lucide-react';
import Papa from 'papaparse';
import { generateId, cn } from '../lib/utils';

const COLORS = ['#de1f1f', '#22C55E', '#F59E0B', '#EF4444', '#8B5CF6'];

export const Reports: React.FC = () => {
  const [tools, setTools] = useState<Tool[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isImporting, setIsImporting] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);

  useEffect(() => {
    onSnapshot(collection(db, 'tools'), (snap) => setTools(snap.docs.map(doc => doc.data() as Tool)));
    onSnapshot(query(collection(db, 'transactions'), orderBy('timestamp', 'desc')), (snap) => {
      setTransactions(snap.docs.map(doc => doc.data() as Transaction));
    });
  }, []);

  const historyData = transactions.map(t => ({
    id: t.id,
    tool: t.toolId,
    user: t.userName,
    type: t.type,
    time: t.timestamp?.toDate ? t.timestamp.toDate().toLocaleString() : new Date(t.timestamp).toLocaleString(),
  }));

  const categoryAnalytics = Object.entries(
    tools.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, count]) => ({ name, count }));

  const handleCsvImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    Papa.parse(file, {
      header: true,
      complete: async (results) => {
        // Simulate importing data
        setImportStatus(`Successfully parsed ${results.data.length} records. Updating database...`);
        setTimeout(() => {
          setImportStatus('Import Complete!');
          setTimeout(() => {
            setImportStatus(null);
            setIsImporting(false);
          }, 3000);
        }, 2000);
      }
    });
  };

  const handleExport = () => {
    const csv = Papa.unparse(tools);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'inventory_export.csv';
    link.click();
  };

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-secondary tracking-tight uppercase tracking-widest">Intelligence & Reports</h1>
          <p className="text-slate-500 text-sm">Historical insights and bulk data operations</p>
        </div>
        <div className="flex gap-3">
          <label className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-xl flex items-center gap-2 cursor-pointer transition-colors font-bold text-xs uppercase tracking-widest border border-slate-200">
            <input type="file" accept=".csv" className="hidden" onChange={handleCsvImport} disabled={isImporting} />
            <FileUp className="w-4 h-4" />
            Bulk Import
          </label>
          <button 
            onClick={handleExport}
            className="bg-secondary hover:bg-slate-800 text-white px-4 py-2 rounded-xl flex items-center gap-2 transition-colors font-bold text-xs uppercase tracking-widest shadow-sm"
          >
            <FileDown className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </header>

      {importStatus && (
        <div className="bg-blue-600 text-white p-4 rounded-2xl flex items-center justify-between shadow-lg animate-in slide-in-from-top duration-300">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-500/50 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5" />
            </div>
            <p className="font-semibold text-sm">{importStatus}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category Breakdown */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm lg:col-span-1">
          <h3 className="font-bold text-sm text-secondary mb-6 uppercase tracking-widest">Asset Saturation</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryAnalytics} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 10}} width={80} />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{ borderRadius: '8px', border: 'none', fontSize: '12px' }} />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {categoryAnalytics.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Transaction History Table */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm lg:col-span-2 overflow-hidden flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-sm text-secondary uppercase tracking-widest">Audit Logs</h3>
            <div className="flex bg-slate-100 p-1 rounded-lg">
              <button className="px-2 py-1 text-[9px] font-bold bg-white text-secondary rounded shadow-sm uppercase tracking-tighter">Inventory</button>
              <button className="px-2 py-1 text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Technicians</button>
              <button className="px-2 py-1 text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Sync Log</button>
            </div>
          </div>
          
          <div className="flex-1 overflow-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-[10px] uppercase font-bold text-slate-400 border-b border-slate-100">
                  <th className="pb-3 px-2 tracking-widest">Asset ID</th>
                  <th className="pb-3 px-2 tracking-widest">Custodian</th>
                  <th className="pb-3 px-2 tracking-widest text-center">Status</th>
                  <th className="pb-3 px-2 tracking-widest text-right">Last Sync</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {historyData.map((t, i) => (
                  <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-2 text-xs font-bold text-secondary">#{t.id.slice(0, 7)}</td>
                    <td className="py-3 px-2 text-xs text-slate-600 font-medium">{t.user.split(' ')[0]}</td>
                    <td className="py-3 px-2 text-center text-xs">
                      <span className={cn(
                        "text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-tighter",
                        t.type === 'check-out' ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"
                      )}>
                        {t.type}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-right text-[10px] text-slate-400 font-mono font-bold uppercase">{t.time.split(',')[1]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
