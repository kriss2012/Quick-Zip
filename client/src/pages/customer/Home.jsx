import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import BottomNav from '../../components/BottomNav';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import { Search, ChevronRight, Zap, Clock, ShieldCheck, Star } from 'lucide-react';

const Home = () => {
  const { addToCart } = useCart();

  const { data: featuredProducts, isLoading: productsLoading } = useQuery({
    queryKey: ['products', 'featured'],
    queryFn: async () => {
      const { data } = await api.get('/products/featured');
      return data;
    },
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await api.get('/products/categories');
      return data;
    },
  });

  return (
    <div className="pb-24">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 mt-6 space-y-8 animate-slide-up">
        {/* Hero Section */}
        <section className="relative rounded-3xl overflow-hidden bg-gradient-premium p-8 md:p-12 border border-white/10 shadow-2xl">
          <div className="relative z-10 max-w-lg space-y-6">
            <div className="inline-flex items-center gap-2 bg-primary/20 text-primary px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest border border-primary/20">
              <Zap size={14} className="fill-current" /> Instant Delivery
            </div>
            <h1 className="text-5xl md:text-6xl font-black leading-none text-white tracking-tighter">
              ZIPPED TO YOUR DOOR IN <span className="text-primary">MINUTES.</span>
            </h1>
            <p className="text-lg text-gray-400 font-medium max-w-sm">
              Fresh groceries, daily essentials, and healthy snacks delivered within 10km of our warehouse.
            </p>
            <Link to="/shop" className="btn-primary w-fit px-8 py-4 text-lg">
              Order Now <ChevronRight size={20} />
            </Link>
          </div>
          
          {/* Abstract Bg decorations */}
          <div className="absolute top-0 right-0 w-1/2 h-full opacity-20 pointer-events-none">
            <div className="absolute top-10 right-10 w-64 h-64 bg-primary rounded-full blur-[100px]" />
            <div className="absolute bottom-10 right-40 w-40 h-40 bg-accent rounded-full blur-[80px]" />
          </div>
        </section>

        {/* Features Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { icon: <Clock className="text-primary" />, title: '15 Min Delivery', desc: 'Fastest in your area' },
            { icon: <ShieldCheck className="text-primary" />, title: 'Fresh Guarantee', desc: 'Handpicked quality' },
            { icon: <Zap className="text-primary" />, title: 'No Minimum Order', desc: 'Order what you need' },
          ].map((f, i) => (
            <div key={i} className="glass-card flex items-center gap-4 p-5">
              <div className="bg-white/5 p-3 rounded-2xl">{f.icon}</div>
              <div>
                <h3 className="font-bold text-white leading-tight">{f.title}</h3>
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Categories Strip */}
        <section className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-2xl font-black uppercase tracking-tighter">Quick Categories</h2>
            <Link to="/shop" className="text-primary text-xs font-black uppercase tracking-widest flex items-center gap-1">
              View All <ChevronRight size={14} />
            </Link>
          </div>
          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
            {categories?.map((cat, i) => (
              <Link 
                key={i} 
                to={`/shop?category=${cat.name}`}
                className="flex-shrink-0 group flex flex-col items-center gap-3"
              >
                <div className="h-20 w-20 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-center group-hover:bg-primary transition-all duration-300">
                  <span className="text-3xl grayscale group-hover:grayscale-0 transition-all">🍎</span>
                </div>
                <span className="text-[11px] font-black uppercase tracking-widest text-gray-500 group-hover:text-white transition-all text-center">
                  {cat.name}
                </span>
              </Link>
            ))}
            {!categories && [1,2,3,4,5,6].map(v => (
              <div key={v} className="h-20 w-20 bg-white/5 rounded-2xl border border-white/10 animate-pulse" />
            ))}
          </div>
        </section>

        {/* Featured Products */}
        <section className="space-y-6">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-2xl font-black uppercase tracking-tighter">Fresh Arrivals</h2>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {productsLoading ? (
              [1,2,3,4,5].map(v => (
                <div key={v} className="h-64 glass-card animate-pulse" />
              ))
            ) : (
              featuredProducts?.map((item) => (
                <div key={item.id} className="glass-card group hover:border-primary/50 transition-all p-3 space-y-3 relative overflow-hidden flex flex-col">
                  {/* Image Placeholder */}
                  <div className="relative aspect-square rounded-xl overflow-hidden bg-white/5 border border-white/5">
                    <img 
                      src={item.imageUrl || `https://via.placeholder.com/400?text=${item.name}`} 
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-all duration-500"
                    />
                    {item.mrp > item.price && (
                      <span className="absolute top-2 left-2 bg-accent text-[10px] font-black px-2 py-0.5 rounded-full text-white uppercase tracking-tighter">
                        {Math.round(((item.mrp - item.price) / item.mrp) * 100)}% OFF
                      </span>
                    )}
                  </div>
                  
                  <div className="flex-grow">
                    <h3 className="font-bold text-sm leading-tight line-clamp-2">{item.name}</h3>
                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mt-1">{item.unit}</p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2">
                    <div>
                      <span className="text-lg font-black text-white">₹{item.price}</span>
                      {item.mrp > item.price && (
                        <span className="text-xs text-gray-500 line-through ml-1.5">₹{item.mrp}</span>
                      )}
                    </div>
                    <button 
                      onClick={() => addToCart(item)}
                      className="bg-primary hover:bg-yellow-400 text-charcoal h-9 w-9 flex items-center justify-center rounded-xl transition-all shadow-lg active:scale-90"
                    >
                      <Zap size={18} className="fill-current" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  );
};

export default Home;
