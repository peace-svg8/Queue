import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, doc, updateDoc, serverTimestamp, getDocs } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { User, CheckCircle2, ChevronRight, SkipForward, XCircle, Clock, AlertCircle, Phone, MessageSquare } from 'lucide-react';
import { format } from 'date-fns';

interface Booking {
  id: string;
  user_id: string;
  queue_number: number;
  status: 'pending' | 'active' | 'completed' | 'cancelled' | 'no-show';
  createdAt: any;
  user_name?: string;
  service_name?: string;
}

export default function QueueManager() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let unsubscribe: (() => void) | undefined;

    async function init() {
      try {
        const bSnap = await getDocs(query(collection(db, 'businesses'), where('owner_id', '==', user!.uid)));
        if (!bSnap.empty) {
          const bid = bSnap.docs[0].id;
          setBusinessId(bid);

          // Single where clause = no composite index needed.
          // We filter status client-side.
          const q = query(
            collection(db, 'bookings'),
            where('business_id', '==', bid)
          );

          unsubscribe = onSnapshot(q, (snapshot) => {
            const bList: Booking[] = snapshot.docs
              .map(d => ({ id: d.id, ...d.data() } as Booking))
              .filter(b => b.status === 'pending' || b.status === 'active');

            // Sort ascending by queue number on the client
            bList.sort((a, b) => a.queue_number - b.queue_number);

            setBookings(bList);
            setLoading(false);
          }, (error) => {
            console.error("Queue query failed:", error);
            setLoading(false);
          });
        } else {
          setLoading(false);
        }
      } catch (err) {
        console.error("Failed to init queue:", err);
        setLoading(false);
      }
    }

    init();

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [user]);

  const updateStatus = async (bookingId: string, newStatus: string) => {
    try {
      await updateDoc(doc(db, 'bookings', bookingId), {
        status: newStatus,
        updatedAt: serverTimestamp()
      });

      // If we called next or completed, update the business "currently_calling"
      if (newStatus === 'active' && businessId) {
        const callingBooking = bookings.find(b => b.id === bookingId);
        if (callingBooking) {
           await updateDoc(doc(db, 'businesses', businessId), {
             currently_calling: callingBooking.queue_number
           });
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const activeBooking = bookings.find(b => b.status === 'active');
  const pendingBookings = bookings.filter(b => b.status === 'pending');

  if (loading) return <div className="p-12 text-center text-slate-500 font-medium">Connecting to live queue...</div>;

  if (!businessId) return <div className="p-12 text-center text-rose-500 font-bold italic">No business profile found.</div>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
         <div>
            <h1 className="text-4xl font-black text-slate-900 mb-2 italic">Live Queue Manager</h1>
            <p className="text-slate-500 font-medium tracking-tight">Call customers and manage your workspace in real-time.</p>
         </div>
         <div className="flex gap-4">
            <div className="bg-white px-8 py-4 rounded-3xl border border-slate-100 shadow-sm text-center">
               <span className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Waiting</span>
               <span className="text-3xl font-black text-slate-900">{pendingBookings.length}</span>
            </div>
            <div className="bg-slate-900 px-8 py-4 rounded-3xl text-white shadow-xl text-center">
               <span className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Serving</span>
               <span className="text-3xl font-black text-blue-500">{activeBooking ? `#${activeBooking.queue_number}` : 'None'}</span>
            </div>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Active Customer */}
        <div className="lg:col-span-1">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 px-4 flex items-center gap-2">
            <div className="h-1.5 w-1.5 bg-blue-500 rounded-full animate-pulse"></div>
            Currently Serving
          </h2>
          <div className="bg-white rounded-[2.5rem] p-1 shadow-2xl border border-blue-50 relative overflow-hidden group">
             {activeBooking ? (
               <div className="p-8">
                  <div className="text-center mb-10">
                     <div className="text-7xl font-black text-blue-600 mb-2">#{activeBooking.queue_number}</div>
                     <span className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Live Token</span>
                  </div>
                  
                  <div className="space-y-6 mb-10">
                     <div className="flex items-center gap-4">
                        <div className="h-14 w-14 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400">
                           <User size={28} />
                        </div>
                        <div>
                           <h4 className="text-xl font-black text-slate-900 uppercase italic">Customer</h4>
                           <p className="text-sm font-medium text-slate-500">Service: {activeBooking.service_name || 'Standard'}</p>
                        </div>
                     </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-10">
                    <button className="flex flex-col items-center gap-2 p-4 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-all text-slate-400">
                       <Phone size={18} />
                       <span className="text-[10px] font-black uppercase">Call</span>
                    </button>
                    <button className="flex flex-col items-center gap-2 p-4 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-all text-slate-400">
                       <MessageSquare size={18} />
                       <span className="text-[10px] font-black uppercase">Chat</span>
                    </button>
                  </div>

                  <button 
                    onClick={() => updateStatus(activeBooking.id, 'completed')}
                    className="w-full flex items-center justify-center gap-2 bg-emerald-500 py-5 rounded-3xl font-black text-white shadow-xl shadow-emerald-100 hover:bg-emerald-600 transition-all active:scale-95 group"
                  >
                    <CheckCircle2 size={24} />
                    COMPLETE VISIT
                  </button>
               </div>
             ) : (
               <div className="p-12 text-center">
                  <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300">
                     <Users size={32} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-400 italic mb-4 uppercase tracking-tighter">Station Idle</h3>
                  {pendingBookings.length > 0 ? (
                    <button 
                      onClick={() => updateStatus(pendingBookings[0].id, 'active')}
                      className="w-full bg-blue-600 py-4 rounded-2xl font-black text-white hover:bg-blue-700 transition-all shadow-xl shadow-blue-100"
                    >
                      CALL NEXT TOKEN
                    </button>
                  ) : (
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest bg-slate-50 p-4 rounded-2xl border border-slate-100">Waiting for customers</p>
                  )}
               </div>
             )}
          </div>
        </div>

        {/* Pending Queue List */}
        <div className="lg:col-span-2">
           <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 px-4 flex items-center justify-between">
              Upcoming ({pendingBookings.length})
              <span className="text-[10px] font-medium normal-case flex items-center gap-1">
                 <Clock size={12} />
                 Live Sync Active
              </span>
           </h2>
           <div className="space-y-4">
              <AnimatePresence mode="popLayout">
                {pendingBookings.map((b, i) => (
                  <motion.div
                    layout
                    key={b.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: i * 0.05 }}
                    className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex items-center justify-between group hover:shadow-lg transition-all"
                  >
                    <div className="flex items-center gap-6">
                       <div className="h-16 w-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center text-2xl font-black italic">
                          #{b.queue_number}
                       </div>
                       <div>
                          <h4 className="text-lg font-black text-slate-900 group-hover:text-blue-600 transition-colors uppercase italic tracking-tight">Customer</h4>
                          <div className="flex items-center gap-3 mt-1">
                             <div className="flex items-center gap-1 text-slate-400 text-xs font-bold uppercase tracking-widest">
                                <Clock size={12} />
                                {b.createdAt ? format(b.createdAt.toDate(), 'hh:mm a') : '...'}
                             </div>
                             <div className="h-1 w-1 bg-slate-200 rounded-full"></div>
                             <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">General Service</span>
                          </div>
                       </div>
                    </div>
                    
                    <div className="flex gap-2">
                       <button 
                         onClick={() => updateStatus(b.id, 'no-show')}
                         className="p-3 text-slate-400 hover:text-orange-500 hover:bg-orange-50 rounded-2xl transition-all group/btn"
                         title="Mark as No-show"
                       >
                         <SkipForward size={22} className="group-hover/btn:scale-110 transition-transform" />
                       </button>
                       <button 
                         onClick={() => updateStatus(b.id, 'active')}
                         className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-2xl font-black text-sm hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-95"
                       >
                         CALL NOW
                         <ChevronRight size={18} />
                       </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {pendingBookings.length === 0 && (
                <div className="py-20 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
                  <div className="bg-slate-50 h-16 w-16 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                     <AlertCircle size={32} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-400 italic mb-2 uppercase tracking-tighter">Queue is empty</h3>
                  <p className="text-slate-400 text-xs font-medium">New customers will appear here automatically.</p>
                </div>
              )}
           </div>
        </div>
      </div>
    </div>
  );
}

function Users({ className, size }: { className?: string, size?: number }) {
  return (
    <svg className={className} width={size || 24} height={size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  );
}
