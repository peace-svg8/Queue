import { useState, useEffect } from 'react';
import { collection, query, getDocs, addDoc, deleteDoc, doc, updateDoc, where } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash2, Edit3, Clock, DollarSign, Tag, X, Loader2, PlusCircle } from 'lucide-react';

interface Service {
  id: string;
  name: string;
  duration: number;
  price: number;
}

export default function ServicesManager() {
  const { user } = useAuth();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [formData, setFormData] = useState({ name: '', duration: 30, price: 0 });

  useEffect(() => {
    async function loadData() {
      if (!user) return;
      const bSnap = await getDocs(query(collection(db, 'businesses'), where('owner_id', '==', user.uid)));
      if (!bSnap.empty) {
        const bid = bSnap.docs[0].id;
        setBusinessId(bid);
        const sSnap = await getDocs(collection(db, 'businesses', bid, 'services'));
        const sList: Service[] = [];
        sSnap.forEach(doc => sList.push({ id: doc.id, ...doc.data() } as Service));
        setServices(sList);
      }
      setLoading(false);
    }
    loadData();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessId) return;

    try {
      if (editingService) {
        await updateDoc(doc(db, 'businesses', businessId, 'services', editingService.id), formData);
        setServices(services.map(s => s.id === editingService.id ? { ...s, ...formData } : s));
      } else {
        const docRef = await addDoc(collection(db, 'businesses', businessId, 'services'), formData);
        setServices([...services, { id: docRef.id, ...formData }]);
      }
      closeModal();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (sid: string) => {
    if (!businessId || !confirm('Are you sure you want to delete this service?')) return;
    try {
      await deleteDoc(doc(db, 'businesses', businessId, 'services', sid));
      setServices(services.filter(s => s.id !== sid));
    } catch (err) {
      console.error(err);
    }
  };

  const openModal = (s?: Service) => {
    if (s) {
      setEditingService(s);
      setFormData({ name: s.name, duration: s.duration, price: s.price });
    } else {
      setEditingService(null);
      setFormData({ name: '', duration: 30, price: 0 });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingService(null);
  };

  if (loading) return <div className="p-12 text-center text-slate-500 font-medium">Loading services...</div>;

  if (!businessId) return (
     <div className="p-12 text-center bg-slate-50 min-h-[calc(100vh-64px)]">
        <div className="bg-white rounded-[2rem] p-12 max-w-xl mx-auto border border-slate-100 shadow-sm">
           <h2 className="text-2xl font-black text-rose-500 mb-4">No Business Profile Found</h2>
           <p className="text-slate-500 mb-8 font-medium italic">Please complete your business settings first to start adding services.</p>
           <button onClick={() => window.location.href='/business/settings'} className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100">
             Go to Settings
           </button>
        </div>
     </div>
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-12">
        <div>
           <h1 className="text-4xl font-black text-slate-900 mb-2 italic">Service Menu</h1>
           <p className="text-slate-500 font-medium tracking-tight">List and manage services your customers can book.</p>
        </div>
        <button
          onClick={() => openModal()}
          className="flex items-center justify-center gap-2 rounded-2xl bg-slate-900 border-2 border-slate-900 px-6 py-4 text-sm font-black text-white hover:bg-slate-800 transition-all shadow-xl active:scale-95"
        >
          <PlusCircle size={20} />
          ADD NEW SERVICE
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {services.map((s) => (
            <motion.div
              layout
              key={s.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100 group hover:shadow-xl hover:-translate-y-1 transition-all"
            >
              <div className="flex justify-between items-start mb-6">
                 <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                   <Tag size={20} />
                 </div>
                 <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openModal(s)} className="p-2.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-blue-600 transition-all">
                      <Edit3 size={18} />
                    </button>
                    <button onClick={() => handleDelete(s.id)} className="p-2.5 rounded-xl hover:bg-rose-50 text-slate-400 hover:text-rose-500 transition-all">
                      <Trash2 size={18} />
                    </button>
                 </div>
              </div>
              
              <h3 className="text-xl font-black text-slate-900 mb-1 group-hover:text-blue-600 transition-colors uppercase tracking-tight">{s.name}</h3>
              
              <div className="flex items-center gap-4 text-slate-400 font-bold text-xs uppercase tracking-widest mt-4">
                 <div className="flex items-center gap-1.5">
                    <Clock size={14} className="text-blue-500" />
                    {s.duration} min
                 </div>
                 <div className="h-1 w-1 rounded-full bg-slate-100"></div>
                 <div className="flex items-center gap-1.5 text-slate-900">
                    <span className="text-xs font-bold text-slate-400">$</span>
                    {s.price}
                 </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {services.length === 0 && (
         <div className="text-center py-20 bg-white rounded-[3rem] border-2 border-dashed border-slate-100 mt-8">
            <div className="text-slate-300 mb-4 flex justify-center"><Tag size={48} /></div>
            <h3 className="text-xl font-bold text-slate-400 italic">No services listed yet</h3>
         </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md rounded-[2.5rem] bg-white p-8 shadow-2xl border border-white"
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-black italic">{editingService ? 'Edit Service' : 'Add Service'}</h2>
              <button onClick={closeModal} className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 transition-all"><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Service Name</label>
                <input
                  required
                  type="text"
                  className="w-full rounded-2xl bg-slate-50 border-none p-4 text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Duration (min)</label>
                  <input
                    required
                    type="number"
                    className="w-full rounded-2xl bg-slate-50 border-none p-4 text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.duration}
                    onChange={e => setFormData({...formData, duration: parseInt(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Price ($)</label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    className="w-full rounded-2xl bg-slate-50 border-none p-4 text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.price}
                    onChange={e => setFormData({...formData, price: parseFloat(e.target.value)})}
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95"
              >
                {editingService ? 'Update Service' : 'Create Service'}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
