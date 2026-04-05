import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import BottomNav from '../../components/BottomNav';
import api from '../../services/api';
import { ShoppingBag, ChevronRight, Package, Clock, CheckCircle, XCircle } from 'lucide-react';

const OrderHistory = () => {
  const navigate = useNavigate();
  const { data: orders, isLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: async () => {
      const { data } = await api.get('/orders');
      return data;
    },
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'delivered': return 'text-primary bg-primary/10';
      case 'cancelled': return 'text-accent bg-accent/10';
      default: return 'text-white bg-white/10';
    }
  };

  if (isLoading) return <div className="h-screen w-screen flex items-center justify-center bg-charcoal"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;

  return (
    <div className="pb-24">
      <Navbar />
      
      <main className="max-w-3xl mx-auto px-4 mt-8 space-y-8 animate-slide-up">
        <h2 className="text-3xl font-black uppercase tracking-tighter px-1">Order History</h2>

        {orders?.length === 0 ? (
          <div className="h-[50vh] flex flex-col items-center justify-center text-center space-y-6">
            <div className="h-24 w-24 bg-white/5 rounded-full flex items-center justify-center text-gray-700">
              <ShoppingBag size={48} />
            </div>
            <div>
              <h3 className="text-xl font-black uppercase tracking-tighter">No orders yet</h3>
              <p className="text-gray-500 font-medium">Your order history will appear here once you place a zip.</p>
            </div>
            <Link to="/shop" className="btn-primary">Explore Products</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders?.map((order) => (
              <div 
                key={order.id}
                onClick={() => navigate(`/order/${order.id}`)}
                className="glass-card p-5 border border-white/5 hover:border-primary/30 transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 bg-white/5 rounded-2xl flex items-center justify-center text-primary">
                      <Package size={24} />
                    </div>
                    <div>
                      <h3 className="font-black text-white uppercase tracking-wider text-sm">#{order.orderNumber}</h3>
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest leading-none mt-1">
                        {new Date(order.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                  <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-current ${getStatusColor(order.status)}`}>
                    {order.status.replace('_', ' ')}
                  </div>
                </div>

                <div className="flex items-end justify-between">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Order Summary</p>
                    <p className="text-sm font-medium text-gray-300">
                      {order.items.slice(0, 2).map(i => i.product.name).join(', ')}
                      {order.items.length > 2 && ` +${order.items.length - 2} more`}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest leading-none mb-1">Total Paid</p>
                    <p className="text-xl font-black text-white leading-none">₹{order.total}</p>
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between group-hover:border-primary/20 transition-all">
                  <span className="text-[10px] font-black text-primary uppercase tracking-widest flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                    Track details <ChevronRight size={12} />
                  </span>
                  {order.status === 'delivered' ? (
                    <span className="text-[10px] text-gray-500 font-bold uppercase flex items-center gap-1"><CheckCircle size={12} /> Delivered</span>
                  ) : order.status === 'cancelled' ? (
                    <span className="text-[10px] text-gray-500 font-bold uppercase flex items-center gap-1"><XCircle size={12} /> Cancelled</span>
                  ) : (
                    <span className="text-[10px] text-primary font-bold uppercase flex items-center gap-1 animate-pulse"><Clock size={12} /> In Progress</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
};

export default OrderHistory;
