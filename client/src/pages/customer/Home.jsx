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
    <div className="min-h-screen pb-28 bg-charcoal selection:bg-primary/30">
      <Navbar />
      
      <motion.main 
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="max-w-7xl mx-auto px-4 mt-4 space-y-10"
      >
        {/* Banner Section / Mega Hero */}
        <motion.section 
          variants={itemVariants}
          className="relative rounded-[2.5rem] overflow-hidden bg-[#1A1A1A] p-8 md:p-14 border border-white/5 shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
        >
          <div className="relative z-10 max-w-xl space-y-8">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] border border-primary/20 backdrop-blur-xl"
            >
              <Zap size={14} className="fill-current animate-pulse" /> Super-Fast Node.js & AWS Backend
            </motion.div>
            
            <div className="space-y-4">
              <h1 className="text-6xl md:text-8xl font-black leading-[0.85] text-white tracking-tighter">
                GROCERIES <br /> 
                <span className="text-primary italic">ZIPPED</span> <br /> 
                <span className="text-gray-600">IN 10 MIN.</span>
              </h1>
              <p className="text-lg text-gray-400 font-medium max-w-sm leading-relaxed">
                Experience the future of delivery. Shifted to <span className="text-white font-bold">AWS Cloud</span> for 99.9% uptime and lightning speed.
              </p>
            </div>

            <div className="flex flex-wrap gap-4 pt-4">
              <Link to="/shop" className="btn-primary group !rounded-2xl px-10 py-5 text-lg shadow-[0_0_40px_rgba(255,214,0,0.2)]">
                Shop Essentials <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <div className="flex items-center gap-3 px-6 py-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                <div className="flex -space-x-3">
                  {[1,2,3].map(i => (
                    <div key={i} className="h-8 w-8 rounded-full border-2 border-charcoal bg-gray-600 overflow-hidden">
                      <img src={`https://i.pravatar.cc/100?u=${i}`} alt="user" />
                    </div>
                  ))}
                </div>
                <div className="text-[10px] uppercase font-black tracking-widest text-gray-400">
                   <span className="text-white">10K+</span> Happy Customers
                </div>
              </div>
            </div>
          </div>
          
          {/* Visual Decorations */}
          <div className="absolute top-0 right-0 w-full h-full pointer-events-none overflow-hidden">
            <div className="absolute -top-20 -right-20 w-[40rem] h-[40rem] bg-primary/20 rounded-full blur-[120px] animate-pulse" />
            <div className="absolute top-1/2 -right-40 w-96 h-96 bg-accent/20 rounded-full blur-[100px]" />
            
            {/* Floatings items mockup */}
            <motion.div 
               animate={{ y: [0, -20, 0] }}
               transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
               className="hidden lg:block absolute top-20 right-40 opacity-40 grayscale hover:grayscale-0 transition-all duration-700"
            >
              <ShoppingBag size={120} className="text-white stroke-[0.5]" />
            </motion.div>
          </div>
        </motion.section>

        {/* Feature Highlights Grid */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: <Clock />, label: '10 Min Speed', color: 'text-primary' },
            { icon: <ShieldCheck />, label: 'Quality Check', color: 'text-green-400' },
            { icon: <Zap />, label: 'Cloud Service', color: 'text-blue-400' },
            { icon: <Tag />, label: 'Daily Offers', color: 'text-accent' },
          ].map((f, i) => (
            <div key={i} className="glass-card hover:bg-white/10 transition-colors flex flex-col items-center justify-center p-6 gap-3 group">
              <div className={cn("p-4 rounded-3xl bg-white/5 border border-white/5 transition-all group-hover:scale-110 group-hover:bg-white/10", f.color)}>
                {React.cloneElement(f.icon, { size: 28 })}
              </div>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 group-hover:text-white transition-colors">{f.label}</span>
            </div>
          ))}
        </motion.div>

        {/* Dynamic Categories Section */}
        <motion.section variants={itemVariants} className="space-y-6">
          <div className="flex items-end justify-between px-2">
            <div className="space-y-1">
              <span className="text-primary text-[10px] font-black uppercase tracking-[0.3em]">Curation</span>
              <h2 className="text-4xl font-black uppercase tracking-tighter leading-none">Top Categories</h2>
            </div>
            <Link to="/shop" className="text-white/40 hover:text-primary transition-colors text-[10px] font-black uppercase tracking-widest flex items-center gap-2 pb-1">
              Explore Store <ArrowRight size={14} />
            </Link>
          </div>
          
          <div className="flex gap-4 overflow-x-auto no-scrollbar py-2 -mx-4 px-4 scroll-smooth">
            {categories?.map((cat, i) => (
              <motion.div
                key={i}
                whileHover={{ scale: 1.05, y: -5 }}
                className="flex-shrink-0"
              >
                <Link 
                  to={`/shop?category=${cat.name}`}
                  className="group flex flex-col items-center gap-4 w-28"
                >
                  <div className="h-28 w-full bg-white/5 rounded-[2rem] border border-white/10 flex items-center justify-center group-hover:bg-primary transition-all duration-500 overflow-hidden relative">
                    <span className="text-4xl z-10 filter group-hover:scale-125 transition-transform duration-500">
                      {cat.name.includes('Fruits') ? '🍎' : 
                       cat.name.includes('Dairy') ? '🥛' : 
                       cat.name.includes('Snacks') ? '🍿' : 
                       cat.name.includes('Beverages') ? '🥤' : '📦'}
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <span className="text-[11px] font-black uppercase tracking-[0.1em] text-gray-500 group-hover:text-white transition-all text-center leading-tight h-8">
                    {cat.name}
                  </span>
                </Link>
              </motion.div>
            ))}
            {!categories && [1,2,3,4,5,6].map(v => (
              <div key={v} className="h-28 w-28 flex-shrink-0 bg-white/5 rounded-[2rem] border border-white/10 animate-pulse" />
            ))}
          </div>
        </motion.section>

        {/* Featured Products / Showcase Grid */}
        <motion.section variants={itemVariants} className="space-y-8">
          <div className="flex items-end justify-between px-2 border-l-4 border-primary pl-6">
            <div className="space-y-1">
              <span className="text-primary text-[10px] font-black uppercase tracking-[0.3em]">Freshly Restocked</span>
              <h2 className="text-4xl font-black uppercase tracking-tighter leading-none text-white/90">Daily Deals</h2>
            </div>
            <div className="bg-white/5 px-4 py-2 rounded-2xl border border-white/10 flex items-center gap-2">
               <Info size={14} className="text-gray-500" />
               <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">Updated <span className="text-white">Realtime</span></span>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {productsLoading ? (
              [1,2,3,4,5].map(v => (
                <div key={v} className="h-80 glass-card animate-pulse rounded-[2.5rem]" />
              ))
            ) : (
              featuredProducts?.map((item) => (
                <motion.div 
                  key={item.id} 
                  whileHover={{ y: -8 }}
                  className="glass-card !p-0 group hover:border-primary/40 transition-all relative overflow-hidden flex flex-col bg-[#161616]"
                >
                  {/* Image Part */}
                  <div className="relative aspect-[4/5] overflow-hidden m-2 rounded-[2rem]">
                    <img 
                      src={item.imageUrl || `https://via.placeholder.com/400?text=${item.name}`} 
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-all duration-700"
                    />
                    {item.mrp > item.price && (
                      <div className="absolute top-4 left-4 bg-primary text-charcoal text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-tighter shadow-2xl">
                        {Math.round(((item.mrp - item.price) / item.mrp) * 100)}% Saving
                      </div>
                    )}
                    <button className="absolute top-4 right-4 h-8 w-8 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-white/50 hover:text-white transition-colors">
                       <Star size={14} />
                    </button>
                    {/* Hover Quick Action */}
                    <motion.button 
                      whileTap={{ scale: 0.9 }}
                      onClick={() => addToCart(item)}
                      className="absolute bottom-4 left-4 right-4 bg-white text-charcoal font-black text-[10px] py-4 rounded-2xl uppercase tracking-widest opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all shadow-2xl flex items-center justify-center gap-2"
                    >
                      Quick Add <ShoppingBag size={14} />
                    </motion.button>
                  </div>
                  
                  <div className="p-4 pt-1 space-y-4 flex flex-col flex-grow">
                    <div className="space-y-1">
                      <h3 className="font-bold text-base leading-snug line-clamp-2 h-12">{item.name}</h3>
                      <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">{item.unit}</p>
                    </div>

                    <div className="flex items-center justify-between mt-auto">
                      <div className="flex flex-col">
                        <span className="text-xl font-black text-white leading-none">₹{item.price}</span>
                        {item.mrp > item.price && (
                          <span className="text-xs text-gray-500 line-through">₹{item.mrp}</span>
                        )}
                      </div>
                      <button 
                        onClick={(e) => { e.stopPropagation(); addToCart(item); }}
                        className="bg-primary hover:bg-yellow-400 text-charcoal h-11 w-11 flex items-center justify-center rounded-2xl transition-all shadow-xl active:scale-90"
                      >
                        <Zap size={20} className="fill-current" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </motion.section>

        {/* App Promo / Realism boost */}
        <motion.section variants={itemVariants} className="pt-10">
           <div className="bg-gradient-premium rounded-[3rem] p-10 flex flex-col md:flex-row items-center gap-10 border border-white/5">
              <div className="space-y-6 flex-1">
                 <h2 className="text-5xl font-black uppercase tracking-tighter text-white">Zip App coming soon</h2>
                 <p className="text-gray-400 max-w-md font-medium text-lg">Download our app for exclusive "Quick Deals" and real-time delivery tracking with AWS pinpoint integration.</p>
                 <div className="flex gap-4">
                    <div className="h-14 w-40 bg-black rounded-2xl border border-white/10 flex items-center justify-center gap-3 grayscale opacity-50 cursor-not-allowed">
                       <Zap className="fill-current" /> <span className="text-[10px] font-black uppercase tracking-widest">App Store</span>
                    </div>
                    <div className="h-14 w-40 bg-black rounded-2xl border border-white/10 flex items-center justify-center gap-3 grayscale opacity-50 cursor-not-allowed">
                       <ShoppingBag className="fill-current" /> <span className="text-[10px] font-black uppercase tracking-widest">Play Store</span>
                    </div>
                 </div>
              </div>
              <div className="relative flex-1 flex justify-center">
                 <div className="w-64 h-96 bg-charcoal border-[8px] border-[#333] rounded-[3rem] shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 inset-x-0 h-6 bg-[#333] rounded-b-xl" />
                    <div className="p-4 pt-10 space-y-4">
                       <div className="h-4 w-1/2 bg-white/10 rounded-full" />
                       <div className="h-40 w-full bg-primary/20 rounded-2xl border border-primary/20" />
                       <div className="space-y-2">
                          <div className="h-4 w-full bg-white/5 rounded-full" />
                          <div className="h-4 w-3/4 bg-white/5 rounded-full" />
                       </div>
                    </div>
                 </div>
                 <div className="absolute -z-10 w-80 h-80 bg-primary/30 blur-[100px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              </div>
           </div>
        </motion.section>
      </motion.main>

      <BottomNav />
    </div>
  );
};

export default Home;

