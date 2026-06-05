import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/authService';
import { dataService } from '../services/dataService';
import { Profile, UserIntent, Booking, Listing, Review } from '../types';
import ConfirmModal from '../components/ConfirmModal';
import Counter from '../components/Counter';

const ProfileView: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'profile' | 'visits' | 'bookings' | 'reviews' | 'notifications' | 'security'>('profile');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [listings, setListings] = useState<Record<string, Listing>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Modals
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isNotifConfirmOpen, setIsNotifConfirmOpen] = useState(false);
  const [pendingNotifAction, setPendingNotifAction] = useState<string | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [intent, setIntent] = useState<UserIntent>({
    lookingFor: 'Any',
    preferredCity: '',
    preferredArea: '',
    moveInMonth: '',
    budgetRange: ''
  });

  useEffect(() => {
    const fetchData = async () => {
      const p = await authService.getCurrentProfile();
      if (!p) {
        navigate('/auth');
        return;
      }
      setProfile(p);
      setName(p.full_name);
      setPhone(p.phone_number || '');
      if (p.intent) setIntent(p.intent);

      const [allBookings, allListings, allReviews] = await Promise.all([
        dataService.getBookings(),
        dataService.getListings(),
        dataService.getReviews()
      ]);

      const userBookings = allBookings.filter(b => b.userId === p.id);
      setBookings(userBookings);

      const userReviews = allReviews.filter(r => r.userId === p.id);
      setReviews(userReviews);

      const listingMap: Record<string, Listing> = {};
      allListings.forEach(l => listingMap[l.id] = l);
      setListings(listingMap);

      setLoading(false);
    };
    fetchData();
    const unsubscribe = dataService.subscribe(fetchData);
    return () => unsubscribe();
  }, [navigate]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await authService.updateProfile({
        full_name: name,
        phone_number: phone,
        intent: intent
      });
      alert('Profile updated successfully!');
    } catch (err) {
      alert('Update failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await authService.signOut();
    navigate('/');
  };

  const executeNotifChange = () => {
    alert(`Preferences updated.`);
    setPendingNotifAction(null);
  };

  const handleDeleteAccount = () => {
    alert("In a real app, this would initiate account deletion. For safety, this action is currently disabled in demo mode.");
  };

  const tabs = [
    { id: 'profile', icon: 'fa-user-circle', label: 'Identity' },
    { id: 'visits', icon: 'fa-calendar-check', label: 'My Visits' },
    { id: 'bookings', icon: 'fa-bed', label: 'Stays' },
    { id: 'reviews', icon: 'fa-star', label: 'Feedback' },
    { id: 'notifications', icon: 'fa-bell', label: 'Alerts' },
    { id: 'security', icon: 'fa-shield-halved', label: 'Security' },
  ];

  if (loading) return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center">
      <div className="w-12 h-12 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mb-6"></div>
      <p className="syncopate text-[10px] font-black uppercase tracking-[0.3em] text-orange-600 animate-pulse">Establishing Connection...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-white relative overflow-hidden pt-28 pb-20 px-4 sm:px-8">
      {/* Background Orbs */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-orange-600/5 blur-[150px] rounded-full -mr-[300px] -mt-[300px]" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-white blur-[120px] rounded-full -ml-[200px] -mb-[200px]" />

      <div className="max-w-7xl mx-auto relative z-10">

        {/* Header Profile Card */}
        <div className="mb-12 bg-white rounded-[3rem] p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8 animate-in fade-in slide-in-from-top-10 duration-700 shadow-2xl shadow-orange-100 border border-orange-50">
          <div className="flex items-center space-x-8">
            <div className="relative group">
              <div className="w-24 h-24 sm:w-32 sm:h-32 bg-gradient-to-br from-orange-600 to-orange-400 rounded-[2.5rem] flex items-center justify-center text-white text-4xl sm:text-5xl font-black shadow-2xl shadow-orange-600/20 group-hover:scale-105 transition-transform duration-500">
                {profile?.full_name.charAt(0)}
              </div>
              <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-white border-2 border-orange-50 rounded-2xl flex items-center justify-center text-green-500 shadow-xl">
                <i className="fas fa-shield-check text-sm"></i>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center space-x-3">
                <h1 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tighter uppercase">{profile?.full_name}</h1>
                <span className="px-3 py-1 rounded-lg bg-orange-600/10 border border-orange-200 text-[9px] font-black text-orange-600 uppercase tracking-widest">{profile?.role}</span>
              </div>
              <p className="text-xs font-black text-slate-700 uppercase tracking-[0.2em]">{profile?.email}</p>
            </div>
          </div>

          <div className="flex gap-8 sm:gap-12">
            <div className="text-center group">
              <div className="text-3xl font-black text-slate-950 tracking-tighter group-hover:text-orange-600 transition-colors">
                <Counter end={bookings.length} />
              </div>
              <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mt-1">Total Stays</p>
            </div>
            <div className="text-center group">
              <div className="text-3xl font-black text-slate-950 tracking-tighter group-hover:text-orange-600 transition-colors">
                <Counter end={profile?.trust_score || 85} duration={1.5} />
                <span className="text-sm ml-0.5">%</span>
              </div>
              <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mt-1">Trust Node</p>
            </div>
            <div className="text-center group">
              <div className="text-3xl font-black text-slate-950 tracking-tighter group-hover:text-orange-600 transition-colors">
                <Counter end={reviews.length} />
              </div>
              <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mt-1">Feedbacks</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-10">

          {/* Sidebar Nav */}
          <aside className="lg:w-72 space-y-4 animate-in fade-in slide-in-from-left-10 duration-700 delay-200">
            <div className="flex flex-row lg:flex-col overflow-x-auto lg:overflow-visible no-scrollbar p-1 gap-3">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center space-x-5 px-8 py-5 rounded-[2rem] text-[10px] font-black uppercase tracking-[0.15em] transition-all whitespace-nowrap border ${activeTab === tab.id
                    ? 'bg-orange-600 border-orange-500 text-white shadow-2xl shadow-orange-600/30 -translate-y-1 lg:translate-x-3'
                    : 'bg-white border-orange-50 text-slate-700 hover:bg-orange-50 hover:text-orange-600 shadow-sm'
                    }`}
                >
                  <i className={`fas ${tab.icon} text-sm`}></i>
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            <div className="h-px bg-orange-100 my-6 mx-4" />

            <button
              onClick={() => setIsLogoutConfirmOpen(true)}
              className="w-full flex items-center space-x-5 px-8 py-5 rounded-[2rem] text-[10px] font-black uppercase tracking-[0.15em] text-red-500 hover:bg-red-50 border border-transparent transition-all"
            >
              <i className="fas fa-sign-out-alt text-sm"></i>
              <span>Disconnect</span>
            </button>
          </aside>

          {/* Content Area */}
          <main className="flex-1 animate-in fade-in slide-in-from-bottom-10 duration-700 delay-300">
            <div className="bg-white rounded-[3.5rem] p-8 sm:p-14 shadow-2xl shadow-orange-100 border border-orange-50 min-h-[600px] group/main relative overflow-hidden">

              {/* Inner Glow */}
              <div className="absolute -top-24 -right-24 w-64 h-64 bg-orange-600/10 blur-[80px] rounded-full opacity-0 group-hover/main:opacity-100 transition-opacity duration-1000" />

              {activeTab === 'profile' && (
                <form onSubmit={handleUpdateProfile} className="space-y-12 relative z-10">
                  <div className="space-y-10">
                    <div className="flex items-center space-x-4">
                      <div className="h-1 w-8 bg-orange-600 rounded-full" />
                      <h3 className="text-xs font-black text-orange-600 tracking-[0.3em] uppercase">Identity Verification</h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
                      <div className="space-y-3 group/field">
                        <label className="text-[10px] font-black text-slate-900 uppercase tracking-widest ml-1 group-focus-within/field:text-orange-500 transition-colors">Legal Full Name</label>
                        <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full p-5 rounded-3xl bg-orange-50 border border-orange-100 font-bold text-sm text-slate-900 outline-none focus:ring-2 focus:ring-orange-500/30 focus:bg-white transition-all shadow-inner" />
                      </div>
                      <div className="space-y-3 group/field">
                        <label className="text-[10px] font-black text-slate-900 uppercase tracking-widest ml-1 group-focus-within/field:text-orange-500 transition-colors">Protocol Mobile</label>
                        <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} className="w-full p-5 rounded-3xl bg-orange-50 border border-orange-100 font-bold text-sm text-slate-900 outline-none focus:ring-2 focus:ring-orange-500/30 focus:bg-white transition-all shadow-inner" placeholder="+91 00000 00000" />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-10 pt-12 border-t border-orange-100">
                    <div className="flex items-center space-x-4">
                      <div className="h-1 w-8 bg-orange-600 rounded-full" />
                      <h3 className="text-xs font-black text-orange-600 tracking-[0.3em] uppercase">Residency Logic</h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
                      <div className="space-y-3 group/field">
                        <label className="text-[10px] font-black text-slate-900 uppercase tracking-widest ml-1 group-focus-within/field:text-orange-500 transition-colors">Looking For</label>
                        <div className="relative">
                          <select value={intent.lookingFor} onChange={e => setIntent({ ...intent, lookingFor: e.target.value as any })} className="w-full p-5 rounded-3xl bg-orange-50 border border-orange-100 font-bold text-sm text-slate-900 outline-none appearance-none focus:ring-2 focus:ring-orange-500/30 transition-all">
                            <option value="Any">Any Residency Type</option>
                            <option value="Boys PG">Elite Boys PG</option>
                            <option value="Girls PG">Secure Girls PG</option>
                            <option value="Co-living">Modern Co-living</option>
                            <option value="Hostel">Compact Hostel</option>
                          </select>
                          <i className="fas fa-chevron-down absolute right-6 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none text-xs"></i>
                        </div>
                      </div>
                      <div className="space-y-3 group/field">
                        <label className="text-[10px] font-black text-slate-900 uppercase tracking-widest ml-1 group-focus-within/field:text-orange-500 transition-colors">Target City</label>
                        <input type="text" value={intent.preferredCity} onChange={e => setIntent({ ...intent, preferredCity: e.target.value })} placeholder="e.g. Bangalore Hub" className="w-full p-5 rounded-3xl bg-orange-50 border border-orange-100 font-bold text-sm text-slate-900 outline-none focus:ring-2 focus:ring-orange-500/30 focus:bg-white transition-all shadow-inner" />
                      </div>
                    </div>
                  </div>

                  <div className="pt-8">
                    <button type="submit" disabled={saving} className="bg-orange-600 text-white px-14 py-6 rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-orange-600/30 hover:bg-orange-500 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50">
                      {saving ? 'Synchronizing...' : 'Update Account Matrix'}
                    </button>
                  </div>
                </form>
              )}

              {activeTab === 'visits' && (
                <div className="space-y-10 relative z-10">
                  <div className="flex items-center space-x-4">
                    <div className="h-1 w-8 bg-orange-600 rounded-full" />
                    <h3 className="text-xs font-black text-orange-600 tracking-[0.3em] uppercase">Physical Intercepts</h3>
                  </div>
                  <div className="space-y-6">
                    {bookings.filter(b => b.status === 'VISIT_REQUESTED').map(visit => (
                      <div key={visit.id} className="p-8 bg-white rounded-[2.5rem] border border-orange-50 hover:border-orange-500/30 hover:bg-orange-50 transition-all flex flex-col md:flex-row justify-between items-center group/visit shadow-sm">
                        <div className="flex items-center space-x-8">
                          <div className="relative">
                            <img src={listings[visit.listingId]?.images[0]} className="w-20 h-20 rounded-3xl object-cover grayscale group-hover/visit:grayscale-0 transition-all duration-700 shadow-md" alt="" />
                            <div className="absolute inset-0 rounded-3xl bg-orange-600/5 opacity-0 group-hover/visit:opacity-100 transition-opacity" />
                          </div>
                          <div>
                            <h4 className="text-lg font-black text-slate-950 uppercase tracking-tight mb-1">{listings[visit.listingId]?.title || 'System Stay'}</h4>
                            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center">
                              <i className="fas fa-location-dot mr-2 text-orange-500"></i>
                              {listings[visit.listingId]?.area}
                            </p>
                          </div>
                        </div>
                        <div className="mt-8 md:mt-0 text-center md:text-right space-y-2">
                          <p className="text-xs font-black text-orange-600 uppercase tracking-widest">{visit.visitDate} // {visit.visitTime}</p>
                          <span className="inline-block px-4 py-2 bg-orange-50 text-orange-600 text-[9px] font-black uppercase tracking-[0.2em] rounded-xl border border-orange-200">Awaiting Access</span>
                        </div>
                      </div>
                    ))}
                    {bookings.filter(b => b.status === 'VISIT_REQUESTED').length === 0 && (
                      <div className="py-24 text-center">
                        <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
                          <i className="fas fa-calendar-alt text-2xl text-gray-700"></i>
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500">No active visit logs found</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'bookings' && (
                <div className="space-y-10 relative z-10">
                  <div className="flex items-center space-x-4">
                    <div className="h-1 w-8 bg-orange-600 rounded-full" />
                    <h3 className="text-xs font-black text-orange-600 tracking-[0.3em] uppercase">Active Residencies</h3>
                  </div>
                  <div className="grid gap-8">
                    {bookings.filter(b => b.status !== 'VISIT_REQUESTED' && b.status !== 'CANCELLED').map(booking => (
                      <div key={booking.id} className="p-10 bg-white border border-orange-50 rounded-[3rem] shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center hover:bg-orange-50 hover:border-orange-200 transition-all group/booking">
                        <div className="space-y-5">
                          <div className="flex items-center space-x-5">
                            <span className="text-xl font-black text-slate-950 uppercase tracking-tighter">{listings[booking.listingId]?.title}</span>
                            <span className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] ${booking.status === 'TOKEN_PAID' ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/20' : 'bg-green-600 text-white shadow-lg shadow-green-600/20'}`}>
                              {booking.status.replace('_', ' ')}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-8 text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                            <span className="flex items-center"><i className="fas fa-receipt mr-3 text-orange-500 text-xs"></i> Ledger: ₹{booking.amount}</span>
                            <span className="flex items-center"><i className="fas fa-clock mr-3 text-orange-500 text-xs"></i> Initialized: {booking.date}</span>
                          </div>
                        </div>
                        <Link to={`/listing/${booking.listingId}`} className="mt-8 md:mt-0 px-8 py-4 bg-white border border-orange-200 rounded-2xl text-[9px] font-black text-orange-600 uppercase tracking-[0.2em] hover:bg-orange-600 hover:text-white transition-all shadow-md">Audit Details</Link>
                      </div>
                    ))}
                    {bookings.filter(b => b.status !== 'VISIT_REQUESTED' && b.status !== 'CANCELLED').length === 0 && (
                      <div className="py-24 text-center">
                        <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
                          <i className="fas fa-bed text-2xl text-gray-700"></i>
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500">Universal ledger is empty</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'reviews' && (
                <div className="space-y-10 relative z-10">
                  <div className="flex items-center space-x-4">
                    <div className="h-1 w-8 bg-orange-600 rounded-full" />
                    <h3 className="text-xs font-black text-orange-600 tracking-[0.3em] uppercase">Feedback Matrix</h3>
                  </div>
                  <div className="grid gap-8">
                    {reviews.map(review => (
                      <div key={review.id} className="p-10 bg-white border border-orange-50 rounded-[3rem] space-y-6 hover:bg-orange-50 transition-all shadow-sm">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-black uppercase text-slate-950 tracking-[0.2em]">{review.listingTitle || 'Residency Feedback'}</span>
                          <div className="flex space-x-2 text-orange-500 text-[10px]">
                            {[...Array(5)].map((_, i) => <i key={i} className={`${i < review.rating ? 'fas' : 'far'} fa-star`}></i>)}
                          </div>
                        </div>
                        <p className="text-lg text-slate-600 font-medium leading-relaxed italic">"{review.comment}"</p>
                        <div className="flex items-center space-x-3">
                          <div className="h-[1px] w-8 bg-orange-100" />
                          <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.3em]">{review.date} // NODE_{review.id.slice(0, 6)}</p>
                        </div>
                      </div>
                    ))}
                    {reviews.length === 0 && (
                      <div className="py-24 text-center">
                        <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
                          <i className="fas fa-star text-2xl text-gray-700"></i>
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500">No public feedback archived</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'notifications' && (
                <div className="space-y-12 relative z-10">
                  <div className="flex items-center space-x-4">
                    <div className="h-1 w-8 bg-orange-600 rounded-full" />
                    <h3 className="text-xs font-black text-orange-600 tracking-[0.3em] uppercase">Frequency Hub</h3>
                  </div>
                  <div className="grid gap-6">
                    {[
                      { id: 'whatsapp', label: 'WhatsApp Stream', desc: 'Secure direct owner chat protocols', icon: 'fa-whatsapp' },
                      { id: 'email', label: 'Hypertext Protocols', desc: 'Detailed financial and moving ledgers', icon: 'fa-envelope' },
                      { id: 'sms', label: 'Signal Broadcasts', desc: 'Critical move-in alerts only', icon: 'fa-comment-sms' }
                    ].map(pref => (
                      <div key={pref.id} className="flex items-center justify-between p-10 bg-white rounded-[3rem] border border-orange-50 group/pref hover:bg-orange-50 hover:border-orange-200 transition-all shadow-sm">
                        <div className="flex items-center space-x-8">
                          <div className="w-14 h-14 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-600 shadow-sm group-hover/pref:bg-orange-600 group-hover/pref:text-white group-hover/pref:scale-110 transition-all duration-500"><i className={`fas ${pref.icon} text-xl`}></i></div>
                          <div>
                            <p className="text-sm font-black text-slate-950 uppercase tracking-tight">{pref.label}</p>
                            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mt-1">{pref.desc}</p>
                          </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer scale-125">
                          <input type="checkbox" className="sr-only peer" defaultChecked onChange={() => { setPendingNotifAction(`UPDATE_${pref.id.toUpperCase()}`); setIsNotifConfirmOpen(true); }} />
                          <div className="w-12 h-6 bg-gray-100 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-orange-600"></div>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'security' && (
                <div className="space-y-12 relative z-10">
                  <div className="flex items-center space-x-4">
                    <div className="h-1 w-8 bg-orange-600 rounded-full" />
                    <h3 className="text-xs font-black text-orange-600 tracking-[0.3em] uppercase">Core Integrity</h3>
                  </div>

                  <div className="p-10 bg-gradient-to-br from-orange-600 to-orange-400 rounded-[3.5rem] text-white flex flex-col md:flex-row justify-between items-center shadow-2xl shadow-orange-600/30 gap-8">
                    <div className="space-y-2 text-center md:text-left">
                      <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60">System Trust Score</p>
                      <p className="text-5xl font-black tracking-tighter">
                        <Counter end={profile?.trust_score || 85} />%
                      </p>
                    </div>
                    <div className="px-8 py-4 bg-white/20 backdrop-blur-md rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] border border-white/30">Protocol Verified</div>
                  </div>

                  <div className="space-y-8">
                    <div className="p-10 bg-white border border-orange-50 rounded-[3rem] space-y-6 shadow-sm">
                      <div className="flex items-center space-x-4">
                        <i className="fas fa-network-wired text-orange-500"></i>
                        <h4 className="text-[10px] font-black text-slate-950 uppercase tracking-widest">Active Connection Hub</h4>
                      </div>
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest leading-relaxed">System Node: <span className="text-orange-500">192.168.1.1</span> // Latency: 24ms // Uplink Active</p>
                    </div>

                    <div className="pt-10 border-t border-orange-100">
                      <button onClick={() => setIsDeleteModalOpen(true)} className="flex items-center space-x-5 px-8 py-5 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white transition-all duration-500 group/delete">
                        <i className="fas fa-skull text-xs group-hover/delete:animate-bounce"></i>
                        <span className="text-[10px] font-black uppercase tracking-[0.3em]">Purge Account Matrix</span>
                      </button>
                      <p className="mt-6 text-[10px] text-gray-500 font-bold uppercase tracking-widest leading-relaxed max-w-lg">Initiating a purge will permanently dissolve your residency history, vouchers, and active ledgers across the entire RoomSure network.</p>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </main>
        </div>
      </div>

      {/* Confirmation Modals */}
      <ConfirmModal
        isOpen={isLogoutConfirmOpen}
        onClose={() => setIsLogoutConfirmOpen(false)}
        onConfirm={handleLogout}
        title="Protocol Termination"
        message="Terminate your session with the RoomSure residency network? Unsaved identity changes may be lost."
        confirmText="Confirm Disconnect"
        type="info"
      />

      <ConfirmModal
        isOpen={isNotifConfirmOpen}
        onClose={() => setIsNotifConfirmOpen(false)}
        onConfirm={executeNotifChange}
        title="Matrix Update"
        message="Do you confirm the synchronization of these communication protocol adjustments?"
        confirmText="Initialize Sync"
        type="info"
      />

      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteAccount}
        title="Purge Protocol Initiation"
        message="This operation is irreversible. Your account matrix and all residency history will be dissolved in the next cycle. Continue?"
        confirmText="Authorize Purge"
        type="danger"
      />
    </div>
  );
};

export default ProfileView;
