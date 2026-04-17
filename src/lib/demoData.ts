import { collection, doc, getDocs, writeBatch, query, limit } from 'firebase/firestore';
import { db, Tool, UserProfile, Transaction } from './firebase';
import { generateId } from './utils';

const CATEGORIES = ['Plumbing', 'Civils', 'Electrical', 'Mechanical', 'General'] as const;
const STATUSES = ['Available', 'In Use', 'Lost', 'Maintenance'] as const;

export async function seedDemoData() {
  const toolsSnap = await getDocs(query(collection(db, 'tools'), limit(1)));
  if (!toolsSnap.empty) return; // Already seeded

  const batch = writeBatch(db);

  // 1. Seed Tools
  const tools: Partial<Tool>[] = [
    { name: 'Pipe Wrench 24"', category: 'Plumbing', status: 'Available' },
    { name: 'Excavator Bucket', category: 'Civils', status: 'Available' },
    { name: 'Laser Level', category: 'General', status: 'In Use' },
    { name: 'Jackhammer', category: 'Civils', status: 'Lost' },
    { name: 'Soldering Iron', category: 'Electrical', status: 'Available' },
    { name: 'PVC Pipe Cutter', category: 'Plumbing', status: 'Available' },
    { name: 'Multimeter', category: 'Electrical', status: 'In Use' },
    { name: 'Angle Grinder', category: 'Mechanical', status: 'Available' },
    { name: 'Trench Shovel', category: 'Civils', status: 'Available' },
    { name: 'Hydro-Static Test Pump', category: 'Plumbing', status: 'Maintenance' },
    { name: 'Drain Snake', category: 'Plumbing', status: 'Available' },
    { name: 'Core Drill', category: 'Mechanical', status: 'In Use' },
    { name: 'Compaction Plate', category: 'Civils', status: 'Available' },
    { name: 'Impact Driver', category: 'Mechanical', status: 'Available' },
    { name: 'Spirit Level', category: 'General', status: 'Available' },
    { name: 'Crimping Tool', category: 'Electrical', status: 'Maintenance' },
    { name: 'Pipe Threading Machine', category: 'Plumbing', status: 'Available' },
    { name: 'Hilti Drill', category: 'Mechanical', status: 'In Use' },
    { name: 'Surveyor Transit', category: 'Civils', status: 'Available' },
    { name: 'Gas Leak Detector', category: 'Plumbing', status: 'Available' },
  ];

  tools.forEach((t) => {
    const id = generateId();
    const toolDoc: Tool = {
      ...t as any,
      id,
      qrCodeData: `ASSET-${id}`,
      imageUrl: `https://picsum.photos/seed/${id}/400/300`,
    };
    batch.set(doc(db, 'tools', id), toolDoc);
  });

  // 2. Seed Transactions (Simplified)
  const transactionTypes = ['check-out', 'check-in'] as const;
  for (let i = 0; i < 15; i++) {
    const id = generateId();
    const trans: Transaction = {
      id,
      toolId: tools[Math.floor(Math.random() * tools.length)].name!, // Just for mock
      userId: 'demo-user',
      userName: 'Demo Technician',
      type: transactionTypes[Math.floor(Math.random() * 2)],
      timestamp: new Date(Date.now() - Math.random() * 1000 * 60 * 60 * 24 * 7), // Last 7 days
      location: { lat: -26.2041 + Math.random() * 0.1, lng: 28.0473 + Math.random() * 0.1 } // Joburg area
    };
    batch.set(doc(db, 'transactions', id), trans);
  }

  await batch.commit();
}
