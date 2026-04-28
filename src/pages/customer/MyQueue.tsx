import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, doc, getDoc, updateDoc, serverTimestamp, orderBy, limit } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { Clock, AlertCircle, CheckCircle2, XCircle, MapPin, Phone, MessageSquare, Navigation, Users } from 'lucide-react';
import { format } from 'date-fns';

interface Booking {
  id: string;
  business_id: string;
  queue_number: number;
  status: 'pending' | 'active' | 'completed' | 'cancelled' | 'no-show';
  createdAt: any;
}

interface Business {
  id: string;
  name: string;
  address: string;
  currently_calling: number;
}

export default function MyQueue() {
  const { user } = useAuth();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    // Listen to latest pending/active booking
    const q = query(
      collection(db, 'bookings'),
      where('user_id', '==', user.uid),
      where('status', 'in', ['pending', 'active']),
      orderBy('createdAt', 'desc'),
      limit(1)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const b = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as Booking;
        setBooking(b);
        
        // Fetch business details
        getDoc(doc(db, 'businesses', b.business_id)).then(docSnap => {
          if (docSnap.exists()) {
            setBusiness({ id: docSnap.id, ...docSnap.data() } as Business);
          }
        });
      } else {
        setBooking(null);
        setBusiness(null);
      }
      setLoading(false);
    }, (error) => {
      console.error(error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Listen for business "currently_calling" updates if we have a booking
  useEffect(() => {
    if (!booking?.business_id) return;

    const unsubscribe = onSnapshot(doc(db, 'businesses', booking.business_id), (docSnap) => {
      if (docSnap.exists()) {
        setBusiness({ id: docSnap.id, ...docSnap.data() } as Business);
      }
    });

    return () => unsubscribe();
  }, [booking?.business_id]);

  const handleCancel = async () => {
    if (!booking) return;
    try {
      await updateDoc(doc(db, 'bookings', booking.id), {
        status: 'cancelled',
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="p-12 text-center text-slate-500 font-medium">Checking your status...</div>;

  if (!booking) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 text-center">
        <div className="bg-white rounded-[3rem] p-12 shadow-xl border border-slate-100 max-w-2xl mx-auto">
          <div className="bg-slate-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8 text-slate-400">
             <Clock size={40} />
          </div>
          <h2 className="text-3xl font-black text-slate-900 mb-4">No Active Bookings</h2>
          <p className="text-slate-500 mb-10 leading-relaxed">
            You don't have any pending queue entries. Browse businesses and join a queue to see it here live!
          </p>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => window.location.href = '/browse'}
            className="bg-blue-600 text-white font-black px-10 py-5 rounded-3xl shadow-xl shadow-blue-200 hover:bg-blue-700 transition-all text-xl"
          >
            Find Businesses
          </motion.button>
        </div>
      </div>
    );
  }

  const position = booking.queue_number - (business?.currently_calling || 0);
  const isSelected = booking.status === 'active';

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-8"
      >
        {/* Status Header */}
        <div className="bg-white rounded-[3rem] overflow-hidden shadow-2xl border border-slate-100 p-8 text-center relative">
          <div className="absolute top-6 right-6">
             <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
               isSelected ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-100 text-blue-600'
             }`}>
               {isSelected ? 'Your Turn!' : 'In Queue'}
             </div>
          </div>
          
          <div className="mt-8 mb-8">
            <h2 className="text-xl font-bold text-slate-400 uppercase tracking-[0.2em] mb-4">You are</h2>
            <div className={`text-8xl font-black mb-4 ${isSelected ? 'text-emerald-500' : 'text-blue-600'}`}>
              #{booking.queue_number}
            </div>
            {position > 0 ? (
               <div className="inline-flex items-center gap-2 bg-slate-50 border border-slate-100 px-6 py-3 rounded-2xl">
                 <Users className="text-blue-500" size={20} />
                 <span className="text-lg font-bold text-slate-700">{position} people ahead of you</span>
               </div>
            ) : isSelected ? (
               <motion.div 
                 animate={{ scale: [1, 1.05, 1] }} 
                 transition={{ repeat: Infinity, duration: 2 }}
                 className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-100 px-8 py-4 rounded-3xl"
               >
                 <CheckCircle2 className="text-emerald-500" size={24} />
                 <span className="text-xl font-black text-emerald-700 lowercase italic">Please proceed to counter</span>
               </motion.div>
            ) : (
               <span className="text-slate-400 font-bold uppercase tracking-widest">Calculating position...</span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-slate-50 pt-8">
             <div className="text-center p-4">
                <span className="block text-xs font-bold text-slate-400 uppercase mb-1">Time Joined</span>
                <span className="text-lg font-black text-slate-900">
                  {booking.createdAt ? format(booking.createdAt.toDate(), 'hh:mm a') : '...'}
                </span>
             </div>
             <div className="text-center p-4 border-l border-slate-50">
                <span className="block text-xs font-bold text-slate-400 uppercase mb-1">Est. wait</span>
                <span className="text-lg font-black text-slate-900">{position > 0 ? `${position * 10}m` : '0m'}</span>
             </div>
          </div>
        </div>

        {/* Business Info Card */}
        <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden group">
           <div className="absolute -right-20 -top-20 h-64 w-64 bg-blue-600/20 rounded-full blur-3xl group-hover:bg-blue-600/30 transition-colors"></div>
           
           <div className="relative z-10">
              <div className="flex justify-between items-start mb-10">
                 <div className="flex items-center gap-4">
                    <div className="h-16 w-16 bg-white/10 rounded-3xl flex items-center justify-center backdrop-blur-xl">
                       <Clock size={32} />
                    </div>
                    <div>
                       <h3 className="text-2xl font-black">{business?.name}</h3>
                       <p className="text-slate-400 font-medium flex items-center gap-1">
                         <MapPin size={14} />
                         {business?.address}
                       </p>
                    </div>
                 </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-4">
                 <button className="flex flex-col items-center gap-2 p-4 bg-white/5 rounded-3xl hover:bg-white/10 transition-all group">
                    <div className="h-12 w-12 bg-white/5 rounded-full flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
                      <Phone size={20} />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Call</span>
                 </button>
                 <button className="flex flex-col items-center gap-2 p-4 bg-white/5 rounded-3xl hover:bg-white/10 transition-all group">
                    <div className="h-12 w-12 bg-white/5 rounded-full flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
                      <MessageSquare size={20} />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Chat</span>
                 </button>
                 <button className="flex flex-col items-center gap-2 p-4 bg-white/5 rounded-3xl hover:bg-white/10 transition-all group">
                    <div className="h-12 w-12 bg-white/5 rounded-full flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
                      <Navigation size={20} />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Map</span>
                 </button>
              </div>
           </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4">
           <button 
             onClick={handleCancel}
             className="flex-1 group flex items-center justify-center gap-2 bg-white p-6 rounded-3xl border-2 border-slate-100 text-slate-500 font-black hover:border-rose-200 hover:text-rose-500 transition-all active:scale-95 shadow-sm"
           >
              <XCircle size={24} />
              Cancel Booking
           </button>
           <div className="flex-1 flex items-center gap-3 bg-blue-50/50 p-6 rounded-3xl border border-blue-100 text-blue-600 text-sm font-bold shadow-sm">
             <AlertCircle size={24} />
             Arrive at the location when your turn is almost ready.
           </div>
        </div>
      </motion.div>
    </div>
  );
}
