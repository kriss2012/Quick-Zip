import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { ArrowLeft, DollarSign, Calendar, TrendingUp, ChevronRight, Wallet, History, Zap } from 'lucide-react';

const Earnings = () => {
  const navigate = useNavigate();
  const { data } = useQuery({
    queryKey: ['rider', 'earnings'],
    queryFn: async () => {
      const { data } = await api.get('/rider/earnings');
      return data;
    },
  });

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
      <header className="sticky top-0 z-50 bg-charcoal/80 backdrop-blur-md border-b border-white/10 px-4 py-4 flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-gray-400 hover:text-white transition-all">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-xl font-black uppercase tracking-tighter">Your <span className="text-primary">Wallet</span></h1>
      </header>

      <main className="max-w-3xl mx-auto px-4 mt-8 space-y-6 animate-slide-up">
        {/* Balance Card */}
        <section className="relative rounded-3xl bg-gradient-premium p-8 border border-primary/20 shadow-2xl overflow-hidden group">
          <div className="relative z-10 space-y-6">
            <div className="flex items-center justify-between text-gray-400 font-black uppercase text-[10px] tracking-widest">
               <span>Withdrawable Balance</span>
               <Wallet size={16} />
            </div>
            <div className="space-y-1">
               <h2 className="text-5xl font-black text-white tracking-tighter">₹{stats?.totalEarnings || 0}</h2>
               <p className="text-xs text-primary font-bold uppercase tracking-widest flex items-center gap-1">
                  <TrendingUp size={12} /> +12% from last week
               </p>
            </div>
            <button className="btn-primary w-full h-12 text-sm uppercase tracking-widest font-black shadow-primary/20">
               Withdraw to UPI
            </button>
          </div>
          
          {/* Abstract Bg decorations */}
          <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-primary/10 rounded-full blur-[60px] group-hover:bg-primary/20 transition-all duration-700" />
        </section>

        {/* Stats Row */}
        <div className="grid grid-cols-2 gap-4">
           <div className="glass-card p-5 space-y-2">
              <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Today's Pay</p>
              <p className="text-2xl font-black text-white">₹{stats?.todayEarnings || 0}</p>
           </div>
           <div className="glass-card p-5 space-y-2">
              <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Weekly Goal</p>
              <p className="text-2xl font-black text-white">₹5000</p>
              <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                 <div className="h-full bg-primary" style={{ width: '35%' }} />
              </div>
           </div>
        </div>

        {/* History */}
        <section className="space-y-4">
           <div className="flex items-center justify-between px-1">
              <h3 className="text-sm font-black text-gray-500 uppercase tracking-widest flex items-center gap-2">
                 <History size={16} /> Payout History
              </h3>
              <button className="text-gray-500 hover:text-white transition-all"><Calendar size={18} /></button>
           </div>
           
           <div className="space-y-3">
              {data?.earnings?.length === 0 ? (
                 <div className="bg-white/5 border border-white/10 rounded-2xl p-12 text-center text-gray-600">
                    <p className="font-bold uppercase tracking-widest text-[10px]">No payouts found yet</p>
                 </div>
              ) : (
                data?.earnings?.map((e) => (
                  <div key={e.id} className="glass-card p-4 flex items-center justify-between hover:bg-white/10 transition-all border border-white/5">
                    <div className="flex items-center gap-4">
                       <div className="h-12 w-12 bg-white/5 rounded-2xl flex items-center justify-center text-primary">
                          <Zap size={20} className="fill-current" />
                       </div>
                       <div>
                          <p className="font-black text-white uppercase tracking-wider text-sm">{e.order?.orderNumber}</p>
                          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-0.5">
                             {new Date(e.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                          </p>
                       </div>
                    </div>
                    <div className="text-right">
                       <p className="text-lg font-black text-white leading-none">+₹{e.amount}</p>
                       <p className={`text-[8px] font-black uppercase tracking-widest mt-1 ${e.settled ? 'text-primary' : 'text-gray-500'}`}>
                          {e.settled ? 'Settled' : 'Pending'}
                       </p>
                    </div>
                  </div>
                ))
              )}
           </div>
        </section>
      </main>

      {/* Simplified Mobile Nav for Rider pages */}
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
          <button onClick={() => navigate('/rider/earnings')} className="flex flex-col items-center gap-1 text-primary">
            <DollarSign size={22} className="fill-current" />
            <span className="text-[10px] font-black uppercase tracking-widest">Wallet</span>
          </button>
          <button onClick={() => navigate('/rider/profile')} className="flex flex-col items-center gap-1 text-gray-500">
             <Star size={22} />
             <span className="text-[10px] font-black uppercase tracking-widest">Stats</span>
          </button>
        </div>
      </nav>
    </div>
  );
};

export default Earnings;
