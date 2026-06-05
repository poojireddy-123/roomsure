import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Listing, Booking, Profile, SupportTicket } from '../types';
import { dataService } from '../services/dataService';
import { authService } from '../services/authService';
import { geminiService } from '../services/geminiService';
import ConfirmModal from '../components/ConfirmModal';
import Counter from '../components/Counter';

type AdminPanel =
  | 'Overview'
  | 'Verify Stays'
  | 'Bookings'
  | 'Users'
  | 'Security'
  | 'Logs';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [activePanel, setActivePanel] = useState<AdminPanel>('Overview');
  const [loading, setLoading] = useState(true);

  const [properties, setProperties] = useState<Listing[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [stats, setStats] = useState<any>(null);

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isBanConfirmOpen, setIsBanConfirmOpen] = useState(false);
  const [pendingBanId, setPendingBanId] = useState<string | null>(null);
  const [isVerifyConfirmOpen, setIsVerifyConfirmOpen] = useState(false);
  const [pendingVerifyData, setPendingVerifyData] = useState<{ id: string, state: boolean } | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const refresh = async () => {
    setIsSyncing(true);
    const p = await authService.getCurrentProfile();
    if (!p || p.role !== 'admin') {
      navigate('/');
      return;
    }
    const [listingsData, bookingsData, profilesData, statsData] = await Promise.all([
      dataService.getListings(),
      dataService.getBookings(),
      dataService.getAllProfiles(),
      dataService.getPlatformStats()
    ]);
    setProperties(listingsData);
    setBookings(bookingsData);
    setProfiles(profilesData);
    setStats(statsData);
    setLoading(false);
    setTimeout(() => setIsSyncing(false), 500);
  };

  useEffect(() => {
    refresh();
    const unsubscribe = dataService.subscribe(refresh);
    return () => unsubscribe();
  }, []);

  const executeBan = async () => {
    if (!pendingBanId) return;
    try {
      await dataService.updateProfileStatus(pendingBanId, 'Suspended');
      setPendingBanId(null);
      alert("User account suspended.");
    } catch (e) { alert("Action failed."); }
  };

  const executeVerify = async () => {
    if (!pendingVerifyData) return;
    try {
      await dataService.verifyListing(pendingVerifyData.id, pendingVerifyData.state);
      setPendingVerifyData(null);
    } catch (e) { alert("Action failed."); }
  };

  const menuItems: { id: AdminPanel; icon: string; badge?: number }[] = [
    { id: 'Overview', icon: 'fa-chart-pie' },
    { id: 'Verify Stays', icon: 'fa-circle-check', badge: properties.filter(p => !p.isVerified).length },
    { id: 'Bookings', icon: 'fa-calendar-check' },
    { id: 'Users', icon: 'fa-user-group' },
    { id: 'Security', icon: 'fa-shield-halved' },
    { id: 'Logs', icon: 'fa-list-ul' },
  ];

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="flex flex-col items-center space-y-6">
        <div className="w-14 h-14 border-4 border-orange-600 border-t-transparent rounded-full animate-spin shadow-2xl shadow-orange-600/20"></div>
        <p className="syncopate text-[10px] font-black tracking-[0.3em] text-orange-600 animate-pulse uppercase">Launching System...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white flex relative pt-16">
      {/* Background Glow */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-orange-600/5 blur-[150px] rounded-full -mr-[300px] -mt-[300px] pointer-events-none" />

      <aside className={`fixed lg:relative z-40 transition-all duration-500 bg-white border-r border-orange-100 flex flex-col h-[calc(100vh-64px)] shadow-xl ${isSidebarOpen ? 'w-72' : 'w-24'}`}>
        <div className="px-6 py-8 border-b border-orange-50 flex items-center justify-between">
          {isSidebarOpen && (
            <div className="flex items-center space-x-3 overflow-hidden whitespace-nowrap">
              <div className="w-8 h-8 rounded-lg bg-orange-600 flex items-center justify-center text-white shrink-0"><i className="fas fa-bolt-auto text-sm"></i></div>
              <div>
                <h3 className="text-[11px] font-black text-slate-950 tracking-widest uppercase">ADMIN PANEL</h3>
                <p className="text-[8px] text-green-600 font-bold uppercase tracking-tighter">System Online</p>
              </div>
            </div>
          )}
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className={`text-gray-400 hover:text-orange-600 transition-colors h-8 w-8 flex items-center justify-center rounded-lg hover:bg-orange-50 ${!isSidebarOpen ? 'mx-auto' : ''}`}>
            <i className={`fas ${isSidebarOpen ? 'fa-indent' : 'fa-outdent'} text-base`}></i>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto no-scrollbar p-3 space-y-1.5 mt-4">
          {menuItems.map(item => (
            <button key={item.id} onClick={() => setActivePanel(item.id)} className={`w-full flex items-center rounded-2xl p-4 transition-all group relative border ${activePanel === item.id ? 'bg-orange-600 border-orange-500 text-white shadow-xl translate-x-1' : 'text-gray-500 border-transparent hover:bg-orange-50 hover:text-orange-600'}`}>
              <div className={`${isSidebarOpen ? 'w-8' : 'w-full'} flex items-center justify-center shrink-0`}>
                <i className={`fas ${item.icon} text-sm group-hover:scale-110 transition-transform`}></i>
              </div>
              {isSidebarOpen && <span className="text-[10px] font-bold uppercase tracking-widest flex-1 text-left ml-2">{item.id}</span>}
              {item.badge ? (<span className={`absolute top-2 right-2 min-w-[18px] h-[18px] rounded-lg flex items-center justify-center text-[8px] font-black ${activePanel === item.id ? 'bg-white text-orange-600' : 'bg-orange-600 text-white shadow-lg'}`}>{item.badge}</span>) : null}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-orange-50">
          <div className={`flex items-center ${isSidebarOpen ? 'space-x-3 p-3' : 'justify-center py-4'} bg-orange-50 rounded-xl border border-orange-100`}>
            {isSyncing ? <i className="fas fa-arrows-rotate animate-spin text-[10px] text-orange-500"></i> : <i className="fas fa-cloud-check text-[10px] text-green-600"></i>}
            {isSidebarOpen && <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Data Synced</span>}
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-x-hidden p-6 lg:p-10 relative z-10">
        <div className="max-w-7xl mx-auto space-y-10">

          {/* Main Title Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-orange-100 pb-8">
            <div className="space-y-1">
              <h2 className="text-3xl font-black text-slate-950 tracking-tighter uppercase">{activePanel}</h2>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Central Operations Grid</p>
            </div>
            <div className="flex items-center space-x-3 bg-white p-3 rounded-2xl border border-orange-100 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600 text-lg font-black shadow-inner border border-orange-100">A</div>
              <div className="text-right">
                <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Signed in as</p>
                <p className="text-[10px] font-black text-slate-950 uppercase tracking-widest">Super Admin</p>
              </div>
            </div>
          </div>

          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {activePanel === 'Overview' && (
              <div className="space-y-10">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                  {[
                    { label: 'Total Users', value: stats.totalUsers, icon: 'fa-user-group' },
                    { label: 'VerifiedPGs', value: stats.verifiedListings, icon: 'fa-house-circle-check' },
                    { label: 'Revenue', value: stats.totalRevenue, prefix: '₹', icon: 'fa-hand-holding-dollar' },
                    { label: 'Escrow', value: stats.activeEscrow, prefix: '₹', icon: 'fa-building-shield' }
                  ].map((kpi, idx) => (
                    <div key={idx} className="bg-white p-6 rounded-[2rem] border border-orange-50 flex flex-col justify-between h-36 group hover:border-orange-500/30 transition-all shadow-2xl shadow-orange-100/50">
                      <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600 group-hover:bg-orange-600 group-hover:text-white transition-all duration-500"><i className={`fas ${kpi.icon} text-lg`}></i></div>
                      <div>
                        <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">{kpi.label}</p>
                        <p className="text-2xl font-black text-slate-950 group-hover:text-orange-600 transition-colors tracking-tighter">
                          {kpi.prefix && <span className="text-sm mr-0.5 text-gray-400">{kpi.prefix}</span>}
                          <Counter end={kpi.value} />
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-orange-50 p-8 relative overflow-hidden shadow-2xl shadow-orange-100/50">
                    <div className="flex items-center justify-between mb-8">
                      <h4 className="text-[10px] font-black text-slate-950 uppercase tracking-widest">Activity Trend</h4>
                      <div className="flex space-x-2 text-[9px] font-black uppercase text-gray-400">
                        <span className="flex items-center"><span className="w-2 h-2 rounded-full bg-orange-600 mr-2"></span> Bookings</span>
                        <span className="flex items-center ml-4"><span className="w-2 h-2 rounded-full bg-orange-200 mr-2"></span> Visits</span>
                      </div>
                    </div>
                    <div className="h-48 flex items-end justify-between gap-3 px-2">
                      {[50, 40, 80, 60, 45, 90, 70, 85, 30, 95, 20, 65].map((h, i) => (
                        <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
                          <div className="w-full bg-orange-50 rounded-t-lg relative">
                            <div className="absolute bottom-0 w-full bg-orange-600/20 rounded-t-lg group-hover:bg-orange-600 transition-all duration-500" style={{ height: `${h}%` }}></div>
                          </div>
                          <span className="text-[7px] font-black text-gray-400 uppercase">{['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'][i]}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="bg-white rounded-[2.5rem] border border-orange-50 p-8 shadow-2xl shadow-orange-100/50">
                    <h4 className="text-[10px] font-black text-slate-950 uppercase tracking-widest mb-6">Recent Status</h4>
                    <div className="space-y-4">
                      {[
                        { node: 'User ID_829', action: 'New Booking', time: '2m ago', color: 'orange' },
                        { node: 'Prop ID_102', action: 'Verified', time: '14m ago', color: 'green' },
                        { node: 'User ID_331', action: 'Profile Sync', time: '28m ago', color: 'blue' },
                        { node: 'System', action: 'Backup Sync', time: '1h ago', color: 'gray' }
                      ].map((log, i) => (
                        <div key={i} className="flex items-center justify-between p-3 rounded-2xl bg-orange-50 border border-transparent hover:border-orange-100 transition-all">
                          <div>
                            <p className="text-[10px] font-black text-slate-950 uppercase tracking-tight">{log.node}</p>
                            <p className="text-[8px] text-gray-400 font-bold uppercase tracking-widest">{log.action}</p>
                          </div>
                          <span className="text-[8px] font-black text-gray-400 uppercase">{log.time}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activePanel === 'Verify Stays' && (
              <div className="space-y-8">
                <div className="bg-white/5 backdrop-blur-2xl rounded-[2.5rem] border border-white/5 overflow-hidden shadow-2xl">
                  <div className="p-8 border-b border-orange-50 flex items-center justify-between">
                    <h3 className="text-[10px] font-black text-orange-600 uppercase tracking-widest">Pending Approvals ({properties.filter(p => !p.isVerified).length})</h3>
                    <button className="text-[9px] font-black text-orange-600 uppercase tracking-widest hover:underline">Refresh List</button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-orange-50 border-b border-orange-100">
                        <tr>
                          <th className="px-8 py-5 text-[11px] font-black text-slate-900 uppercase tracking-widest">Property Stay</th>
                          <th className="px-8 py-5 text-[11px] font-black text-slate-900 uppercase tracking-widest">Owner UID</th>
                          <th className="px-8 py-5 text-[11px] font-black text-slate-900 uppercase tracking-widest text-center">Hub</th>
                          <th className="px-8 py-5 text-right text-[11px] font-black text-slate-900 uppercase tracking-widest">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-orange-50">
                        {properties.filter(p => !p.isVerified).map(p => (
                          <tr key={p.id} className="hover:bg-orange-50 transition-all group/row">
                            <td className="px-8 py-6">
                              <div className="flex items-center space-x-5">
                                <img src={p.images[0]} className="w-12 h-12 rounded-xl object-cover grayscale group-hover/row:grayscale-0 transition-all duration-700 shadow-sm" alt="" />
                                <div>
                                  <p className="text-[11px] font-black uppercase text-slate-950 tracking-tight">{p.title}</p>
                                  <p className="text-[8px] font-bold text-orange-600 uppercase tracking-widest">{p.type} · {p.gender}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-8 py-6">
                              <p className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">{p.ownerId.substring(0, 10)}</p>
                            </td>
                            <td className="px-8 py-6 text-center">
                              <p className="text-[10px] font-black text-slate-950 uppercase tracking-widest">{p.area}</p>
                            </td>
                            <td className="px-8 py-6 text-right">
                              <button onClick={() => { setPendingVerifyData({ id: p.id, state: true }); setIsVerifyConfirmOpen(true); }} className="bg-orange-600 text-white px-8 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] hover:bg-orange-500 transition-all shadow-lg active:scale-95">Approve</button>
                            </td>
                          </tr>
                        ))}
                        {properties.filter(p => !p.isVerified).length === 0 && (
                          <tr>
                            <td colSpan={4} className="py-24 text-center">
                              <i className="fas fa-circle-check text-3xl text-orange-600/20 mb-4 block"></i>
                              <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Queue Fully Verified</p>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="bg-white rounded-[2.5rem] border border-orange-50 overflow-hidden shadow-sm">
                  <div className="p-8 border-b border-orange-50 bg-orange-50">
                    <h3 className="text-[10px] font-black text-orange-600 uppercase tracking-widest">Live Network (Verified)</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <tbody className="divide-y divide-orange-50">
                        {properties.filter(p => p.isVerified).map(p => (
                          <tr key={p.id} className="hover:bg-orange-50 transition-all">
                            <td className="px-8 py-4"><p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{p.title}</p></td>
                            <td className="px-8 py-4 text-center text-green-600"><span className="text-[8px] font-black uppercase tracking-widest">Live Node</span></td>
                            <td className="px-8 py-4 text-right">
                              <button onClick={() => { setPendingVerifyData({ id: p.id, state: false }); setIsVerifyConfirmOpen(true); }} className="text-[8px] font-black text-red-500/60 uppercase tracking-widest hover:text-red-500">Revoke</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {['Bookings', 'Users', 'Security', 'Logs'].includes(activePanel) && (
              <div className="py-40 text-center bg-white rounded-[2.5rem] border border-orange-50 shadow-sm">
                <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <i className={`fas ${menuItems.find(i => i.id === activePanel)?.icon} text-3xl text-gray-300`}></i>
                </div>
                <p className="text-[11px] font-black text-slate-950 uppercase tracking-[0.4em]">Functional Hold</p>
                <p className="text-[9px] mt-3 font-bold text-orange-600/60 uppercase tracking-widest">Establishing Secure Uplink Sequence</p>
              </div>
            )}
          </div>
        </div>
      </main>

      <ConfirmModal isOpen={isBanConfirmOpen} onClose={() => setIsBanConfirmOpen(false)} onConfirm={executeBan} title="Confirm Access Cut" message="Disconnect this user from the platform immediately?" confirmText="Confirm cut" type="danger" />
      <ConfirmModal isOpen={isVerifyConfirmOpen} onClose={() => setIsVerifyConfirmOpen(false)} onConfirm={executeVerify} title="Verify Stay" message="Update property verification status for the network?" confirmText="Authorize" type="info" />
    </div>
  );
};

export default AdminDashboard;
