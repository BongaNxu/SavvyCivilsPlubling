import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, doc, updateDoc, deleteDoc, setDoc } from 'firebase/firestore';
import { db, Tool } from '../lib/firebase';
import { useAuth } from '../lib/AuthContext';
import { Search, Plus, MoreVertical, Trash2, Edit3, Camera, MapPin, QrCode, RefreshCw } from 'lucide-react';
import { cn, generateId } from '../lib/utils';
import { QRCodeSVG } from 'qrcode.react';

export const AssetList: React.FC = () => {
  const [tools, setTools] = useState<Tool[]>([]);
  const [search, setSearch] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [editingTool, setEditingTool] = useState<Tool | null>(null);
  const { profile } = useAuth();

  // Form States
  const [newTool, setNewTool] = useState<Partial<Tool>>({
    name: '',
    category: 'Plumbing',
    status: 'Available',
    imageUrl: ''
  });

  const [editForm, setEditForm] = useState<Partial<Tool>>({
    name: '',
    category: 'Plumbing',
    imageUrl: ''
  });

  useEffect(() => {
    return onSnapshot(collection(db, 'tools'), (snap) => {
      setTools(snap.docs.map(doc => doc.data() as Tool));
    });
  }, []);

  const filteredTools = tools.filter(t => 
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.id.toLowerCase().includes(search.toLowerCase()) ||
    t.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddTool = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = generateId();
    const tool: Tool = {
      ...newTool as any,
      id,
      qrCodeData: `ASSET-${id}`,
      imageUrl: newTool.imageUrl || `https://images.unsplash.com/photo-1581242163695-19d0acfd486f?auto=format&fit=crop&q=80&w=600&h=450`,
    };
    await setDoc(doc(db, 'tools', id), tool);
    setIsAdding(false);
    setNewTool({ name: '', category: 'Plumbing', status: 'Available', imageUrl: '' });
  };

  const handleUpdateTool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTool) return;
    
    await updateDoc(doc(db, 'tools', editingTool.id), {
      name: editForm.name,
      category: editForm.category,
      imageUrl: editForm.imageUrl || editingTool.imageUrl
    });
    
    setEditingTool(null);
  };

  const startEditing = (tool: Tool) => {
    setEditingTool(tool);
    setEditForm({
      name: tool.name,
      category: tool.category,
      imageUrl: tool.imageUrl
    });
  };

  const toggleStatus = async (tool: Tool) => {
    const nextStatus: Tool['status'][] = ['Available', 'In Use', 'Lost', 'Maintenance'];
    const currentIndex = nextStatus.indexOf(tool.status);
    const newStatus = nextStatus[(currentIndex + 1) % nextStatus.length];
    await updateDoc(doc(db, 'tools', tool.id), { status: newStatus });
  };

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-secondary tracking-tight uppercase tracking-widest">Inventory Explorer</h1>
          <p className="text-slate-500 text-sm">Manage company assets and track deployment states</p>
        </div>
        {profile?.role === 'Admin' && (
          <button 
            onClick={() => setIsAdding(true)}
            className="bg-primary hover:bg-red-700 text-white px-4 py-2 rounded-xl flex items-center gap-2 transition-all font-bold text-sm shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Add Asset
          </button>
        )}
      </header>

      {/* Control Bar */}
      <div className="flex gap-4 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input 
            type="text"
            placeholder="Search by name, ID, or category..."
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Asset Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredTools.map((tool) => (
          <div key={tool.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden group hover:border-primary/20 transition-all flex flex-col">
            <div className="relative h-48 bg-slate-100 overflow-hidden">
              <img 
                src={tool.imageUrl} 
                alt={tool.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
              />
              <div className="absolute top-3 left-3">
                <span className={cn(
                  "px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm",
                  tool.status === 'Available' ? "bg-emerald-500 text-white" :
                  tool.status === 'In Use' ? "bg-blue-500 text-white" :
                  tool.status === 'Lost' ? "bg-rose-500 text-white" : "bg-amber-500 text-white"
                )}>
                  {tool.status}
                </span>
              </div>
              <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur p-1 rounded-lg">
                <QRCodeSVG value={tool.qrCodeData} size={40} />
              </div>
            </div>
            
            <div className="p-4 flex-1 flex flex-col">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="text-[10px] text-slate-400 font-mono font-bold mb-0.5 tracking-tight uppercase">#{tool.id}</p>
                  <h3 className="font-bold text-secondary leading-tight text-sm tracking-tight">{tool.name}</h3>
                </div>
                <div className="bg-slate-100 px-1.5 py-0.5 rounded text-[9px] font-extrabold text-slate-600 uppercase tracking-tighter">
                  {tool.category}
                </div>
              </div>

              <div className="mt-auto pt-3 flex items-center justify-between border-t border-slate-50">
                <div className="flex gap-1.5">
                  <button 
                    onClick={() => toggleStatus(tool)} 
                    className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                    title="Cycle Status"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                  <button onClick={() => startEditing(tool)} className="p-1.5 text-slate-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors">
                    <Edit3 className="w-4 h-4" />
                  </button>
                  {profile?.role === 'Admin' && (
                    <button 
                      onClick={() => deleteDoc(doc(db, 'tools', tool.id))}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                {tool.location && (
                  <div className="flex items-center gap-1 text-[9px] font-bold text-slate-400 uppercase">
                    <MapPin className="w-3 h-3" />
                    GPS Tracked
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Tool Modal */}
      {isAdding && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl animate-in fade-in zoom-in duration-200">
            <h2 className="text-2xl font-bold mb-6">Register New Asset</h2>
            <form onSubmit={handleAddTool} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Tool Name</label>
                <input 
                  required
                  type="text" 
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary"
                  value={newTool.name}
                  onChange={e => setNewTool({...newTool, name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Category</label>
                <select 
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary"
                  value={newTool.category}
                  onChange={e => setNewTool({...newTool, category: e.target.value as any})}
                >
                  {['Plumbing', 'Civils', 'Electrical', 'Mechanical', 'General'].map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Image URL (Optional)</label>
                <input 
                  type="url" 
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary"
                  value={newTool.imageUrl}
                  onChange={e => setNewTool({...newTool, imageUrl: e.target.value})}
                />
                <p className="text-[10px] text-slate-400 mt-1">Leave empty for a default equipment image</p>
              </div>
              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="flex-1 px-4 py-2 bg-slate-100 text-slate-600 rounded-xl font-semibold hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 px-4 py-2 bg-primary text-white rounded-xl font-semibold hover:bg-red-700 transition-colors"
                >
                  Create Asset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Tool Modal */}
      {editingTool && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl animate-in fade-in zoom-in duration-200">
            <h2 className="text-2xl font-bold mb-6">Edit Asset Details</h2>
            <form onSubmit={handleUpdateTool} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Tool Name</label>
                <input 
                  required
                  type="text" 
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary"
                  value={editForm.name}
                  onChange={e => setEditForm({...editForm, name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Category</label>
                <select 
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary"
                  value={editForm.category}
                  onChange={e => setEditForm({...editForm, category: e.target.value as any})}
                >
                  {['Plumbing', 'Civils', 'Electrical', 'Mechanical', 'General'].map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Image URL</label>
                <input 
                  type="url" 
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary"
                  value={editForm.imageUrl}
                  onChange={e => setEditForm({...editForm, imageUrl: e.target.value})}
                />
                <div className="mt-3 relative h-32 bg-slate-100 rounded-xl overflow-hidden border border-slate-200">
                  <img 
                    src={editForm.imageUrl || editingTool.imageUrl} 
                    alt="Preview" 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-black/50 text-white text-[10px] py-1 text-center font-bold uppercase tracking-widest">
                    Image Preview
                  </div>
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setEditingTool(null)}
                  className="flex-1 px-4 py-2 bg-slate-100 text-slate-600 rounded-xl font-semibold hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 px-4 py-2 bg-primary text-white rounded-xl font-semibold hover:bg-red-700 transition-colors"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
