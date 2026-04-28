import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'motion/react';
import { Search, Clock, MapPin, ChevronRight, Star, History, LayoutDashboard, Zap, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';

interface Booking {
  id: string;
  business_id: string;
  queue_number: number;
  status: string;
  createdAt: any;
  business_name?: string;
}

interface Business {
  id: string;
  name: string;
  category: string;
  logo_url: string;
}

export default function CustomerDashboard() {
  const { user, profile } = useAuth();
  const [activeBooking, setActiveBooking] = useState<Booking | null>(null);
  const [history, setHistory] = useState<Booking[]>([]);
  const [nearby, setNearby] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    // 1. Listen to active bookings
    const qActive = query(
      collection(db, 'bookings'),
      where('user_id', '==', user.uid),
      where('status', 'in', ['pending', 'active']),
      orderBy('createdAt', 'desc'),
      limit(1)
    );

    const unsubActive = onSnapshot(qActive, async (snap) => {
      if (!snap.empty) {
        const b = { id: snap.docs[0].id, ...snap.docs[0].data() } as Booking;
        // Fetch business name
        const bDoc = await getDocs(query(collection(db, 'businesses'), where('__name__', '==', b.business_id)));
        if (!bDoc.empty) b.business_name = bDoc.docs[0].data().name;
        setActiveBooking(b);
      } else {
        setActiveBooking(null);
      }
      setLoading(false);
    }, (error) => {
      console.error("Active bookings query failed:", error);
      setLoading(false);
    });

    // 2. Fetch history
    const qHistory = query(
      collection(db, 'bookings'),
      where('user_id', '==', user.uid),
      where('status', 'in', ['completed', 'cancelled', 'no-show']),
      orderBy('createdAt', 'desc'),
      limit(5)
    );
    getDocs(qHistory).then(async (snap) => {
      const hList: Booking[] = [];
      for (const d of snap.docs) {
        const data = d.data() as Booking;
        hList.push({ id: d.id, ...data });
      }
      setHistory(hList);
    }).catch((error) => {
      console.error("History query failed:", error);
    });

    // 3. Fetch businesses for "Nearby/Discover"
    getDocs(query(collection(db, 'businesses'), limit(3))).then(snap => {
      const bList: Business[] = [];
      snap.forEach(d => bList.push({ id: d.id, ...d.data() } as Business));
      setNearby(bList);
    });

    return () => unsubActive();
  }, [user]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-12">
         <h1 className="text-4xl font-black text-slate-900 mb-2 italic tracking-tight">
            Hello, {profile?.full_name?.split(' ')[0] || 'User'}!
         </h1>
         <p className="text-slate-500 font-medium tracking-tight italic">Ready to skip some lines today?</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-12">
          
          {/* Active Booking Hero */}
          <section>
             <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 px-4">Live Status</h2>
             {activeBooking ? (
               <Link to="/my-queue" className="block group">
                 <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden transition-all hover:scale-[1.01] active:scale-[0.99] border-2 border-transparent hover:border-blue-500/50">
                    <div className="absolute top-0 right-0 p-8">
                       <motion.div 
                         animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }} 
                         transition={{ repeat: Infinity, duration: 2 }}
                         className="h-3 w-3 bg-blue-500 rounded-full"
                       />
                    </div>
                    <div className="relative z-10">
                       <div className="flex items-center gap-2 mb-8">
                          <span className="bg-blue-600 px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl shadow-blue-900/50">Active Queue</span>
                       </div>
                       <div className="flex flex-col md:flex-row justify-between items-end gap-8">
                          <div>
                             <h3 className="text-4xl font-black italic tracking-tighter mb-2 group-hover:text-blue-400 transition-colors uppercase">{activeBooking.business_name || 'Loading...'}</h3>
                             <p className="text-slate-400 font-medium flex items-center gap-1">
                                <Clock size={16} />
                                Joined at {activeBooking.createdAt ? format(activeBooking.createdAt.toDate(), 'hh:mm a') : '...'}
                             </p>
                          </div>
                          <div className="text-right">
                             <div className="text-6xl font-black text-blue-500 mb-1">#{activeBooking.queue_number}</div>
                             <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Your Position</span>
                          </div>
                       </div>
                    </div>
                    <div className="mt-10 pt-8 border-t border-white/5 flex items-center justify-between">
                       <span className="text-sm font-bold text-slate-500">Tap to view live updates</span>
                       <ChevronRight className="text-blue-500" />
                    </div>
                 </div>
               </Link>
             ) : (
               <div className="bg-white rounded-[3rem] p-12 text-center border-2 border-dashed border-slate-100 shadow-sm">
                  <div className="bg-slate-50 h-20 w-20 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300">
                    <Zap size={32} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-400 italic mb-6">No active queues</h3>
                  <Link to="/browse" className="bg-blue-600 text-white font-black px-10 py-5 rounded-3xl shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all text-lg inline-block">
                    Browse Businesses
                  </Link>
               </div>
             )}
          </section>

          {/* Discover Section */}
          <section>
             <div className="flex items-center justify-between mb-8 px-4">
                <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest">Discover Nearby</h2>
                <Link to="/browse" className="text-sm font-black text-blue-600 hover:underline flex items-center gap-1">
                   See all
                   <ChevronRight size={16} />
                </Link>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {nearby.map(b => (
                  <Link key={b.id} to={`/business/${b.id}`} className="group">
                    <div className="bg-white rounded-[2.5rem] p-6 shadow-sm border border-slate-100 transition-all group-hover:shadow-xl group-hover:-translate-y-1">
                       <div className="h-32 w-full bg-slate-50 rounded-2xl mb-4 overflow-hidden relative border border-slate-100">
                          {b.logo_url ? (
                             <img src={b.logo_url} className="h-full w-full object-cover" alt="" />
                          ) : (
                             <div className="h-full w-full flex items-center justify-center text-slate-200"><MapPin size={32} /></div>
                          )}
                          <div className="absolute bottom-2 right-2 flex gap-1">
                             <div className="bg-white/90 backdrop-blur-sm p-1.5 rounded-lg text-amber-500 shadow-sm"><Star size={14} fill="currentColor" /></div>
                          </div>
                       </div>
                       <h4 className="text-lg font-black text-slate-900 group-hover:text-blue-600 transition-colors italic tracking-tight">{b.name}</h4>
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{b.category}</span>
                    </div>
                  </Link>
                ))}
             </div>
          </section>
        </div>

        {/* Sidebar - History */}
        <div className="lg:col-span-1">
           <section>
              <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 px-4 flex items-center gap-2">
                 <History size={16} />
                 Recent History
              </h2>
              <div className="bg-white rounded-[3rem] p-8 shadow-sm border border-slate-100 max-h-[600px] overflow-y-auto space-y-6">
                 {history.length > 0 ? history.map(h => (
                   <div key={h.id} className="flex items-center justify-between group">
                      <div className="flex items-center gap-4">
                         <div className={`h-12 w-12 rounded-2xl flex items-center justify-center ${
                           h.status === 'completed' ? 'bg-emerald-50 text-emerald-500' : 'bg-slate-50 text-slate-400'
                         }`}>
                           {h.status === 'completed' ? <CheckCircle2 size={24} /> : <Clock size={20} />}
                         </div>
                         <div>
                            <h5 className="font-bold text-slate-800 text-sm group-hover:text-blue-600 transition-colors uppercase tracking-tight line-clamp-1">Customer visit</h5>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                               {h.createdAt ? format(h.createdAt.toDate(), 'MMM dd, hh:mm a') : '...'}
                            </p>
                         </div>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                        h.status === 'completed' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-500'
                      }`}>
                         {h.status}
                      </div>
                   </div>
                 )) : (
                   <p className="text-center text-slate-400 text-sm font-medium italic py-10">No past bookings yet.</p>
                 )}
              </div>
           </section>
        </div>
      </div>
    </div>
  );
}
