import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, LogOut, Search, Zap, ChevronRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { itemCount, totalAmount } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="sticky top-0 z-[100] bg-white/95 backdrop-blur-xl border-b border-gray-100 px-4 h-20 flex items-center shadow-[0_1px_40px_rgba(0,0,0,0.02)]">
      <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-6 md:gap-12">
        {/* Left: Brand & Address - Tactical High-Fidelity */}
        <div className="flex items-center gap-8 shrink-0">
          <Link to="/" className="flex flex-col border-r border-gray-100 pr-8 group">
            <h1 className="text-3xl font-black text-blinkit-text leading-none uppercase tracking-tighter">
              QUICK<span className="text-primary italic">ZIP</span>
            </h1>
          </Link>

          {user?.role === 'customer' && (
            <div className="hidden lg:flex flex-col cursor-pointer group/loc transition-transform active:scale-95">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blinkit-text italic">Delivery in 8 mins</span>
                <Zap size={10} className="text-primary fill-current animate-pulse" />
              </div>
              <div className="flex items-center gap-1.5 -mt-1 hover:text-blinkit-green transition-colors">
                <p className="text-sm text-gray-500 font-bold truncate max-w-[180px] lowercase tracking-tight">Magarpatta City, Pune...</p>
                <ChevronRight size={14} className="text-gray-300 group-hover/loc:translate-x-1 transition-transform" />
              </div>
            </div>
          )}
        </div>

        {/* Center: Search Bar - Professional & Robust */}
        <div className="flex-grow max-w-2xl relative group hidden md:block">
          <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blinkit-green transition-all group-focus-within:scale-110">
            <Search size={18} />
          </div>
          <input 
            type="text" 
            placeholder='Search for "eggs", "milk" or "bread"...' 
            className="w-full bg-[#FAFAFA] border border-gray-100 focus:border-blinkit-green focus:bg-white focus:ring-4 focus:ring-blinkit-green/5 rounded-2xl py-3.5 pl-14 pr-6 text-sm font-medium transition-all outline-none shadow-inner"
          />
        </div>

        {/* Right: Actions - High Clarity */}
        <div className="flex items-center gap-3 md:gap-8 shrink-0">
          {!user ? (
             <Link to="/login" className="text-xs font-black uppercase tracking-widest text-blinkit-text hover:text-blinkit-green transition-all hover:-translate-y-0.5">Login</Link>
          ) : (
            <button 
              onClick={() => navigate('/profile')}
              className="hidden md:block text-xs font-black uppercase tracking-widest text-blinkit-text hover:text-blinkit-green transition-all hover:tracking-[0.3em] duration-500"
            >
              Account
            </button>
          )}

          <Link to="/cart" className="flex items-center gap-4 bg-blinkit-green text-white px-5 py-3 rounded-2xl hover:brightness-110 transition-all shadow-xl shadow-blinkit-green/20 relative group overflow-hidden">
            <div className="relative z-10">
              <ShoppingCart size={22} className="group-hover:scale-110 transition-transform" />
              <AnimatePresence>
                {itemCount > 0 && (
                  <motion.span 
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="absolute -top-2 -right-2 bg-primary text-black text-[10px] font-black h-5 w-5 flex items-center justify-center rounded-full border-2 border-blinkit-green shadow-sm"
                  >
                    {itemCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
            <div className="hidden sm:flex flex-col items-start leading-none relative z-10">
               {itemCount > 0 ? (
                 <>
                   <span className="text-[10px] font-black uppercase tracking-tighter opacity-80 mb-0.5">{itemCount} ITEMS</span>
                   <span className="text-sm font-black tracking-tighter">₹{totalAmount}</span>
                 </>
               ) : (
                 <span className="text-sm font-black uppercase tracking-widest">My Cart</span>
               )}
            </div>
            {/* Hover Glow */}
            <div className="absolute top-0 -left-full w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent group-hover:left-full transition-all duration-1000" />
          </Link>

          {user && (
            <button 
              onClick={() => { logout(); navigate('/login'); }}
              className="p-2.5 text-gray-300 hover:text-red-500 transition-all rounded-xl hover:bg-red-50 sm:block border border-transparent hover:border-red-100"
              title="Logout session"
            >
              <LogOut size={22} />
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
