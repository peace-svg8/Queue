import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { CheckCircle, Clock, Zap, Users, ArrowRight, ShieldCheck } from 'lucide-react';
import HeroGeometric from '../components/ui/modern-hero-section';

export default function LandingPage() {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="overflow-x-hidden">
      {/* Hero Section */}
      <HeroGeometric />

      {/* Features Section */}
      <section className="bg-slate-50 py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl mb-4">
              Built for Modern Experiences
            </h2>
            <p className="text-slate-600">Everything you need to manage time effectively.</p>
          </div>

          <motion.div 
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4"
          >
            {[
              { icon: Clock, title: "Live Tracking", desc: "Real-time updates on your position and estimated wait time.", color: "bg-blue-500" },
              { icon: Zap, title: "Instant Booking", desc: "Browse businesses and join queues with just one tap.", color: "bg-emerald-500" },
              { icon: ShieldCheck, title: "Secure Data", desc: "Your privacy is our priority with enterprise-grade security.", color: "bg-indigo-500" },
              { icon: Users, title: "Smart Analytics", desc: "Businesses get deep insights into peak hours and performance.", color: "bg-orange-500" },
            ].map((f, i) => (
              <motion.div key={i} variants={item} className="relative group">
                <div className="h-full rounded-3xl bg-white p-8 shadow-sm hover:shadow-xl transition-shadow border border-slate-100">
                  <div className={`mb-6 flex h-12 w-12 items-center justify-center rounded-2xl ${f.color} text-white shadow-lg`}>
                    <f.icon size={24} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">{f.title}</h3>
                  <p className="text-slate-600 leading-relaxed">{f.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="flex-1">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl mb-8">
                How It Works
              </h2>
              <div className="space-y-8">
                {[
                  { step: "01", title: "Find your business", desc: "Search for barbershops, clinics, or restaurants near you." },
                  { step: "02", title: "Join the queue", desc: "Select a service and get your virtual token instantly." },
                  { step: "03", title: "Arrive when called", desc: "Track your turn live and arrive exactly when it's your time." },
                ].map((s, i) => (
                  <div key={i} className="flex gap-6 items-start">
                    <span className="text-4xl font-bold text-blue-100 leading-none">{s.step}</span>
                    <div>
                      <h4 className="text-xl font-bold text-slate-900 mb-1">{s.title}</h4>
                      <p className="text-slate-600">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex-1 w-full max-w-md lg:max-w-none">
              <div className="aspect-[4/3] rounded-3xl bg-blue-600 shadow-2xl relative overflow-hidden group">
                 <div className="absolute inset-0 bg-gradient-to-tr from-blue-700 to-transparent"></div>
                 <div className="absolute inset-10 flex items-center justify-center">
                    <div className="bg-white rounded-2xl p-6 shadow-2xl w-full max-w-xs transform group-hover:scale-105 transition-transform duration-500">
                      <div className="flex justify-between items-center mb-6">
                        <span className="font-bold text-slate-900">Your Turn</span>
                        <span className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-xs font-bold">LIVE</span>
                      </div>
                      <div className="text-center mb-6">
                        <div className="text-5xl font-black text-blue-600 mb-1">#12</div>
                        <div className="text-slate-500 text-sm font-medium">Position in line</div>
                      </div>
                      <div className="space-y-2">
                         <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                           <div className="h-full w-2/3 bg-blue-500 rounded-full"></div>
                         </div>
                         <div className="text-xs text-slate-400 text-center uppercase tracking-widest font-bold">Almost there</div>
                      </div>
                    </div>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8 mb-12">
             <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
                  <Clock size={18} />
                </div>
                <span className="text-xl font-bold tracking-tight">QuickQueue</span>
             </div>
             <div className="flex gap-8 text-slate-400 text-sm font-medium">
               <a href="#" className="hover:text-white transition-colors">Privacy</a>
               <a href="#" className="hover:text-white transition-colors">Terms</a>
               <a href="#" className="hover:text-white transition-colors">Help</a>
               <a href="#" className="hover:text-white transition-colors">About</a>
             </div>
          </div>
          <div className="border-t border-slate-800 pt-8 text-center text-slate-500 text-sm">
            © 2026 QuickQueue Inc. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
