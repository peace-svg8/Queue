import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import CustomerDashboard from './pages/customer/Dashboard';
import BusinessDashboard from './pages/business/Dashboard';
import BrowseBusinesses from './pages/customer/Browse';
import BusinessDetails from './pages/customer/BusinessDetails';
import MyQueue from './pages/customer/MyQueue';
import BusinessSettings from './pages/business/Settings';
import ServicesManager from './pages/business/Services';
import QueueManager from './pages/business/QueueManager';
import Navbar from './components/layout/Navbar';

function ProtectedRoute({ children, role }: { children: React.ReactNode, role?: 'customer' | 'business_owner' }) {
  const { user, profile, loading } = useAuth();

  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (role && profile?.role !== role) {
    return <Navigate to={profile?.role === 'business_owner' ? '/business/dashboard' : '/dashboard'} />;
  }

  return <>{children}</>;
}

function AppContent() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            
            {/* Customer Routes */}
            <Route path="/dashboard" element={<ProtectedRoute role="customer"><CustomerDashboard /></ProtectedRoute>} />
            <Route path="/browse" element={<ProtectedRoute role="customer"><BrowseBusinesses /></ProtectedRoute>} />
            <Route path="/business/:id" element={<ProtectedRoute role="customer"><BusinessDetails /></ProtectedRoute>} />
            <Route path="/my-queue" element={<ProtectedRoute role="customer"><MyQueue /></ProtectedRoute>} />
            
            {/* Business Routes */}
            <Route path="/business" element={<ProtectedRoute role="business_owner"><Navigate to="/business/dashboard" /></ProtectedRoute>} />
            <Route path="/business/dashboard" element={<ProtectedRoute role="business_owner"><BusinessDashboard /></ProtectedRoute>} />
            <Route path="/business/queue" element={<ProtectedRoute role="business_owner"><QueueManager /></ProtectedRoute>} />
            <Route path="/business/services" element={<ProtectedRoute role="business_owner"><ServicesManager /></ProtectedRoute>} />
            <Route path="/business/settings" element={<ProtectedRoute role="business_owner"><BusinessSettings /></ProtectedRoute>} />
            
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
