
import React, { useState, useEffect, Component, ReactNode, ErrorInfo } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './views/Home';
import ListingDetail from './views/ListingDetail';
import About from './views/About';
import OwnerDashboard from './views/OwnerDashboard';
import AdminDashboard from './views/AdminDashboard';
import ProfileView from './views/ProfileView';
import AuthView from './views/AuthView';
import ScrollToTop from './components/ScrollToTop';
import AIChatbot from './components/AIChatbot';
import { authService } from './services/authService';
import { UserRole } from './types';

// Error Boundary Component
interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('App Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
          <div className="text-center px-6">
            <h1 className="text-4xl font-black mb-4 uppercase tracking-tighter">System Anomaly</h1>
            <div className="py-6 px-10 bg-orange-600/10 border border-orange-600/20 rounded-[2rem] mb-8">
              <p className="text-[10px] text-orange-500 font-black uppercase tracking-[0.3em] mb-2">Error Log</p>
              <p className="text-sm text-gray-400 font-medium italic">"{this.state.error?.message}"</p>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="px-12 py-5 bg-orange-600 hover:bg-orange-700 text-white rounded-2xl font-black text-xs uppercase tracking-[0.3em] shadow-2xl shadow-orange-600/20 transition-all hover:scale-105 active:scale-95"
            >
              Restart Network
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Protected Route Component
const ProtectedRoute = ({ children, role }: { children?: React.ReactNode, role?: UserRole }) => {
  const [profile, setProfile] = useState<any>(undefined);
  const location = useLocation();

  useEffect(() => {
    authService.getCurrentProfile().then(setProfile);
  }, []);

  if (profile === undefined) return null; // Loading state

  if (!profile) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  if (role && profile.role !== role && profile.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

import LegalModal, { LegalType } from './components/LegalModal';

const App: React.FC = () => {
  const [legalModalType, setLegalModalType] = useState<LegalType>('privacy');
  const [isLegalModalOpen, setIsLegalModalOpen] = useState(false);

  const openLegalModal = (type: LegalType) => {
    setLegalModalType(type);
    setIsLegalModalOpen(true);
  };

  return (
    <ErrorBoundary>
      <Router>
        <div className="min-h-screen flex flex-col relative transition-colors duration-1000">
          <Navbar />
          <main className="flex-1 relative z-10">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/auth" element={<AuthView />} />
              <Route path="/listing/:id" element={<ListingDetail />} />
              <Route path="/about" element={<About />} />
              <Route path="/profile" element={
                <ProtectedRoute>
                  <ProfileView />
                </ProtectedRoute>
              } />

              <Route path="/owner" element={
                <ProtectedRoute role="owner">
                  <OwnerDashboard />
                </ProtectedRoute>
              } />

              <Route path="/admin" element={
                <ProtectedRoute role="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              } />
            </Routes>
          </main>

          {/* Floating Utilities Container */}
          <div className="fixed bottom-6 right-6 sm:bottom-10 sm:right-10 z-[150] flex flex-col items-end space-y-4">
            <AIChatbot />
            <ScrollToTop />
          </div>

          {!location.pathname.startsWith('/owner') && !location.pathname.startsWith('/admin') && (
            <footer className="bg-gray-950 border-t border-white/5 pt-12 pb-8 relative z-20 overflow-hidden">
              {/* Ambient Background Glow */}
              <div className="absolute top-0 left-1/2 -translate-y-1/2 w-[1000px] h-[500px] bg-orange-600/5 blur-[120px] rounded-full -mt-[250px] opacity-50" />

              <div className="max-w-7xl mx-auto px-6 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-10 lg:gap-8 mb-12 text-center lg:text-left">
                  {/* Brand Section */}
                  <div className="lg:col-span-1 space-y-4">
                    <div className="flex items-center justify-center lg:justify-start space-x-3">
                      <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center text-white text-base font-black shadow-lg shadow-orange-600/20">R</div>
                      <h4 className="text-xl font-black text-white tracking-tighter uppercase">RoomSure</h4>
                    </div>
                    <p className="text-[12px] text-gray-400 leading-relaxed font-medium max-w-sm mx-auto lg:mx-0">
                      Revolutionizing the residency experience with verified, high-quality stays across India.
                    </p>
                    <div className="flex justify-center lg:justify-start space-x-3">
                      {['facebook', 'twitter', 'instagram', 'linkedin'].map(social => (
                        <a key={social} href="#" className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:bg-orange-600 hover:text-white hover:border-orange-600 transition-all duration-300">
                          <i className={`fab fa-${social} text-[10px]`}></i>
                        </a>
                      ))}
                    </div>
                  </div>

                  {/* Quick Links */}
                  <div className="space-y-6">
                    <h5 className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Residency Network</h5>
                    <ul className="space-y-4">
                      {[
                        { label: 'Verified Stays', type: 'verified_stays' as LegalType },
                        { label: 'Student Housing', type: 'student_housing' as LegalType },
                        { label: 'Professional Living', type: 'professional_living' as LegalType },
                        { label: 'Co-Living Spaces', type: 'coliving_spaces' as LegalType }
                      ].map(item => (
                        <li key={item.label}><button onClick={() => openLegalModal(item.type)} className="text-xs font-bold text-gray-300 hover:text-orange-500 transition-colors uppercase tracking-widest">{item.label}</button></li>
                      ))}
                    </ul>
                  </div>

                  {/* Support Section */}
                  <div className="space-y-6">
                    <h5 className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Support Systems</h5>
                    <ul className="space-y-4">
                      {[
                        { label: 'Help Center', type: 'help_center' as LegalType },
                        { label: 'Safety & Security', type: 'safety_security' as LegalType },
                        { label: 'Pricing Guide', type: 'pricing_guide' as LegalType },
                        { label: 'Partner with Us', type: 'partner_with_us' as LegalType }
                      ].map(item => (
                        <li key={item.label}><button onClick={() => openLegalModal(item.type)} className="text-xs font-bold text-gray-300 hover:text-orange-500 transition-colors uppercase tracking-widest">{item.label}</button></li>
                      ))}
                    </ul>
                  </div>

                  {/* Locations */}
                  <div className="space-y-6">
                    <h5 className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Primary Hubs</h5>
                    <div className="flex flex-wrap justify-center lg:justify-start gap-2">
                      {['Bangalore', 'Mumbai', 'Delhi', 'Hyderabad', 'Pune'].map(city => (
                        <span key={city} className="px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-[9px] font-black text-gray-400 uppercase tracking-widest">{city}</span>
                      ))}
                    </div>
                    <p className="text-[10px] font-bold text-orange-500/60 uppercase tracking-widest">More cities coming soon</p>
                  </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
                  <div className="flex flex-col items-center md:items-start space-y-1">
                    <p className="text-[9px] font-black text-gray-600 uppercase tracking-[0.2em]">© 2024 RoomSure Platforms India. All Rights Reserved.</p>
                    <p className="text-[10px] font-medium text-gray-400">
                      Crafted by <span className="text-orange-500 font-bold">Intrasphere Labs</span>
                    </p>
                  </div>
                  <div className="flex space-x-6">
                    <button onClick={() => openLegalModal('privacy')} className="text-[9px] font-black text-gray-500 hover:text-white uppercase tracking-widest transition-colors">Privacy Policy</button>
                    <button onClick={() => openLegalModal('safety')} className="text-[9px] font-black text-gray-500 hover:text-white uppercase tracking-widest transition-colors">Safety Chain</button>
                    <button onClick={() => openLegalModal('legal')} className="text-[9px] font-black text-gray-500 hover:text-white uppercase tracking-widest transition-colors">Legal Terms</button>
                  </div>
                </div>
              </div>
            </footer>
          )}

          <LegalModal
            isOpen={isLegalModalOpen}
            onClose={() => setIsLegalModalOpen(false)}
            type={legalModalType}
          />
        </div>
      </Router>
    </ErrorBoundary>
  );
};

export default App;
