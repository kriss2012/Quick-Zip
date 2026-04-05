import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Bike, Star, Award, TrendingUp, History, Package, DollarSign, LogOut, ShieldCheck, HelpCircle, ChevronRight, Phone } from 'lucide-react';

const RiderProfile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const { data: stats } = useQuery({
    queryKey: ['rider', 'stats'],
    queryFn: async () => {
      const { data } = await api.get('/rider/stats');
      return data;
    },
  });

  return (
    <div className="min-h-screen bg-charcoal text-white pb-24">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-charcoal/80 backdrop-blur-md border-b border-white/10 px-4 py-4 flex items-center justify-between">
        <h1 className="text-xl font-black uppercase tracking-tighter">Rider <span className="text-primary">Profile</span></h1>
        <button 
           onClick={() => { logout(); navigate('/login'); }}
           className="text-accent text-[10px] font-black uppercase tracking-widest flex items-center gap-1 bg-accent/10 py-1.5 px-4 rounded-full border border-accent/20"
        >
           <LogOut size={14} /> Logout
        </button>
      </header>

      <main className="max-w-3xl mx-auto px-4 mt-8 space-y-8 animate-slide-up">
        {/* Profile Card */}
        <section className="glass-card p-6 flex flex-col md:flex-row items-center gap-6 border-primary/20">
           <div className="relative group">
              <div className="absolute inset-0 bg-primary/20 rounded-3xl blur-xl group-hover:bg-primary/30 transition-all" />
              <div className="relative h-28 w-28 rounded-3xl bg-primary flex items-center justify-center text-charcoal text-5xl font-black shadow-2xl">
                 {user?.name?.[0] || 'R'}
              </div>
              <div className="absolute -bottom-2 -right-2 bg-charcoal p-1.5 rounded-xl border border-white/10 shadow-lg">
                 <div className="bg-primary h-6 w-6 rounded-lg flex items-center justify-center text-charcoal shadow-inner">
                    <Star size={12} className="fill-current" />
                 </div>
              </div>
           </div>
           
           <div className="text-center md:text-left flex-grow space-y-2">
              <h2 className="text-3xl font-black capitalize tracking-tighter">{user?.name}</h2>
              <p className="text-sm text-gray-500 font-medium leading-none flex items-center justify-center md:justify-start gap-2">
                 <Bike size={16} className="text-primary" /> Active Quick-Zip Rider • MH12 AB 1234
              </p>
              <div className="flex items-center justify-center md:justify-start gap-3 mt-4">
                 <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5">
                    <Award size={12} className="text-primary" /> Pro-Zip Gold
                 </span>
                 <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5">
                    <ShieldCheck size={12} className="text-primary" /> Verified
                 </span>
              </div>
           </div>
        </section>

        {/* Lifetime Stats */}
        <section className="grid grid-cols-2 gap-4">
           <div className="glass-card p-6 border-white/5 text-center space-y-2">
              <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Lifetime Earnings</p>
              <p className="text-3xl font-black text-white tracking-tighter">₹{stats?.totalEarnings?.toLocaleString() || 0}</p>
           </div>
           <div className="glass-card p-6 border-white/5 text-center space-y-2">
               <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Deliveries Done</p>
               <p className="text-3xl font-black text-white tracking-tighter">{stats?.totalDeliveries || 0}</p>
           </div>
        </section>

        {/* Dashboard Links */}
        <section className="space-y-3">
           <h3 className="text-sm font-black text-gray-500 uppercase tracking-widest px-1">Performance Details</h3>
           <div className="space-y-2">
              {[
                { icon: <TrendingUp size={18} />, label: 'Earning Analytics', val: 'Target Achieved' },
                { icon: <History size={18} />, label: 'Duty Logs', val: '142 Hrs Total' },
                { icon: <HelpCircle size={18} />, label: 'Rider Support', val: '24/7 Helpline' },
              ].map((item, i) => (
                <button key={i} className="w-full glass-card p-4 flex items-center justify-between hover:bg-white/10 transition-all border border-white/5 group">
                   <div className="flex items-center gap-4">
                      <div className="text-gray-500 group-hover:text-primary transition-all">{item.icon}</div>
                      <div className="text-left">
                         <p className="font-black text-sm tracking-tight text-white">{item.label}</p>
                         <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-0.5">{item.val}</p>
                      </div>
                   </div>
                   <ChevronRight size={18} className="text-gray-700" />
                </button>
              ))}
           </div>
        </section>

        {/* Support Banner */}
        <div className="bg-gradient-to-r from-primary to-yellow-500 rounded-3xl p-6 flex items-center justify-between shadow-2xl shadow-primary/20 group cursor-pointer active:scale-95 transition-all">
           <div className="space-y-1">
              <h4 className="text-charcoal font-black uppercase tracking-tighter text-xl">Need Assistance?</h4>
              <p className="text-charcoal/70 text-xs font-bold uppercase tracking-widest">Connect with fleet manager</p>
           </div>
           <div className="h-12 w-12 bg-charcoal text-primary rounded-2xl flex items-center justify-center group-hover:scale-110 transition-all">
              <Phone size={24} />
           </div>
        </div>
      </main>

      {/* Simplified Mobile Nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-charcoal/90 backdrop-blur-xl border-t border-white/5 md:hidden">
        <div className="flex items-center justify-around py-4">
          <button onClick={() => navigate('/rider/dashboard')} className="flex flex-col items-center gap-1 text-gray-500">
            <Zap size={22} />
            <span className="text-[10px] font-black uppercase tracking-widest">Feed</span>
          </button>
          <button onClick={() => navigate('/rider/active')} className="flex flex-col items-center gap-1 text-gray-500">
            <Navigation size={22} />
            <span className="text-[10px] font-black uppercase tracking-widest">Active</span>
          </button>
          <button onClick={() => navigate('/rider/earnings')} className="flex flex-col items-center gap-1 text-gray-500">
            <DollarSign size={22} />
            <span className="text-[10px] font-black uppercase tracking-widest">Wallet</span>
          </button>
          <button onClick={() => navigate('/rider/profile')} className="flex flex-col items-center gap-1 text-primary">
             <Star size={22} className="fill-current" />
             <span className="text-[10px] font-black uppercase tracking-widest">Stats</span>
          </button>
        </div>
      </nav>
    </div>
  );
};

export default RiderProfile;
