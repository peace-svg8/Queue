import { useState, useEffect } from 'react';
import { collection, query, getDocs, where } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { motion } from 'motion/react';
import { Search, MapPin, Star, Clock, Filter, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Business {
  id: string;
  name: string;
  category: string;
  address: string;
  logo_url: string;
  open_status: boolean;
}

export default function Browse() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('All');

  const categories = ['All', 'Barber', 'Salon', 'Clinic', 'Restaurant', 'Other'];

  useEffect(() => {
    async function fetchBusinesses() {
      setLoading(true);
      try {
        const q = query(collection(db, 'businesses'));
        const querySnapshot = await getDocs(q);
        const fetched: Business[] = [];
        querySnapshot.forEach((doc) => {
          fetched.push({ id: doc.id, ...doc.data() } as Business);
        });
        setBusinesses(fetched);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchBusinesses();
  }, []);

  const filtered = businesses.filter(b => {
    const matchesSearch = b.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          b.address.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = category === 'All' || b.category === category;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-12">
        <h1 className="text-3xl font-extrabold text-slate-900 mb-4">Discover Businesses</h1>
        <p className="text-slate-600">Find the best services near you and skip the physical line.</p>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row gap-6 mb-12">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input
            type="text"
            placeholder="Search by name or location..."
            className="w-full rounded-2xl border-none bg-white p-4 pl-12 shadow-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide md:overflow-visible md:pb-0">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`whitespace-nowrap px-6 py-3 rounded-2xl font-semibold text-sm transition-all ${
                category === cat 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' 
                  : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-80 w-full animate-pulse rounded-3xl bg-slate-200"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.length > 0 ? (
            filtered.map((b) => (
              <motion.div
                layout
                key={b.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="group relative"
              >
                <Link to={`/business/${b.id}`} className="block">
                  <div className="h-full rounded-3xl bg-white overflow-hidden shadow-sm hover:shadow-xl transition-all border border-slate-100 flex flex-col">
                    <div className="aspect-[16/9] bg-slate-100 relative overflow-hidden">
                      {b.logo_url ? (
                        <img src={b.logo_url} alt={b.name} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-slate-300">
                           <Clock size={48} strokeWidth={2.5} />
                        </div>
                      )}
                      <div className="absolute top-4 right-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm ${
                          b.open_status ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {b.open_status ? 'Open' : 'Closed'}
                        </span>
                      </div>
                    </div>
                    <div className="p-6 flex-1">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{b.name}</h3>
                        <div className="flex items-center gap-1 text-amber-500">
                          <Star size={16} fill="currentColor" />
                          <span className="text-sm font-bold text-slate-700">4.8</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-slate-500 text-sm mb-4">
                        <MapPin size={16} />
                        <span className="line-clamp-1">{b.address}</span>
                      </div>
                      <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{b.category}</span>
                        <div className="flex items-center gap-1 text-blue-600 font-bold text-sm">
                          View Queue
                          <ChevronRight size={16} />
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))
          ) : (
            <div className="col-span-full py-20 text-center">
               <div className="bg-slate-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                 <Search size={32} />
               </div>
               <h3 className="text-xl font-bold text-slate-900 mb-2">No businesses found</h3>
               <p className="text-slate-500">Try adjusting your search or filters.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
