import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, getDocs, addDoc, updateDoc, increment, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase';
import { motion, AnimatePresence } from 'motion/react';
import { Clock, MapPin, Users, Heart, Share2, Info, ChevronRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface Business {
  id: string;
  name: string;
  category: string;
  address: string;
  logo_url: string;
  open_status: boolean;
  current_queue_number: number;
}

interface Service {
  id: string;
  name: string;
  duration: number;
  price: number;
}

export default function BusinessDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [business, setBusiness] = useState<Business | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    async function fetchData() {
      if (!id) return;
      try {
        const bDoc = await getDoc(doc(db, 'businesses', id));
        if (bDoc.exists()) {
          setBusiness({ id: bDoc.id, ...bDoc.data() } as Business);
        }

        const sSnap = await getDocs(collection(db, 'businesses', id, 'services'));
        const sList: Service[] = [];
        sSnap.forEach(doc => sList.push({ id: doc.id, ...doc.data() } as Service));
        setServices(sList);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  const handleJoinQueue = async () => {
    if (!user || !id || !business || !selectedService) return;
    setJoining(true);
    try {
      const nextNum = (business.current_queue_number || 0) + 1;
      
      // 1. Increment queue number in business doc
      await updateDoc(doc(db, 'businesses', id), {
        current_queue_number: increment(1)
      });

      // 2. Create booking
      await addDoc(collection(db, 'bookings'), {
        user_id: user.uid,
        business_id: id,
        service_id: selectedService,
        queue_number: nextNum,
        status: 'pending',
        createdAt: serverTimestamp()
      });

      setSuccess(true);
      setTimeout(() => navigate('/my-queue'), 2000);
    } catch (err) {
      console.error(err);
    } finally {
      setJoining(false);
    }
  };

  if (loading) return <div className="p-12 text-center">Loading...</div>;
  if (!business) return <div className="p-12 text-center text-rose-500 font-bold">Business not found.</div>;

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Header Image Area */}
      <div className="h-64 bg-blue-600 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
        {business.logo_url && (
            <img src={business.logo_url} className="w-full h-full object-cover opacity-60" alt="" />
        )}
        <div className="absolute bottom-8 left-0 right-0">
           <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="flex items-center gap-6">
                <div className="h-24 w-24 rounded-3xl bg-white p-1 shadow-2xl overflow-hidden hidden sm:block">
                   <div className="h-full w-full rounded-[1.25rem] bg-blue-50 flex items-center justify-center text-blue-600">
                     <Clock size={40} />
                   </div>
                </div>
                <div>
                   <h1 className="text-4xl font-black text-white mb-2">{business.name}</h1>
                   <div className="flex flex-wrap items-center gap-4 text-white/90 text-sm">
                      <span className="flex items-center gap-1">
                        <MapPin size={16} />
                        {business.address}
                      </span>
                      <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest">
                        {business.category}
                      </span>
                   </div>
                </div>
              </div>
              <div className="flex gap-2">
                 <button className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition-all">
                    <Heart size={20} />
                 </button>
                 <button className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition-all">
                    <Share2 size={20} />
                 </button>
              </div>
           </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-12">
            
            {/* Services Section */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-slate-900">Available Services</h2>
                <span className="text-sm font-medium text-slate-400">{services.length} items</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {services.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSelectedService(s.id)}
                    className={`flex flex-col p-6 rounded-3xl border-2 text-left transition-all group ${
                      selectedService === s.id 
                        ? 'border-blue-600 bg-blue-50/50 shadow-xl shadow-blue-100' 
                        : 'border-white bg-white hover:border-slate-200'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <span className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors uppercase tracking-tight line-clamp-1">{s.name}</span>
                      <div className="flex items-center gap-1 text-slate-400 font-medium">
                        <Clock size={16} />
                        <span className="text-sm">{s.duration}m</span>
                      </div>
                    </div>
                    <div className="mt-auto flex items-center justify-between">
                       <span className="text-2xl font-black text-slate-900">${s.price}</span>
                       <div className={`h-6 w-6 rounded-full border-2 flex items-center justify-center transition-all ${
                         selectedService === s.id ? 'bg-blue-600 border-blue-600' : 'border-slate-200'
                       }`}>
                         {selectedService === s.id && <CheckCircle2 size={14} className="text-white" />}
                       </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* About / Info */}
            <section className="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                   <Info className="text-blue-500" />
                   Business Information
                </h3>
                <p className="text-slate-600 leading-relaxed mb-6">
                   Welcome to {business.name}, we provide top-tier {business.category.toLowerCase()} services with a focus on quality and customer satisfaction. Join our live queue to save your spot and arrive when you're called.
                </p>
                <div className="grid grid-cols-2 gap-4">
                   <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                      <span className="block text-xs font-bold text-slate-400 uppercase mb-1">Open Hours</span>
                      <span className="text-sm font-bold text-slate-700">09:00 AM - 08:00 PM</span>
                   </div>
                   <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                      <span className="block text-xs font-bold text-slate-400 uppercase mb-1">Queue Status</span>
                      <span className="text-sm font-bold text-emerald-600">Active</span>
                   </div>
                </div>
            </section>
          </div>

          {/* Sidebar - Join Queue Card */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-[2.5rem] bg-slate-900 p-1 shadow-2xl overflow-hidden group">
               <div className="bg-slate-900 p-8 pt-10 text-white rounded-[2.25rem]">
                  <div className="text-center mb-8">
                     <div className="inline-flex h-20 w-20 items-center justify-center rounded-3xl bg-blue-600 text-white mb-4 shadow-xl shadow-blue-900/40 relative">
                        <Users size={32} />
                        <motion.div 
                          animate={{ scale: [1, 1.2, 1] }} 
                          transition={{ repeat: Infinity, duration: 2 }} 
                          className="absolute -top-1 -right-1 h-4 w-4 bg-emerald-500 rounded-full border-2 border-slate-900" 
                        />
                     </div>
                     <h3 className="text-2xl font-bold mb-1">Queue Overview</h3>
                     <p className="text-slate-400 text-sm">Join the live waiting list</p>
                  </div>

                  <div className="space-y-6 mb-10">
                     <div className="flex justify-between items-center pb-4 border-b border-white/10">
                        <span className="text-slate-400 font-medium">People Waiting</span>
                        <span className="text-2xl font-black text-white">{business.current_queue_number || 0}</span>
                     </div>
                     <div className="flex justify-between items-center pb-4 border-b border-white/10">
                        <span className="text-slate-400 font-medium">Est. Wait Time</span>
                        <span className="text-2xl font-black text-white">~{(business.current_queue_number || 0) * 15}m</span>
                     </div>
                  </div>

                  {!business.open_status ? (
                     <div className="flex items-center gap-3 p-4 bg-orange-500/10 border border-orange-500/20 rounded-2xl text-orange-400 text-sm font-medium">
                        <AlertCircle size={20} />
                        Business is currently closed
                     </div>
                  ) : (
                    <div className="space-y-4">
                      {success ? (
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.9 }} 
                          animate={{ opacity: 1, scale: 1 }}
                          className="flex flex-col items-center gap-2 p-6 bg-emerald-500 rounded-2xl text-white font-bold"
                        >
                          <CheckCircle2 size={32} />
                          Successfully Joined!
                        </motion.div>
                      ) : (
                        <>
                          <button
                            disabled={joining || !selectedService}
                            onClick={handleJoinQueue}
                            className={`w-full group flex items-center justify-center gap-2 py-5 rounded-2xl font-black text-lg transition-all active:scale-95 ${
                              selectedService 
                                ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-xl shadow-blue-900/50' 
                                : 'bg-white/5 text-white/20 cursor-not-allowed'
                            }`}
                          >
                            {joining ? <Loader2 className="animate-spin" /> : 'Join Queue Now'}
                            {!joining && selectedService && <ChevronRight className="group-hover:translate-x-1 transition-transform" />}
                          </button>
                          {!selectedService && (
                            <p className="text-center text-xs font-bold text-slate-500 uppercase tracking-widest">Select a service to join</p>
                          )}
                        </>
                      )}
                    </div>
                  )}

                  <div className="mt-8 pt-8 border-t border-white/5 text-center">
                     <p className="text-[10px] uppercase tracking-[0.2em] font-black text-slate-600">Powered by QuickQueue</p>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Loader2({ className }: { className?: string }) {
  return (
    <svg className={`animate-spin ${className}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
    </svg>
  );
}
