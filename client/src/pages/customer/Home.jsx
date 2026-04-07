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
        className="max-w-7xl mx-auto px-4 mt-6 space-y-12"
      >
        {/* Banner Section - Blinkit Style */}
        <motion.section 
          variants={itemVariants}
          className="relative rounded-3xl overflow-hidden shadow-sm"
        >
          <div className="aspect-[3/1] md:aspect-[4/1] relative overflow-hidden">
             <img src={banner1} alt="Fresh Deals" className="w-full h-full object-cover" />
             <div className="absolute inset-0 bg-gradient-to-r from-white/40 to-transparent pointer-events-none" />
             <div className="absolute inset-y-0 left-8 md:left-16 flex flex-col justify-center max-w-sm md:max-w-lg space-y-4">
                <div className="bg-white/90 backdrop-blur-sm self-start px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] text-blinkit-green border border-blinkit-green/20">
                   Flash Sale • 10 Mins
                </div>
                <h1 className="text-3xl md:text-5xl font-black leading-tight text-blinkit-text tracking-tight uppercase">
                  Daily Fresh <br />
                  <span className="text-blinkit-green">Essentials</span>
                </h1>
                <Link to="/shop" className="btn-primary self-start px-8 py-3 !rounded-xl shadow-lg hover:shadow-xl transition-all">
                   Shop Now <ChevronRight size={18} />
                </Link>
             </div>
          </div>
        </motion.section>

        {/* Dynamic Categories Section - Circle Icons */}
        <motion.section variants={itemVariants} className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl md:text-2xl font-black text-blinkit-text tracking-tight lowercase">shop by category</h2>
            <Link to="/shop" className="text-blinkit-green font-bold text-sm hover:underline">View All</Link>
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
                  <div className="aspect-square w-full bg-[#F3F9FF] rounded-2xl md:rounded-3xl border border-blue-50 flex items-center justify-center group-hover:shadow-md transition-all duration-300 overflow-hidden p-2">
                    <span className="text-3xl md:text-5xl z-10 filter drop-shadow-sm">
                      {cat.name.includes('Fruits') ? '🍎' : 
                       cat.name.includes('Dairy') ? '🥛' : 
                       cat.name.includes('Snacks') ? '🍿' : 
                       cat.name.includes('Beverages') ? '🥤' : 
                       cat.name.includes('Personal') ? '🧴' : '📦'}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-blinkit-text text-center leading-tight">
                    {cat.name}
                  </span>
                </Link>
              </motion.div>
            ))}
            {!categories && [1,2,3,4,5,6].map(v => (
              <div key={v} className="aspect-square bg-gray-50 rounded-3xl animate-pulse" />
            ))}
          </div>
        </motion.section>

        {/* Home Highlights Section - Quick Commerce Props */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-4 py-4">
           {[
             { icon: <Clock />, label: '10 Min Delivery', color: 'bg-orange-50 text-orange-600' },
             { icon: <ShieldCheck />, label: 'Quality Assured', color: 'bg-green-50 text-green-600' },
             { icon: <Zap />, label: 'Lightning Speed', color: 'bg-blue-50 text-blue-600' },
             { icon: <Tag />, label: 'Best Prices', color: 'bg-yellow-50 text-yellow-600' },
           ].map((f, i) => (
             <div key={i} className="flex flex-col items-center sm:flex-row sm:justify-start sm:gap-4 p-4 rounded-2xl border border-gray-50 bg-white/50">
                <div className={cn("p-2.5 rounded-xl", f.color)}>
                  {React.cloneElement(f.icon, { size: 20 })}
                </div>
                <span className="text-[11px] font-black uppercase tracking-tight text-gray-500 mt-2 sm:mt-0">{f.label}</span>
             </div>
           ))}
        </motion.div>

        {/* Featured Products - Row Layout */}
        <motion.section variants={itemVariants} className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
               <h2 className="text-xl md:text-2xl font-black text-blinkit-text tracking-tight lowercase">daily deals</h2>
               <p className="text-xs text-gray-400 font-medium lowercase">lowest prices ever</p>
            </div>
            <Link to="/shop" className="text-blinkit-green font-bold text-sm hover:underline">See more</Link>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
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

        {/* Second Highlight - Paan Corner / Snacks type vibe */}
        <motion.section variants={itemVariants} className="bg-[#FFEFEF] rounded-[2rem] p-8 md:p-12 relative overflow-hidden">
           <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="space-y-4 max-w-sm">
                 <h2 className="text-4xl font-black tracking-tight text-[#D32F2F] lowercase">late night snacks?</h2>
                 <p className="text-gray-600 font-medium">Cravings hit at 12 AM? We've got you covered with 10-minute delivery even at midnight.</p>
                 <Link to="/shop?category=Snacks" className="btn-primary !bg-[#D32F2F] !text-white px-8 py-3 !rounded-xl">Order Now</Link>
              </div>
              <div className="flex gap-4 overflow-x-auto no-scrollbar max-w-full pb-4">
                 {featuredProducts?.filter(p => p.name.toLowerCase().includes('snacks') || p.name.toLowerCase().includes('chip')).slice(0, 3).map(p => (
                   <div key={p.id} className="w-40 shrink-0">
                      <ProductCard product={p} />
                   </div>
                 ))}
              </div>
           </div>
           {/* Visual background decor */}
           <div className="absolute top-0 right-0 h-full w-1/3 bg-white/20 -skew-x-12 translate-x-20 pointer-events-none" />
           <Star className="absolute bottom-10 left-10 text-[#D32F2F]/10" size={120} />
        </motion.section>

      </motion.main>

      <BottomNav />
    </div>
  );
};

export default Home;

