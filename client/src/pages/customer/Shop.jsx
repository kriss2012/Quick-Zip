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

import ProductCard from '../../components/ProductCard';

const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get('category') || '';
  const [search, setSearch] = useState('');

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

  return (
    <div className="min-h-screen pb-32 bg-blinkit-bg selection:bg-primary/30">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 mt-8 space-y-8">
        {/* Professional Shop Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
           <div className="space-y-2">
              <div className="flex items-center gap-2 text-[10px] text-gray-400 font-black uppercase tracking-[0.2em]">
                 <Link to="/" className="hover:text-blinkit-green transition-colors">home</Link>
                 <span>/</span>
                 <span className="text-blinkit-text">{category || 'all categories'}</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-blinkit-text lowercase tracking-tighter leading-none">
                {category ? `${category} store` : 'explore products'}
              </h1>
           </div>
           
           {/* Enhanced Local Search & Filter */}
           <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="relative group flex-grow md:w-80">
                 <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blinkit-green transition-colors" size={18} />
                 <input 
                   type="text" 
                   placeholder={`Search in ${category || 'store'}...`}
                   className="w-full h-14 pl-14 pr-6 bg-white border border-blinkit-border rounded-2xl focus:ring-4 focus:ring-blinkit-green/10 focus:border-blinkit-green transition-all font-medium text-sm outline-none shadow-sm"
                   value={search}
                   onChange={(e) => setSearch(e.target.value)}
                 />
              </div>
              <button className="h-14 w-14 bg-white border border-blinkit-border rounded-2xl flex items-center justify-center text-blinkit-text hover:bg-gray-50 transition-all shadow-sm active:scale-95">
                 <SlidersHorizontal size={20} />
              </button>
           </div>
        </div>

        {/* Categories Carousel - High Fidelity Pills */}
        <div className="flex gap-3 overflow-x-auto no-scrollbar py-2 -mx-4 px-4">
          <motion.button 
            whileTap={{ scale: 0.95 }}
            onClick={() => setSearchParams({})}
            className={cn(
              "flex-shrink-0 px-6 h-12 rounded-xl text-xs font-bold transition-all border flex items-center gap-2",
              !category 
                ? "bg-blinkit-text border-blinkit-text text-white shadow-lg" 
                : "bg-white border-blinkit-border text-gray-500 hover:border-gray-300"
            )}
          >
            <ShoppingBag size={14} /> All Items
          </motion.button>
          
          {categories?.map((cat) => (
            <motion.button 
              key={cat.name}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSearchParams({ category: cat.name })}
              className={cn(
                "flex-shrink-0 px-6 h-12 rounded-xl text-xs font-bold transition-all border flex items-center gap-2",
                category === cat.name 
                  ? "bg-blinkit-text border-blinkit-text text-white shadow-lg" 
                  : "bg-white border-blinkit-border text-gray-500 hover:border-gray-300"
              )}
            >
              <span className="text-lg">
                {cat.name.includes('Fruits') ? '🍎' : 
                 cat.name.includes('Dairy') ? '🥛' : 
                 cat.name.includes('Snacks') ? '🍿' : 
                 cat.name.includes('Beverages') ? '🥤' : 
                 cat.name.includes('Personal') ? '🧴' : '📦'}
              </span>
              {cat.name}
            </motion.button>
          ))}
        </div>

        {/* Dynamic Results Status */}
        <div className="flex items-center justify-between border-b border-blinkit-border pb-6">
           <div className="flex items-center gap-4">
              <span className="text-[11px] font-bold text-gray-400 lowercase tracking-widest bg-gray-50 px-3 py-1 rounded-full">
                {isLoading ? 'fetching...' : `${data?.products?.length || 0} options available`}
              </span>
              {search && (
                <div className="text-[11px] font-bold text-blinkit-green bg-blinkit-green/5 px-3 py-1 rounded-full uppercase tracking-tighter">
                   Results for "{search}"
                </div>
              )}
           </div>
           
           <div className="flex items-center gap-2 text-[10px] font-black text-blinkit-green uppercase tracking-[0.2em] animate-pulse">
              <Zap size={12} className="fill-current" /> Lightning delivery at <span className="underline">Kharadi</span>
           </div>
        </div>

        {/* Product Grid - Enhanced Spacing */}
        <AnimatePresence mode='wait'>
          {data?.products?.length === 0 && !isLoading ? (
            <motion.div 
              key="empty"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="h-[50vh] flex flex-col items-center justify-center text-center space-y-6"
            >
              <div className="h-24 w-24 bg-white rounded-[2.5rem] flex items-center justify-center text-gray-200 border border-blinkit-border shadow-sm">
                <PackageSearch size={48} strokeWidth={1} />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-black text-blinkit-text lowercase tracking-tight">zip not found</h3>
                <p className="text-sm text-gray-500 max-w-sm font-medium">We couldn't find any matches for "{search}". <br /> Try something common like "Milk" or "Eggs".</p>
              </div>
              <button 
                onClick={() => { setSearch(''); setSearchParams({}); }}
                className="btn-primary !rounded-2xl px-12 py-4"
              >
                Reset Store
              </button>
            </motion.div>
          ) : (
            <motion.div 
              key="grid"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6 md:gap-8"
            >
              {isLoading ? (
                [1,2,3,4,5,6,7,8,9,10,11,12].map(v => (
                  <div key={v} className="h-80 bg-white rounded-[2rem] border border-blinkit-border animate-pulse shadow-sm" />
                ))
              ) : (
                data?.products?.map((item) => (
                  <ProductCard key={item.id} product={item} />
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

