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
    <div className="min-h-screen pb-32 bg-blinkit-bg">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 mt-6 space-y-6">
        {/* Simplified Header */}
        <div className="space-y-4">
           <div className="flex items-center gap-2 text-xs text-gray-500 font-bold lowercase">
              <Link to="/" className="hover:text-blinkit-green uppercase font-black tracking-tighter">home</Link>
              <span>/</span>
              <span className="text-blinkit-text">{category || 'all categories'}</span>
           </div>
           <h1 className="text-3xl font-black text-blinkit-text lowercase tracking-tight">
             {category ? `${category} store` : 'all products'}
           </h1>
        </div>

        {/* Categories Carousel - Pills Style */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar py-1 -mx-4 px-4">
          <motion.button 
            whileTap={{ scale: 0.95 }}
            onClick={() => setSearchParams({})}
            className={cn(
              "flex-shrink-0 px-5 py-2 rounded-lg text-xs font-bold transition-all border",
              !category 
                ? "bg-primary border-primary text-black shadow-sm" 
                : "bg-white border-blinkit-border text-gray-500 hover:border-gray-300"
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
                "flex-shrink-0 px-5 py-2 rounded-lg text-xs font-bold transition-all border",
                category === cat.name 
                  ? "bg-primary border-primary text-black shadow-sm" 
                  : "bg-white border-blinkit-border text-gray-500 hover:border-gray-300"
              )}
            >
              {cat.name}
            </motion.button>
          ))}
        </div>

        {/* Results Info */}
        <div className="flex items-center justify-between border-b border-blinkit-border pb-4">
           <span className="text-[11px] font-bold text-gray-400 lowercase italic">
             {isLoading ? 'Searching...' : `Found ${data?.products?.length || 0} results`}
           </span>
           <div className="flex items-center gap-2 text-[11px] font-bold text-blinkit-green uppercase bg-blinkit-green/10 px-3 py-1 rounded-full">
              <Zap size={10} className="fill-current" /> Fast Delivery Available
           </div>
        </div>

        {/* Product Grid */}
        <AnimatePresence mode='wait'>
          {data?.products?.length === 0 && !isLoading ? (
            <motion.div 
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="h-[40vh] flex flex-col items-center justify-center text-center space-y-4"
            >
              <PackageSearch size={64} className="text-gray-200" />
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-blinkit-text">No items found</h3>
                <p className="text-sm text-gray-500 max-w-xs">We couldn't find matches for "{search}". Try searching for something else.</p>
              </div>
              <button 
                onClick={() => { setSearch(''); setSearchParams({}); }}
                className="btn-primary !rounded-xl px-8"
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
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4"
            >
              {isLoading ? (
                [1,2,3,4,5,6,7,8,9,10,11,12].map(v => (
                  <div key={v} className="h-64 bg-white rounded-xl border border-blinkit-border animate-pulse shadow-sm" />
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

