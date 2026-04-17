import { collection, doc, writeBatch, serverTimestamp, getDocs, query, limit } from 'firebase/firestore';
import { db, Tool } from './firebase';
import { generateId } from './utils';

const DEMO_TOOLS: Partial<Tool>[] = [
  // Plumbing
  { 
    name: 'Rothenberger Pipe Wrench 24"', 
    category: 'Plumbing', 
    status: 'Available',
    imageUrl: 'https://images.unsplash.com/photo-1581242163695-19d0acfd486f?auto=format&fit=crop&q=80&w=600&h=450'
  },
  { 
    name: 'Ridgid K-45 Sink Machine', 
    category: 'Plumbing', 
    status: 'In Use',
    imageUrl: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=80&w=600&h=450'
  },
  { 
    name: 'Hydro-Jetting Pump Unit', 
    category: 'Plumbing', 
    status: 'Available',
    imageUrl: 'https://images.unsplash.com/photo-1581094288338-2314dddb7903?auto=format&fit=crop&q=80&w=600&h=450'
  },
  { 
    name: 'Digital Manometer', 
    category: 'Plumbing', 
    status: 'Maintenance',
    imageUrl: 'https://images.unsplash.com/photo-1574630114093-6b3a9856a29d?auto=format&fit=crop&q=80&w=600&h=450'
  },
  { 
    name: 'Milwaukee Press Tool M18', 
    category: 'Plumbing', 
    status: 'Available',
    imageUrl: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&q=80&w=600&h=450'
  },
  
  // Civils
  { 
    name: 'JCB Mini Excavator 8018', 
    category: 'Civils', 
    status: 'In Use',
    imageUrl: 'https://images.unsplash.com/photo-1579412691525-2d7c5ed24b61?auto=format&fit=crop&q=80&w=600&h=450'
  },
  { 
    name: 'Bomag Plate Compactor', 
    category: 'Civils', 
    status: 'Available',
    imageUrl: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=600&h=450'
  },
  { 
    name: 'Belle Concrete Mixer', 
    category: 'Civils', 
    status: 'Available',
    imageUrl: 'https://images.unsplash.com/photo-1541888946425-d81bb19480c5?auto=format&fit=crop&q=80&w=600&h=450'
  },
  { 
    name: 'Spectra Precision Laser Level', 
    category: 'Civils', 
    status: 'Available',
    imageUrl: 'https://images.unsplash.com/photo-1581242163695-19d0acfd486f?auto=format&fit=crop&q=80&w=600&h=450'
  },
  { 
    name: 'Stihl TS420 Cut-off Saw', 
    category: 'Civils', 
    status: 'In Use',
    imageUrl: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&q=80&w=600&h=450'
  },
  
  // General
  { 
    name: 'Honda 5kVA Generator', 
    category: 'General', 
    status: 'Available',
    imageUrl: 'https://images.unsplash.com/photo-1574630114093-6b3a9856a29d?auto=format&fit=crop&q=80&w=600&h=450'
  },
  { 
    name: 'DeWalt 18V Hammer Drill', 
    category: 'General', 
    status: 'Available',
    imageUrl: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&q=80&w=600&h=450'
  },
  { 
    name: 'Werner 3m Step Ladder', 
    category: 'General', 
    status: 'Lost',
    imageUrl: 'https://images.unsplash.com/photo-1510127034890-ba27508e9f1c?auto=format&fit=crop&q=80&w=600&h=450'
  },
  { 
    name: 'Submersible Trash Pump', 
    category: 'General', 
    status: 'Available',
    imageUrl: 'https://images.unsplash.com/photo-1581094489561-82d80d289063?auto=format&fit=crop&q=80&w=600&h=450'
  },
  { 
    name: 'First Aid Site Station', 
    category: 'General', 
    status: 'Available',
    imageUrl: 'https://images.unsplash.com/photo-1584308972272-9e4e7685e80f?auto=format&fit=crop&q=80&w=600&h=450'
  },
];

export const seedDemoData = async (adminId: string, adminName: string) => {
  const toolsSnap = await getDocs(query(collection(db, 'tools'), limit(1)));
  if (!toolsSnap.empty) return;

  const batch = writeBatch(db);
  
  // 1. Clear existing tools (optional, but for demo we usually want a fresh start)
  // Note: For simplicity in this script we'll just add. 
  // In a real scenario we might query and delete, but here let's just add new ones.

  const toolIds: string[] = [];

  DEMO_TOOLS.forEach((toolData) => {
    const id = generateId();
    toolIds.push(id);
    const toolRef = doc(db, 'tools', id);
    const fullTool: Tool = {
      ...toolData as any,
      id,
      qrCodeData: `ASSET-${id}`,
      lastCheckedOutBy: toolData.status === 'In Use' ? adminId : null,
      lastCheckedOutAt: toolData.status === 'In Use' ? new Date().toISOString() : null,
    };
    if (!fullTool.imageUrl) {
      fullTool.imageUrl = `https://picsum.photos/seed/${id}/600/450`;
    }
    batch.set(toolRef, fullTool);
  });

  // 2. Add some dummy transactions
  const transCollection = collection(db, 'transactions');
  const types: ('check-out' | 'check-in')[] = ['check-out', 'check-in'];
  
  for (let i = 0; i < 10; i++) {
    const randomToolIndex = Math.floor(Math.random() * toolIds.length);
    const toolId = toolIds[randomToolIndex];
    const toolName = DEMO_TOOLS[randomToolIndex].name;
    const type = types[Math.floor(Math.random() * types.length)];
    const transRef = doc(transCollection);
    
    batch.set(transRef, {
      id: transRef.id,
      toolId: toolName,
      userId: adminId,
      userName: adminName,
      type: type,
      timestamp: serverTimestamp(),
      location: { lat: -26.2041 + (Math.random() * 0.1), lng: 28.0473 + (Math.random() * 0.1) }
    });
  }

  await batch.commit();
};
