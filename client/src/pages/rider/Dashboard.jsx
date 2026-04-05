import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import api from '../../services/api';
import socket from '../../services/socket';
import { Power, MapPin, Package, Navigation, DollarSign, Star, Clock, ChevronRight, Zap } from 'lucide-react';

const RiderDashboard = () => {
  const [isOnline, setIsOnline] = useState(false);
  const [newOrder, setNewOrder] = useState(null);
  const [timer, setTimer] = useState(30);
  const navigate = useNavigate();

  const { data: stats, refetch: refetchStats } = useQuery({
    queryKey: ['rider', 'stats'],
    queryFn: async () => {
      const { data } = await api.get('/rider/stats');
      setIsOnline(data.isOnline);
      return data;
    },
  });

  useEffect(() => {
    socket.on('rider:new_order', (order) => {
      setNewOrder(order);
      setTimer(30);
      // Play sound in a real app
    });

    return () => socket.off('rider:new_order');
  }, []);

  useEffect(() => {
    let interval;
    if (newOrder && timer > 0) {
      interval = setInterval(() => setTimer(t => t - 1), 1000);
    } else if (timer === 0) {
      setNewOrder(null);
    }
    return () => clearInterval(interval);
  }, [newOrder, timer]);

  const toggleOnline = async () => {
    try {
      const nextStatus = !isOnline;
      await api.post('/rider/status', { isOnline: nextStatus });
      setIsOnline(nextStatus);
      toast.success(nextStatus ? "You're now online! 🛵" : "You're offline.");
      socket.emit('rider:status', { riderId: stats?.id, isOnline: nextStatus });
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const acceptOrder = async (orderId) => {
    try {
      await api.post(`/rider/orders/${orderId}/accept`);
      toast.success('Order accepted! ⚡');
      setNewOrder(null);
      navigate(`/rider/active`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to accept order');
      setNewOrder(null);
    }
  };

  return (
    <div className="min-h-screen bg-charcoal text-white pb-12">
      {/* Rider Header */}
      <header className="sticky top-0 z-50 bg-charcoal/80 backdrop-blur-md border-b border-white/10 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-primary p-2 rounded-xl text-charcoal">
            <Zap size={20} className="fill-current" />
          </div>
          <div>
            <h1 className="text-xl font-black uppercase tracking-tighter leading-none">Rider <span className="text-primary">App</span></h1>
            <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mt-1">Quick-Zip Logistics</p>
          </div>
        </div>

        <button 
          onClick={toggleOnline}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-black text-xs uppercase tracking-widest transition-all ${
            isOnline ? 'bg-primary text-charcoal shadow-[0_0_20px_rgba(255,214,0,0.4)]' : 'bg-white/5 text-gray-500 hover:text-white border border-white/10'
          }`}
        >
          <Power size={14} />
          {isOnline ? 'Online' : 'Offline'}
        </button>
      </header>

      <main className="max-w-4xl mx-auto px-4 mt-8 space-y-6 animate-slide-up">
        {/* Earnings Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="glass-card p-4 space-y-2 border-primary/10">
            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Today's Earnings</p>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black text-white">₹{stats?.todayEarnings || 0}</span>
              <div className="bg-primary/20 text-primary p-1 rounded-lg"><DollarSign size={14} /></div>
            </div>
          </div>
          <div className="glass-card p-4 space-y-2 border-primary/10">
            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Total Orders</p>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black text-white">{stats?.totalDeliveries || 0}</span>
              <div className="bg-primary/20 text-primary p-1 rounded-lg"><Package size={14} /></div>
            </div>
          </div>
          <div className="glass-card p-4 space-y-2 border-primary/10">
            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Rider Rating</p>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black text-white">{stats?.rating || 5.0}</span>
              <div className="bg-primary/20 text-primary p-1 rounded-lg"><Star size={14} className="fill-current" /></div>
            </div>
          </div>
          <div className="glass-card p-4 space-y-2 border-primary/10">
            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">In Range</p>
            <div className="flex items-center gap-2 text-white">
              <span className="text-2xl font-black">10 KM</span>
              <div className="bg-primary/20 text-primary p-1 rounded-lg"><Navigation size={14} /></div>
            </div>
          </div>
        </div>

        {/* Status Prompt */}
        {!isOnline && (
          <div className="glass-card bg-primary/5 border-primary/20 p-8 text-center space-y-4">
            <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto text-primary">
              <Power size={32} />
            </div>
            <div className="space-y-1">
              <h2 className="text-2xl font-black uppercase tracking-tighter">You're Offline</h2>
              <p className="text-gray-400 font-medium max-w-xs mx-auto text-sm">Go online to start receiving instant delivery requests near you.</p>
            </div>
            <button onClick={toggleOnline} className="btn-primary mx-auto px-8">Go Online Now</button>
          </div>
        )}

        {/* Incoming Order Modal/Card */}
        {newOrder && (
          <div className="fixed inset-x-4 bottom-8 md:bottom-auto md:top-24 md:left-1/2 md:-translate-x-1/2 md:max-w-md z-[100] animate-bounce-in">
            <div className="bg-primary text-charcoal rounded-3xl p-6 shadow-[0_0_60px_rgba(255,214,0,0.5)] border-4 border-charcoal relative overflow-hidden">
              {/* Progress Bar Timer */}
              <div 
                className="absolute top-0 left-0 h-1.5 bg-black/20 transition-all duration-1000 ease-linear" 
                style={{ width: `${(timer / 30) * 100}%` }} 
              />
              
              <div className="flex items-center justify-between mb-4">
                <span className="bg-black/10 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1">
                  <Clock size={12} /> {timer}s Left
                </span>
                <span className="bg-black text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
                  New Order
                </span>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Delivery to</p>
                  <h3 className="text-2xl font-black flex items-start gap-2 tracking-tighter">
                    <MapPin size={24} className="mt-1 flex-shrink-0" />
                    {newOrder.address}
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-4 bg-black/5 p-4 rounded-2xl border border-black/5">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Payout</p>
                    <p className="text-2xl font-black tracking-tighter">₹{newOrder.amount}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Items</p>
                    <p className="text-2xl font-black tracking-tighter">{newOrder.items?.length || 0} Items</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button 
                    onClick={() => setNewOrder(null)}
                    className="flex-1 py-4 bg-charcoal/10 hover:bg-charcoal/20 rounded-2xl font-black uppercase tracking-widest text-xs transition-all border border-charcoal/10"
                  >
                    Skip
                  </button>
                  <button 
                    onClick={() => acceptOrder(newOrder.orderId)}
                    className="flex-[2] py-4 bg-charcoal text-white rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-xl hover:scale-[1.05] active:scale-95"
                  >
                    Accept Order
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Recent Activity / Waiting State */}
        {isOnline && !newOrder && (
          <div className="space-y-4">
             <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-gray-500 uppercase tracking-widest">Active Status</h3>
                <span className="flex items-center gap-1 text-[10px] font-black text-primary animate-pulse uppercase tracking-widest">
                  <div className="h-2 w-2 bg-primary rounded-full" /> Waiting for requests...
                </span>
             </div>
             
             <div className="glass-card p-6 border-white/5 space-y-6">
                <div className="flex flex-col items-center justify-center text-center space-y-4 py-12">
                   <div className="relative">
                      <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping" />
                      <div className="relative h-20 w-20 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                         <Navigation size={32} />
                      </div>
                   </div>
                   <div className="space-y-1">
                      <h4 className="text-lg font-black uppercase tracking-tighter">Searching for orders</h4>
                      <p className="text-xs text-gray-500 font-medium">Keep your phone screen on for fastest updates</p>
                   </div>
                </div>
             </div>
          </div>
        )}
      </main>

      {/* Rider Navigation (Simplified) */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-charcoal/90 backdrop-blur-xl border-t border-white/5 md:hidden">
        <div className="flex items-center justify-around py-4">
          <button onClick={() => navigate('/rider/dashboard')} className="flex flex-col items-center gap-1 text-primary">
            <Zap size={22} className="fill-current" />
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
          <button onClick={() => navigate('/rider/profile')} className="flex flex-col items-center gap-1 text-gray-500">
            <Star size={22} />
            <span className="text-[10px] font-black uppercase tracking-widest">Stats</span>
          </button>
        </div>
      </nav>
    </div>
  );
};

export default RiderDashboard;
