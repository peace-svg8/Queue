import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../../lib/firebase';
import { motion } from 'motion/react';
import { Mail, Lock, User, Briefcase, ArrowRight, Loader2, Eye, EyeOff } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Signup() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<'customer' | 'business_owner'>((searchParams.get('role') as any) || 'customer');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      console.time('signup-total');

      console.time('auth-create');
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      console.timeEnd('auth-create');

      const user = userCredential.user;

      // Create user profile in Firestore
      console.time('firestore-set');
      await setDoc(doc(db, 'users', user.uid), {
        full_name: fullName,
        email: email,
        role: role,
        createdAt: new Date().toISOString(),
      });
      console.timeEnd('firestore-set');

      console.timeEnd('signup-total');

      // Log timings to console as well
      console.log('Signup completed for', email, 'uid=', user.uid);

      navigate(role === 'business_owner' ? '/business/dashboard' : '/dashboard');
    } catch (err: any) {
      console.error('Signup error:', err);
      setError(err.message || 'An error occurred during signup.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100-64px)] items-center justify-center bg-slate-50 p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="rounded-3xl bg-white p-8 shadow-2xl shadow-slate-200 border border-slate-100">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Create Account</h2>
            <p className="text-slate-500">Join QuickQueue and start saving time.</p>
          </div>

          <form onSubmit={handleSignup} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Account Type</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setRole('customer')}
                  className={`flex flex-col items-center gap-2 rounded-2xl border-2 p-4 transition-all ${
                    role === 'customer' 
                      ? 'border-blue-600 bg-blue-50 text-blue-600' 
                      : 'border-slate-100 bg-white text-slate-400 grayscale'
                  }`}
                >
                  <User size={24} />
                  <span className="text-xs font-bold uppercase tracking-wider">Customer</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('business_owner')}
                  className={`flex flex-col items-center gap-2 rounded-2xl border-2 p-4 transition-all ${
                    role === 'business_owner' 
                      ? 'border-blue-600 bg-blue-50 text-blue-600' 
                      : 'border-slate-100 bg-white text-slate-400 grayscale'
                  }`}
                >
                  <Briefcase size={24} />
                  <span className="text-xs font-bold uppercase tracking-wider">Business</span>
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input
                  required
                  type="text"
                  placeholder="Full Name"
                  className="w-full rounded-2xl border-none bg-slate-100 py-4 pl-12 pr-4 text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input
                  required
                  type="email"
                  placeholder="Email Address"
                  className="w-full rounded-2xl border-none bg-slate-100 py-4 pl-12 pr-4 text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input
                  required
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  className="w-full rounded-2xl border-none bg-slate-100 py-4 pl-12 pr-12 text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-center text-sm font-medium text-rose-500 bg-rose-50 p-3 rounded-xl border border-rose-100">{error}</p>
            )}

            <button
              disabled={loading}
              type="submit"
              className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 py-4 font-bold text-white shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all disabled:opacity-70 disabled:cursor-not-allowed active:scale-[0.98]"
            >
              {loading ? (
                <Loader2 className="animate-spin" />
              ) : (
                <>
                  Create Account
                  <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-blue-600 hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
