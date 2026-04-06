import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../../components/Navbar';
import BottomNav from '../../components/BottomNav';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import { 
  Search, Filter, Zap, SlidersHorizontal, 
  PackageSearch, ArrowLeft, ShoppingBag, Star 
} from 'lucide-react';
import { cn } from '../../utils/cn';

const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get('category') || '';
  const [search, setSearch] = useState('');
  const { addToCart } = useCart();

  const { data, isLoading } = useQuery({
    queryKey: ['products', category, search],
    queryFn: async () => {
      const { data } = await api.get('/products', {
        params: { category, search, limit: 100 }
      });
      return data;
    },
    keepPreviousData: true
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await api.get('/products/categories');
      return data;
    }
  });

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <div className="min-h-screen pb-32 bg-charcoal selection:bg-primary/30">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 mt-6 space-y-8">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-2">
           <div className="space-y-1">
              <span className="text-primary text-[10px] font-black uppercase tracking-[0.3em]">Full Catalog</span>
              <h1 className="text-5xl font-black uppercase tracking-tighter text-white leading-none">The Store</h1>
           </div>
           
           {/* Search & Filter Bar */}
           <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
              <div className="relative group w-full md:w-80">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-primary transition-all" size={18} />
                <input 
                  type="text" 
                  placeholder="Search zip essentials..."
                  className="input-field w-full pl-14 h-14 bg-[#1A1A1A] border-white/5 !rounded-2xl"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <button className="h-14 w-14 bg-[#1A1A1A] border border-white/5 rounded-2xl flex items-center justify-center text-gray-500 hover:text-white transition-all hover:bg-white/5">
                 <SlidersHorizontal size={20} />
              </button>
           </div>
        </div>

        {/* Categories Carousel */}
        <div className="flex gap-3 overflow-x-auto no-scrollbar py-2 -mx-4 px-4">
          <motion.button 
            whileTap={{ scale: 0.95 }}
            onClick={() => setSearchParams({})}
            className={cn(
              "flex-shrink-0 px-8 h-12 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all duration-300",
              !category 
                ? "bg-primary border-primary text-charcoal shadow-[0_10px_20px_rgba(255,214,0,0.1)]" 
                : "bg-white/5 border-white/5 text-gray-500 hover:text-white hover:bg-white/10"
            )}
          >
            All Items
          </motion.button>
          
          {categories?.map((cat) => (
            <motion.button 
              key={cat.name}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSearchParams({ category: cat.name })}
              className={cn(
                "flex-shrink-0 px-8 h-12 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all duration-300",
                category === cat.name 
                  ? "bg-primary border-primary text-charcoal shadow-[0_10px_20px_rgba(255,214,0,0.1)]" 
                  : "bg-white/5 border-white/5 text-gray-500 hover:text-white hover:bg-white/10"
              )}
            >
              {cat.name}
            </motion.button>
          ))}
          {!categories && [1,2,3,4,5].map(v => (
            <div key={v} className="h-12 w-32 bg-white/5 rounded-2xl border border-white/5 animate-pulse" />
          ))}
        </div>

        {/* Results Counter */}
        <div className="flex items-center justify-between px-2 pt-2">
          <div className="flex items-center gap-2">
             <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
             <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest">
               {isLoading ? 'Fetching products...' : `${data?.products?.length || 0} ITEMS IN STOCK`}
             </span>
          </div>
          {category && (
             <div className="text-[10px] font-black text-white/20 uppercase tracking-[0.2em]">
                Category / {category}
             </div>
          )}
        </div>

        {/* Product Grid */}
        <AnimatePresence mode='wait'>
          {data?.products?.length === 0 ? (
            <motion.div 
              key="empty"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="h-[50vh] flex flex-col items-center justify-center text-center space-y-6"
            >
              <div className="h-24 w-24 bg-white/5 rounded-[2.5rem] flex items-center justify-center text-gray-700 border border-white/5">
                <PackageSearch size={48} strokeWidth={1} />
              </div>
              <div className="space-y-2">
                <h3 className="text-3xl font-black uppercase tracking-tighter text-white">Zip Not Found</h3>
                <p className="text-gray-500 font-medium max-w-sm">We couldn't find matches for <span className="text-white">"{search}"</span>. Let's try something else!</p>
              </div>
              <button 
                onClick={() => { setSearch(''); setSearchParams({}); }}
                className="btn-secondary !rounded-2xl px-10 border-white/5"
              >
                Clear Everything
              </button>
            </motion.div>
          ) : (
            <motion.div 
              key="grid"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6"
            >
              {isLoading ? (
                [1,2,3,4,5,6,7,8,9,10].map(v => (
                  <div key={v} className="h-80 glass-card animate-pulse rounded-[2rem]" />
                ))
              ) : (
                data?.products?.map((item) => (
                  <motion.div 
                    variants={itemVariants}
                    key={item.id} 
                    whileHover={{ y: -6 }}
                    className="glass-card !p-0 group hover:border-primary/40 transition-all relative flex flex-col bg-[#161616]"
                  >
                    {/* Item Image */}
                    <div className="relative aspect-[4/5] rounded-[2rem] overflow-hidden m-2 bg-white/5 border border-white/5">
                      <img 
                        src={item.imageUrl || `https://via.placeholder.com/400?text=${item.name}`} 
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-all duration-700"
                      />
                      {item.mrp > item.price && (
                        <div className="absolute top-4 left-4 bg-primary text-charcoal text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-tighter shadow-2xl">
                          -{Math.round(((item.mrp - item.price) / item.mrp) * 100)}%
                        </div>
                      )}
                      <button className="absolute top-4 right-4 h-8 w-8 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-white/50 hover:text-white transition-colors">
                         <Star size={14} />
                      </button>
                      
                      <motion.button 
                        whileTap={{ scale: 0.9 }}
                        onClick={() => addToCart(item)}
                        className="absolute bottom-4 left-4 right-4 bg-white text-charcoal font-black text-[10px] py-4 rounded-2xl uppercase tracking-widest opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all shadow-2xl flex items-center justify-center gap-2"
                      >
                         Add to Zip <ShoppingBag size={14} />
                      </motion.button>
                    </div>
                    
                    <div className="p-4 pt-1 space-y-4 flex flex-col flex-grow">
                      <div className="space-y-1">
                        <h3 className="font-bold text-base leading-tight line-clamp-2 h-10 group-hover:text-primary transition-colors">{item.name}</h3>
                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest leading-none bg-white/5 w-fit px-2 py-1 rounded-md">{item.unit}</p>
                      </div>

                      <div className="flex items-center justify-between mt-auto">
                        <div className="flex flex-col">
                          <span className="text-xl font-black text-white leading-none">₹{item.price}</span>
                          {item.mrp > item.price && (
                            <span className="text-xs text-gray-500 line-through">₹{item.mrp}</span>
                          )}
                        </div>
                        <button 
                          onClick={() => addToCart(item)}
                          className="bg-primary hover:bg-yellow-400 text-charcoal h-11 w-11 flex items-center justify-center rounded-2xl transition-all shadow-xl active:scale-95"
                        >
                          <Zap size={20} className="fill-current" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <BottomNav />
    </div>
  );
};

export default Shop;

