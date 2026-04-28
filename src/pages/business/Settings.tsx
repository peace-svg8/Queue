import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, query, collection, where, getDocs, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Save, Store, MapPin, Tag, Image as ImageIcon, Loader2, CheckCircle2 } from 'lucide-react';

export default function BusinessSettings() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [businessId, setBusinessId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    category: 'Other',
    address: '',
    logo_url: '',
    open_status: true
  });

  const categories = ['Barber', 'Salon', 'Clinic', 'Restaurant', 'Other'];

  useEffect(() => {
    async function loadBusiness() {
      if (!user) return;
      
      const q = query(collection(db, 'businesses'), where('owner_id', '==', user.uid));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const bDoc = querySnapshot.docs[0];
        setBusinessId(bDoc.id);
        const data = bDoc.data();
        setFormData({
          name: data.name || '',
          category: data.category || 'Other',
          address: data.address || '',
          logo_url: data.logo_url || '',
          open_status: data.open_status ?? true
        });
      }
      setLoading(false);
    }
    loadBusiness();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setSaved(false);

    try {
      const data = {
        ...formData,
        owner_id: user.uid,
        updatedAt: serverTimestamp()
      };

      if (businessId) {
        await updateDoc(doc(db, 'businesses', businessId), data);
      } else {
        const newDocRef = doc(collection(db, 'businesses'));
        await setDoc(newDocRef, {
          ...data,
          current_queue_number: 0,
          currently_calling: 0,
          createdAt: serverTimestamp()
        });
        setBusinessId(newDocRef.id);
      }
      setSaved(true);
      // Navigate to services page after 1 second to show the success message
      setTimeout(() => navigate('/business/services'), 1000);
    } catch (err) {
      console.error(err);
      setSaving(false);
    }
  };

  if (loading) return <div className="p-12 text-center">Loading settings...</div>;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-12">
         <h1 className="text-4xl font-black text-slate-900 mb-2 italic">Business Settings</h1>
         <p className="text-slate-500 font-medium">Manage your storefront and operational status.</p>
      </div>

      <motion.form 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        onSubmit={handleSubmit} 
        className="space-y-8"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           {/* General Info */}
           <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100 space-y-6">
              <div className="flex items-center gap-3 text-blue-600 mb-2">
                 <Store size={24} />
                 <h3 className="text-xl font-bold italic tracking-tight">Main Details</h3>
              </div>
              
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Business Name</label>
                <input
                  required
                  type="text"
                  className="w-full rounded-2xl bg-slate-50 border-none p-4 text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="e.g. Sharp Cuts Barber"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Category</label>
                <div className="grid grid-cols-2 gap-2">
                   {categories.map(cat => (
                     <button
                        key={cat}
                        type="button"
                        onClick={() => setFormData({...formData, category: cat})}
                        className={`p-3 rounded-xl text-xs font-bold border-2 transition-all ${
                           formData.category === cat 
                             ? 'border-blue-600 bg-blue-50 text-blue-600' 
                             : 'border-slate-50 bg-slate-50 text-slate-400 hover:border-slate-200'
                        }`}
                     >
                        {cat}
                     </button>
                   ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Logo URL</label>
                <div className="flex gap-2">
                  <div className="flex-1 relative">
                    <ImageIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                      type="url"
                      className="w-full rounded-2xl bg-slate-50 border-none p-4 pl-12 text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      placeholder="https://example.com/logo.png"
                      value={formData.logo_url}
                      onChange={e => setFormData({...formData, logo_url: e.target.value})}
                    />
                  </div>
                </div>
              </div>
           </div>

           {/* Location & Status */}
           <div className="space-y-8">
              <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100 space-y-6">
                <div className="flex items-center gap-3 text-blue-600 mb-2">
                   <MapPin size={24} />
                   <h3 className="text-xl font-bold italic tracking-tight">Location</h3>
                </div>
                
                <div>
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Address</label>
                  <textarea
                    required
                    rows={3}
                    className="w-full rounded-2xl bg-slate-50 border-none p-4 text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none"
                    placeholder="123 Startup Avenue, Tech City"
                    value={formData.address}
                    onChange={e => setFormData({...formData, address: e.target.value})}
                  />
                </div>
              </div>

              <div className="bg-slate-900 rounded-[2.5rem] p-8 shadow-2xl text-white">
                 <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-bold italic mb-1 tracking-tight">Operational Status</h3>
                      <p className="text-slate-500 text-sm font-medium">Control queue intake</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFormData({...formData, open_status: !formData.open_status})}
                      className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors focus:outline-none ${
                        formData.open_status ? 'bg-emerald-500' : 'bg-slate-700'
                      }`}
                    >
                      <span className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                        formData.open_status ? 'translate-x-7' : 'translate-x-1'
                      }`} />
                    </button>
                 </div>
              </div>
           </div>
        </div>

        <div className="flex justify-end pt-4">
           <button
             disabled={saving}
             type="submit"
             className="flex items-center gap-2 rounded-2xl bg-blue-600 px-10 py-5 text-lg font-black text-white shadow-xl shadow-blue-200 hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed group"
           >
              {saving ? (
                <Loader2 className="animate-spin text-white" />
              ) : saved ? (
                <>
                  <CheckCircle2 size={24} />
                  Changes Saved
                </>
              ) : (
                <>
                  <Save size={24} />
                  Save Business Profile
                </>
              )}
           </button>
        </div>
      </motion.form>
    </div>
  );
}
