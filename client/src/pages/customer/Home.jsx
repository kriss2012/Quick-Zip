import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../../components/Navbar';
import BottomNav from '../../components/BottomNav';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import { 
  Search, ChevronRight, Zap, Clock, ShieldCheck, 
  Star, ShoppingBag, ArrowRight, Tag, Info
} from 'lucide-react';
import { cn } from '../../utils/cn';

import ProductCard from '../../components/ProductCard';
import banner1 from '../../assets/banner1.png';

const Home = () => {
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

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <div className="min-h-screen pb-28 bg-white selection:bg-primary/30">
      <Navbar />
      
      <motion.main 
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="max-w-7xl mx-auto px-4 mt-6 space-y-16"
      >
        {/* Banner Section - Professional Hero */}
        <motion.section 
          variants={itemVariants}
          className="relative rounded-[2.5rem] overflow-hidden group shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-gray-100"
        >
          <div className="aspect-[2.5/1] md:aspect-[3.5/1] relative overflow-hidden bg-[#FBFBFB]">
             <img src={banner1} alt="Fresh Deals" className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-[2s] ease-out" />
             <div className="absolute inset-0 bg-gradient-to-r from-white via-white/40 to-transparent pointer-events-none" />
             
             <div className="absolute inset-y-0 left-8 md:left-20 flex flex-col justify-center max-w-lg space-y-6">
                <motion.div 
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="inline-flex items-center gap-2 bg-blinkit-green/10 text-blinkit-green px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] border border-blinkit-green/10 backdrop-blur-xl"
                >
                  <Zap size={14} className="fill-current animate-pulse" /> Super-Fast Node.js & AWS Backend
                </motion.div>
                
                <div className="space-y-4">
                  <h1 className="text-4xl md:text-7xl font-black leading-[0.9] text-blinkit-text tracking-tighter uppercase">
                    GROCERIES <br /> 
                    <span className="text-primary italic">ZIPPED</span> <br /> 
                    <span className="text-gray-300">IN 10 MIN.</span>
                  </h1>
                  <p className="text-sm md:text-lg text-gray-500 font-medium max-w-sm leading-relaxed lowercase tracking-tight">
                    Experience the future of delivery. Shifted to <span className="text-blinkit-text font-bold">AWS Cloud</span> for 99.9% uptime and lightning speed.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-6 pt-4">
                  <Link to="/shop" className="btn-primary group !rounded-2xl px-12 py-5 shadow-xl hover:shadow-2xl transition-all">
                    Shop Now <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </Link>
                  
                  <div className="hidden sm:flex items-center gap-3 px-6 py-4 rounded-3xl bg-white/50 border border-gray-100 backdrop-blur-md">
                    <div className="flex -space-x-3">
                      {[1,2,3].map(i => (
                        <div key={i} className="h-10 w-10 rounded-full border-4 border-white bg-gray-100 overflow-hidden shadow-sm">
                          <img src={`https://i.pravatar.cc/100?u=${i}`} alt="user" />
                        </div>
                      ))}
                    </div>
                    <div className="text-[10px] uppercase font-black tracking-widest text-gray-400">
                       <span className="text-blinkit-text">10K+</span> Happy Customers
                    </div>
                  </div>
                </div>
             </div>
          </div>
        </motion.section>

        {/* Feature Highlights Grid - Professional Restyling */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { icon: <Clock />, label: '10 Min Speed', color: 'bg-orange-50 text-orange-600', sub: 'Lightning Fast' },
            { icon: <ShieldCheck />, label: 'Quality Check', color: 'bg-green-50 text-green-600', sub: 'Verified Fresh' },
            { icon: <Zap />, label: 'AWS Cloud', color: 'bg-blue-50 text-blue-600', sub: 'Infinite Uptime' },
            { icon: <Tag />, label: 'Daily Offers', color: 'bg-yellow-50 text-yellow-600', sub: 'Best Prices' },
          ].map((f, i) => (
            <div key={i} className="white-card flex flex-col items-center justify-center p-8 gap-4 group hover:bg-gray-50 transition-colors">
              <div className={cn("p-4 rounded-[2rem] transition-all group-hover:scale-110 group-hover:-rotate-3 shadow-sm", f.color)}>
                {React.cloneElement(f.icon, { size: 28 })}
              </div>
              <div className="text-center">
                 <span className="block text-[11px] font-black uppercase tracking-[0.2em] text-blinkit-text">{f.label}</span>
                 <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">{f.sub}</span>
              </div>
            </div>
          ))}
        </motion.div>

        {/* Dynamic Categories Section */}
        <motion.section variants={itemVariants} className="space-y-8">
          <div className="flex items-end justify-between border-l-4 border-primary pl-6">
            <div className="space-y-1">
              <span className="text-primary text-[10px] font-black uppercase tracking-[0.3em]">Curation</span>
              <h2 className="text-4xl font-black uppercase tracking-tighter leading-none text-blinkit-text lowercase">Category Shop</h2>
            </div>
            <Link to="/shop" className="text-blinkit-green font-bold text-sm hover:underline flex items-center gap-2">
              Explore Store <ArrowRight size={14} />
            </Link>
          </div>
          
          <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-9 gap-4 md:gap-8">
            {categories?.map((cat, i) => (
              <motion.div
                key={i}
                whileHover={{ scale: 1.05 }}
                className="flex-shrink-0"
              >
                <Link 
                  to={`/shop?category=${cat.name}`}
                  className="group flex flex-col items-center gap-2"
                >
                  <div className={cn(
                    "aspect-square w-full rounded-3xl md:rounded-[2.5rem] border flex items-center justify-center group-hover:shadow-lg transition-all duration-500 overflow-hidden p-2",
                    i % 2 === 0 ? "bg-[#FFF9E6] border-yellow-50" : "bg-[#F3F9FF] border-blue-50"
                  )}>
                    <span className="text-3xl md:text-5xl z-10 filter drop-shadow-md group-hover:scale-110 transition-transform">
                      {cat.name.includes('Fruits') ? '🍎' : 
                       cat.name.includes('Dairy') ? '🥛' : 
                       cat.name.includes('Snacks') ? '🍿' : 
                       cat.name.includes('Beverages') ? '🥤' : 
                       cat.name.includes('Personal') ? '🧴' : '📦'}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-blinkit-text text-center leading-tight lowercase">
                    {cat.name}
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Featured Products Showcase */}
        <motion.section variants={itemVariants} className="space-y-8">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
               <h2 className="text-3xl font-black text-blinkit-text tracking-tight lowercase">restocked daily</h2>
               <p className="text-xs text-gray-400 font-medium lowercase">lowest prices across Kharadi</p>
            </div>
            <Link to="/shop" className="text-blinkit-green font-bold text-sm hover:underline">See all 2.5k+ items</Link>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-8">
            {productsLoading ? (
              [1,2,3,4,5,6].map(v => (
                <div key={v} className="h-64 bg-gray-50 animate-pulse rounded-xl" />
              ))
            ) : (
              featuredProducts?.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))
            )}
          </div>
        </motion.section>

        {/* App Promo / Realism Boost Overhaul */}
        <motion.section variants={itemVariants} className="pt-10">
           <div className="bg-[#1A1A1A] rounded-[3.5rem] p-12 md:p-20 flex flex-col md:flex-row items-center gap-16 border border-gray-100 overflow-hidden relative shadow-2xl">
              {/* Patterns */}
              <div className="absolute top-0 right-0 w-full h-full opacity-10 pointer-events-none">
                 <div className="absolute -top-20 -right-20 w-[40rem] h-[40rem] bg-primary rounded-full blur-[120px]" />
              </div>
              
              <div className="space-y-8 flex-1 relative z-10">
                 <div className="inline-flex items-center gap-2 bg-primary text-black px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest">
                    Quick-Zip Mobile
                 </div>
                 <h2 className="text-5xl md:text-7xl font-black uppercase tracking-tighter text-white leading-[0.9]">Zip App <br /> <span className="text-primary italic">Now Beta</span></h2>
                 <p className="text-gray-400 max-w-md font-medium text-lg lowercase leading-relaxed">Download our app for exclusive "Quick Deals" and real-time delivery tracking with <span className="text-white">AWS pinpoint</span> integration.</p>
                 
                 <div className="flex flex-wrap gap-4">
                    <div className="h-14 w-44 bg-black/50 border border-white/10 rounded-2xl flex items-center justify-center gap-3 grayscale opacity-30 cursor-not-allowed">
                       <Zap className="fill-current text-white" /> <span className="text-[10px] font-black uppercase tracking-widest text-white">App Store</span>
                    </div>
                    <div className="h-14 w-44 bg-black/50 border border-white/10 rounded-2xl flex items-center justify-center gap-3 grayscale opacity-30 cursor-not-allowed">
                       <ShoppingBag className="fill-current text-white" /> <span className="text-[10px] font-black uppercase tracking-widest text-white">Play Store</span>
                    </div>
                 </div>
              </div>
              
              <div className="relative flex-1 flex justify-center scale-110">
                 <div className="w-72 h-[32rem] bg-white border-[12px] border-[#222] rounded-[3.5rem] shadow-[0_40px_100px_rgba(0,0,0,0.4)] relative overflow-hidden">
                    <div className="absolute top-4 left-1/2 -translate-x-1/2 w-1/3 h-6 bg-[#222] rounded-full" />
                    <div className="p-6 pt-12 space-y-6">
                       <div className="h-4 w-1/2 bg-gray-100 rounded-full" />
                       <div className="aspect-[4/5] w-full bg-primary/10 rounded-3xl border-2 border-primary/20 flex items-center justify-center">
                          <Zap size={40} className="text-primary animate-bounce" />
                       </div>
                       <div className="space-y-3">
                          <div className="h-4 w-full bg-gray-50 rounded-full" />
                          <div className="h-4 w-3/4 bg-gray-50 rounded-full" />
                          <div className="h-12 w-full bg-blinkit-green rounded-2xl shadow-lg mt-4" />
                       </div>
                    </div>
                 </div>
                 {/* Floating Glows */}
                 <div className="absolute -z-10 w-96 h-96 bg-primary/20 blur-[120px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              </div>
           </div>
        </motion.section>
      </motion.main>

      <BottomNav />
    </div>
  );
};

export default Home;

