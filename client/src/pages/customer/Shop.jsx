import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import BottomNav from '../../components/BottomNav';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import { Search, Filter, Zap, SlidersHorizontal, PackageSearch } from 'lucide-react';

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

  return (
    <div className="pb-24">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 mt-4 space-y-6 animate-slide-up">
        {/* Search & Filter Header */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-grow group">
            <Search className="absolute left-4 top-3.5 text-gray-500 group-focus-within:text-primary transition-all" size={20} />
            <input 
              type="text" 
              placeholder="Search groceries, snacks & more..."
              className="input-field w-full pl-12 h-12"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar py-0.5">
            <button 
              onClick={() => setSearchParams({})}
              className={`flex-shrink-0 px-6 h-12 rounded-xl text-xs font-black uppercase tracking-widest border transition-all ${
                !category ? 'bg-primary border-primary text-charcoal' : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
              }`}
            >
              All
            </button>
            {categories?.map((cat) => (
              <button 
                key={cat.name}
                onClick={() => setSearchParams({ category: cat.name })}
                className={`flex-shrink-0 px-6 h-12 rounded-xl text-xs font-black uppercase tracking-widest border transition-all ${
                  category === cat.name ? 'bg-primary border-primary text-charcoal shadow-[0_0_15px_rgba(255,214,0,0.3)]' : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Results Info */}
        <div className="flex items-center justify-between px-1">
          <p className="text-xs font-black text-gray-500 uppercase tracking-widest">
            {isLoading ? 'Searching...' : `${data?.total || 0} Products Found`}
          </p>
          <button className="text-gray-400 p-2 hover:text-white"><SlidersHorizontal size={18} /></button>
        </div>

        {/* Product Grid */}
        {data?.products.length === 0 ? (
          <div className="h-[50vh] flex flex-col items-center justify-center text-center space-y-4">
            <div className="h-20 w-20 bg-white/5 rounded-full flex items-center justify-center text-gray-600">
              <PackageSearch size={40} />
            </div>
            <div>
              <h3 className="text-xl font-black uppercase tracking-tighter">No products found</h3>
              <p className="text-gray-500 font-medium">Try searching for something else or check another category</p>
            </div>
            <button 
              onClick={() => { setSearch(''); setSearchParams({}); }}
              className="btn-secondary"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {isLoading ? (
              [1,2,3,4,5,6,7,8,9,10].map(v => (
                <div key={v} className="h-64 glass-card animate-pulse" />
              ))
            ) : (
              data?.products.map((item) => (
                <div key={item.id} className="glass-card group hover:border-primary/50 transition-all p-3 space-y-3 relative flex flex-col">
                  <div className="relative aspect-square rounded-xl overflow-hidden bg-white/5">
                    <img 
                      src={item.imageUrl || `https://via.placeholder.com/400?text=${item.name}`} 
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-all duration-500"
                    />
                    {item.mrp > item.price && (
                      <span className="absolute top-2 left-2 bg-accent text-[10px] font-black px-2 py-0.5 rounded-full text-white uppercase tracking-tighter">
                        SAVE ₹{Math.round(item.mrp - item.price)}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex-grow">
                    <h3 className="font-bold text-sm leading-tight line-clamp-2">{item.name}</h3>
                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mt-1">{item.unit}</p>
                  </div>

                  <div className="pt-2">
                    <div className="flex items-baseline gap-1">
                      <span className="text-lg font-black text-white">₹{item.price}</span>
                      {item.mrp > item.price && (
                        <span className="text-xs text-gray-500 line-through">₹{item.mrp}</span>
                      )}
                    </div>
                    <button 
                      onClick={() => addToCart(item)}
                      className="mt-3 w-full bg-primary hover:bg-yellow-400 text-charcoal py-2.5 flex items-center justify-center gap-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-lg active:scale-95"
                    >
                      <Zap size={14} className="fill-current" /> Add to Zip
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
};

export default Shop;
