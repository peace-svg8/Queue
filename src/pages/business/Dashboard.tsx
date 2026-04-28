import { useState, useEffect } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'motion/react';
import { Users, Clock, TrendingUp, CheckCircle2, Calendar, LayoutDashboard, Zap, ArrowUpRight, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { format, subDays, startOfHour, startOfDay } from 'date-fns';
import { useNavigate } from 'react-router-dom';

export default function BusinessDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [hasBusiness, setHasBusiness] = useState(true);
  const [stats, setStats] = useState({
    totalToday: 0,
    waiting: 0,
    completedToday: 0,
    avgWaitTime: 0
  });
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      if (!user) return;
      try {
        const bSnap = await getDocs(query(collection(db, 'businesses'), where('owner_id', '==', user.uid)));
        if (bSnap.empty) {
          setHasBusiness(false);
          setLoading(false);
          return;
        }
        const businessId = bSnap.docs[0].id;

        const today = startOfDay(new Date());

        // Single where = no composite index needed. Filter date client-side.
        const q = query(
          collection(db, 'bookings'),
          where('business_id', '==', businessId)
        );
        const snapshot = await getDocs(q);
        
        let completed = 0;
        let pending = 0;
        const hourCounts: Record<number, number> = {};

        snapshot.forEach(doc => {
          const data = doc.data();
          // Filter to only today's bookings client-side
          if (!data.createdAt) return;
          const createdAt = data.createdAt.toDate();
          if (createdAt < today) return;

          if (data.status === 'completed') completed++;
          if (data.status === 'pending') pending++;
          
          const hour = createdAt.getHours();
          hourCounts[hour] = (hourCounts[hour] || 0) + 1;
        });

        setStats({
          totalToday: snapshot.size,
          waiting: pending,
          completedToday: completed,
          avgWaitTime: 12 // Placeholder calc
        });

        // Prepare chart data (last 8 hours)
        const currentHour = new Date().getHours();
        const data = [];
        for (let i = 7; i >= 0; i--) {
          const h = (currentHour - i + 24) % 24;
          data.push({
            name: `${h}:00`,
            customers: hourCounts[h] || 0
          });
        }
        setChartData(data);

      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, [user]);

  if (loading) return <div className="p-12 text-center font-bold text-slate-500">Generating analytics...</div>;

  if (!hasBusiness) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center min-h-[calc(100vh-200px)]">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-xl"
          >
            <div className="bg-white rounded-[2.5rem] p-12 shadow-xl border border-slate-100 text-center">
              <div className="flex justify-center mb-6">
                <div className="h-16 w-16 flex items-center justify-center rounded-2xl bg-amber-50">
                  <AlertCircle className="text-amber-600" size={32} />
                </div>
              </div>
              <h2 className="text-3xl font-black text-slate-900 mb-3 italic">No Business Profile</h2>
              <p className="text-slate-500 mb-8 font-medium">You need to create a business profile first to access your dashboard and start accepting customers.</p>
              <button
                onClick={() => navigate('/business/settings')}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-lg shadow-blue-100 active:scale-[0.98]"
              >
                Create Business Profile
              </button>
              <p className="text-slate-400 text-sm mt-6 font-medium">Then add your services in the Services tab</p>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-12 flex flex-col md:flex-row items-center justify-between gap-6">
         <div>
            <h1 className="text-4xl font-black text-slate-900 mb-2 italic tracking-tight">Performance Insights</h1>
            <p className="text-slate-500 font-medium">Real-time business health and customer trends.</p>
         </div>
         <div className="flex items-center gap-2 bg-emerald-50 text-emerald-600 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-[0.1em] shadow-sm border border-emerald-100">
            <span className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse" />
            Live Analytics Active
         </div>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {[
          { label: "Today's Customers", value: stats.totalToday, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
          { label: "Currently Waiting", value: stats.waiting, icon: Clock, color: "text-orange-500", bg: "bg-orange-50" },
          { label: "Visits Completed", value: stats.completedToday, icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-50" },
          { label: "Avg Wait Time", value: `${stats.avgWaitTime}m`, icon: TrendingUp, color: "text-indigo-600", bg: "bg-indigo-50" },
        ].map((s, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={i} 
            className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100 group hover:shadow-xl hover:-translate-y-1 transition-all"
          >
            <div className={`mb-6 flex h-14 w-14 items-center justify-center rounded-2xl ${s.bg} ${s.color} shadow-inner`}>
              <s.icon size={28} />
            </div>
            <div className="text-4xl font-black text-slate-900 mb-1 italic">{s.value}</div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">{s.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white rounded-[3rem] p-10 shadow-sm border border-slate-100 relative overflow-hidden group">
           <div className="flex items-center justify-between mb-10">
              <div>
                 <h3 className="text-2xl font-black text-slate-900 italic tracking-tight">Busy Hours</h3>
                 <p className="text-slate-400 text-sm font-medium">Customer flow over the last 8 hours</p>
              </div>
              <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
                 <Calendar className="text-slate-400" size={20} />
              </div>
           </div>
           
           <div className="h-[400px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorCust" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 700 }}
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 700 }}
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '16px' }}
                    itemStyle={{ fontWeight: 800, color: '#1e293b' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="customers" 
                    stroke="#2563eb" 
                    strokeWidth={4} 
                    fillOpacity={1} 
                    fill="url(#colorCust)" 
                    animationDuration={2000}
                  />
                </AreaChart>
              </ResponsiveContainer>
           </div>
        </div>

        {/* Sidebar / Insights */}
        <div className="space-y-8">
           <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden group">
              <div className="absolute -top-10 -right-10 h-40 w-40 bg-blue-600 rounded-full blur-3xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
              <div className="relative z-10">
                 <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 mb-8 border border-white/5">
                   <Zap className="text-blue-400" size={24} />
                 </div>
                 <h3 className="text-2xl font-black italic mb-2 tracking-tight">Pro Insight</h3>
                 <p className="text-slate-400 text-sm font-medium leading-relaxed mb-8">
                    Your peak traffic occurs around <strong>{chartData.find((d, i, arr) => d.customers === Math.max(...arr.map(x => x.customers)))?.name || '14:00'}</strong>. Consider adding another staff member during this slot to reduce wait times.
                 </p>
                 <button className="flex items-center gap-2 text-blue-400 text-xs font-black uppercase tracking-widest hover:text-blue-300 transition-colors">
                    View More Tips
                    <ArrowUpRight size={16} />
                 </button>
              </div>
           </div>

           <div className="bg-white rounded-[3rem] p-10 shadow-sm border border-slate-100">
              <h3 className="text-xl font-black text-slate-900 italic mb-6 tracking-tight">Today's Goal</h3>
              <div className="space-y-6">
                 <div>
                    <div className="flex justify-between items-center mb-2">
                       <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Customer Satisfaction</span>
                       <span className="text-sm font-black text-slate-900">92%</span>
                    </div>
                    <div className="h-3 w-full bg-slate-50 rounded-full overflow-hidden border border-slate-100">
                       <motion.div 
                         initial={{ width: 0 }}
                         animate={{ width: '92%' }}
                         transition={{ duration: 1.5, delay: 0.5 }}
                         className="h-full bg-emerald-500 rounded-full shadow-lg shadow-emerald-100"
                       />
                    </div>
                 </div>
                 <div>
                    <div className="flex justify-between items-center mb-2">
                       <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Wait Time Target</span>
                       <span className="text-sm font-black text-slate-900">85%</span>
                    </div>
                    <div className="h-3 w-full bg-slate-50 rounded-full overflow-hidden border border-slate-100">
                       <motion.div 
                         initial={{ width: 0 }}
                         animate={{ width: '85%' }}
                         transition={{ duration: 1.5, delay: 0.7 }}
                         className="h-full bg-blue-500 rounded-full shadow-lg shadow-blue-100"
                       />
                    </div>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
