import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { auth } from '../../lib/firebase';
import { LogOut, User, LayoutDashboard, Search, Settings, Clock, PlusCircle } from 'lucide-react';
import { motion } from 'motion/react';

export default function Navbar() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg group-hover:bg-blue-700 transition-colors">
            <Clock size={24} />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">QuickQueue</span>
        </Link>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              {profile?.role === 'customer' ? (
                <>
                  <Link to="/browse" className="hidden md:flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors">
                    <Search size={18} />
                    Browse
                  </Link>
                  <Link to="/my-queue" className="hidden md:flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors">
                    <Clock size={18} />
                    My Queue
                  </Link>
                  <Link to="/dashboard" className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors">
                    <LayoutDashboard size={18} />
                    Dashboard
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/business/dashboard" className="hidden md:flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors">
                    <LayoutDashboard size={18} />
                    Stats
                  </Link>
                  <Link to="/business/queue" className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors">
                    <PlusCircle size={18} />
                    Manage Queue
                  </Link>
                </>
              )}
              
              <div className="h-6 w-px bg-slate-200 mx-2" />
              
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-all"
              >
                <LogOut size={18} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900 px-4 py-2">
                Login
              </Link>
              <Link
                to="/signup"
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all active:scale-95"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
