import { Link, useNavigate, useLocation } from 'react-router-dom';
import React, { useState, useEffect } from 'react';
import { authService } from '../services/authService';
import { Profile } from '../types';
import ConfirmModal from './ConfirmModal';

const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [showProfileCard, setShowProfileCard] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const p = await authService.getCurrentProfile();
        setProfile(p);
      } catch (error) {
        console.error('Error fetching profile:', error);
        setProfile(null);
      }
    };
    fetchProfile();

    try {
      const { data: { subscription } } = authService.onAuthStateChange((event, session) => {
        if (event === 'SIGNED_IN' || event === 'USER_UPDATED' || event === 'INITIAL_SESSION') {
          fetchProfile();
        } else if (event === 'SIGNED_OUT') {
          setProfile(null);
        }
      });

      return () => subscription.unsubscribe();
    } catch (error) {
      console.error('Error setting up auth listener:', error);
      return () => { };
    }
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
    setShowProfileCard(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    await authService.signOut();
    navigate('/auth');
  };

  const handleExploreClick = () => {
    const scrollToInventory = () => {
      const section = document.getElementById('inventory-section');
      if (section) section.scrollIntoView({ behavior: 'smooth' });
    };

    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(scrollToInventory, 100);
    } else {
      scrollToInventory();
    }
    setIsMenuOpen(false);
  };

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-700 py-4 px-6 sm:px-12 ${isScrolled ? 'bg-white shadow-[0_10px_50px_-15px_rgba(249,115,22,0.1)] py-3' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link to="/" className="flex items-center space-x-3 group relative">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-500 group-hover:rotate-[360deg] shadow-xl overflow-hidden ${isScrolled ? 'bg-orange-600 shadow-orange-600/20' : 'bg-slate-950 shadow-slate-950/20'}`}>
              <img src="/logo.png" className="w-full h-full object-cover p-1.5" alt="RoomSure Logo" />
            </div>
            <div className="flex flex-col">
              <span className={`syncopate text-lg font-black tracking-[0.2em] transition-colors leading-none ${isScrolled ? 'text-slate-950' : 'text-slate-950'}`}>
                ROOM<span className="text-orange-600">SURE</span>
              </span>
              <span className={`text-[7px] font-black uppercase tracking-[0.5em] mt-1 transition-opacity ${isScrolled ? 'text-gray-400 opacity-100' : 'text-orange-600 font-bold opacity-100'}`}>
                Premium Residency
              </span>
            </div>
          </Link>

          <div className="hidden md:flex items-center space-x-10">
            <button onClick={handleExploreClick} className={`text-[10px] font-black uppercase tracking-[0.3em] transition-all hover:text-orange-600 hover:-translate-y-0.5 ${isScrolled ? 'text-slate-950' : 'text-slate-950'}`}>Explore</button>

            {profile?.role === 'owner' && (
              <Link to="/owner" className={`text-[10px] font-black uppercase tracking-[0.3em] transition-all hover:text-orange-600 hover:-translate-y-0.5 ${isScrolled ? 'text-slate-950' : 'text-slate-950'}`}>Manager</Link>
            )}

            {profile?.role === 'admin' && (
              <Link to="/admin" className={`text-[10px] font-black uppercase tracking-[0.3em] transition-all hover:text-orange-600 hover:-translate-y-0.5 ${isScrolled ? 'text-slate-950' : 'text-slate-950'}`}>Control</Link>
            )}

            {!profile ? (
              <Link to="/auth" className={`text-[10px] font-black uppercase tracking-[0.3em] px-8 py-3 rounded-xl transition-all shadow-lg active:scale-95 ${isScrolled ? 'bg-orange-600 text-white hover:bg-orange-700 shadow-orange-600/20' : 'bg-orange-600 text-white hover:bg-orange-700 shadow-orange-600/20'}`}>Login / Register</Link>
            ) : (
              <div className="relative">
                <button
                  onClick={() => setShowProfileCard(!showProfileCard)}
                  className={`flex items-center space-x-3 group rounded-2xl pl-1 pr-4 py-1 transition-all border ${isScrolled ? 'border-gray-100 bg-gray-50 hover:border-gray-200' : 'border-orange-100 bg-white/40 backdrop-blur-xl hover:bg-white/60'}`}
                >
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-600 to-orange-400 flex items-center justify-center text-white font-black text-sm shadow-lg">
                    {profile.full_name.charAt(0)}
                  </div>
                  <div className="text-left hidden lg:block">
                    <p className={`text-[9px] font-black uppercase tracking-widest leading-none ${isScrolled ? 'text-gray-950' : 'text-slate-950'}`}>{profile.full_name.split(' ')[0]}</p>
                    <p className="text-[7px] text-orange-500 font-extrabold uppercase tracking-[0.2em] mt-1">Authorized</p>
                  </div>
                  <i className={`fas fa-chevron-down text-[10px] transition-transform duration-500 ${showProfileCard ? 'rotate-180' : ''} ${isScrolled ? 'text-gray-400' : 'text-slate-950'}`}></i>
                </button>

                {showProfileCard && (
                  <div className="absolute right-0 mt-4 w-72 bg-white rounded-[2.5rem] shadow-2xl border border-orange-50 p-8 animate-in slide-in-from-top-4 duration-500 overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-orange-600/5 blur-3xl rounded-full -mr-16 -mt-16" />

                    <div className="flex items-center space-x-4 mb-8 pb-8 border-b border-orange-50 relative z-10">
                      <div className="w-14 h-14 rounded-2xl bg-orange-600 flex items-center justify-center text-white text-2xl font-black shadow-xl shrink-0">
                        {profile.full_name.charAt(0)}
                      </div>
                      <div className="overflow-hidden">
                        <h4 className="text-sm font-black text-gray-950 truncate uppercase tracking-tighter">{profile.full_name}</h4>
                        <p className="text-[10px] text-gray-400 font-bold truncate lowercase">{profile.email}</p>
                      </div>
                    </div>

                    <div className="space-y-6 mb-8 relative z-10">
                      <Link to="/profile" className="flex items-center space-x-4 text-gray-600 hover:text-orange-600 transition-all font-black text-[10px] uppercase tracking-widest">
                        <div className="w-8 h-8 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600 transition-colors"><i className="fas fa-id-card"></i></div>
                        <span>My Profile</span>
                      </Link>
                    </div>

                    <button
                      onClick={() => setIsLogoutConfirmOpen(true)}
                      className="w-full flex items-center justify-center space-x-3 py-4 bg-slate-950 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] hover:bg-slate-900 transition-all shadow-xl active:scale-95 group"
                    >
                      <span>Terminate Session</span>
                      <i className="fas fa-power-off text-xs text-orange-600 group-hover:rotate-90 transition-transform"></i>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <button onClick={() => setIsMenuOpen(!isMenuOpen)} className={`md:hidden w-10 h-10 rounded-xl flex items-center justify-center border transition-all ${isScrolled ? 'border-gray-200 text-slate-950' : 'border-slate-200 text-slate-950'}`}>
            <i className={`fas ${isMenuOpen ? 'fa-times' : 'fa-grid-2'}`}></i>
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="absolute top-full left-0 right-0 p-4 md:hidden animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="bg-white/95 backdrop-blur-2xl rounded-[2.5rem] shadow-2xl border border-white p-8 flex flex-col space-y-4">
              <button onClick={handleExploreClick} className="w-full text-left p-4 text-[10px] font-black text-gray-950 uppercase tracking-widest border-b border-gray-50">Explore</button>
              {profile?.role === 'owner' && <Link to="/owner" className="w-full text-left p-4 text-[10px] font-black text-gray-950 uppercase tracking-widest border-b border-gray-50">Manager Dash</Link>}
              {profile?.role === 'admin' && <Link to="/admin" className="w-full text-left p-4 text-[10px] font-black text-gray-950 uppercase tracking-widest border-b border-gray-50">Control Hub</Link>}

              {!profile ? (
                <Link to="/auth" className="w-full text-center py-5 rounded-2xl bg-orange-600 text-white text-[10px] font-black uppercase tracking-[0.3em] shadow-xl">Login / Register</Link>
              ) : (
                <>
                  <div className="py-4 border-t border-gray-50 mt-4">
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.5em] px-4 mb-4">Account Access</p>
                    <Link to="/profile" className="flex items-center p-4 bg-gray-50 rounded-2xl mb-6">
                      <div className="w-12 h-12 rounded-xl bg-orange-600 flex items-center justify-center text-white font-black mr-4 shadow-lg shrink-0">
                        {profile.full_name.charAt(0)}
                      </div>
                      <div className="overflow-hidden">
                        <p className="text-sm font-black text-gray-950 truncate uppercase tracking-tighter">{profile.full_name}</p>
                        <p className="text-[9px] text-orange-600 font-bold uppercase tracking-[0.2em] mt-1">Manage Dashboard</p>
                      </div>
                    </Link>
                  </div>
                  <button onClick={() => setIsLogoutConfirmOpen(true)} className="w-full text-center py-5 rounded-2xl bg-gray-950 text-white text-[10px] font-black uppercase tracking-[0.4em]">Logout</button>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      <ConfirmModal
        isOpen={isLogoutConfirmOpen}
        onClose={() => setIsLogoutConfirmOpen(false)}
        onConfirm={handleLogout}
        title="Session Termination"
        message="Are you sure you want to end your current authorized session on RoomSure?"
        confirmText="Confirm Exit"
        type="info"
      />
    </>
  );
};

export default Navbar;
