import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, LogOut, Search, MapPin } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { itemCount, totalAmount } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-blinkit-border px-4 py-2 md:py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 md:gap-8">
        {/* Left: Brand & Address */}
        <div className="flex items-center gap-6 shrink-0">
          <Link to="/" className="flex flex-col border-r border-blinkit-border pr-6">
            <h1 className="text-2xl font-black text-primary leading-none uppercase tracking-tighter">
              QUICK<span className="text-blinkit-text">ZIP</span>
            </h1>
          </Link>

          {user?.role === 'customer' && (
            <div className="hidden lg:flex flex-col cursor-pointer group">
              <div className="flex items-center gap-1">
                <span className="text-xs font-black uppercase tracking-widest text-blinkit-text">Delivery in 8 mins</span>
              </div>
              <div className="flex items-center gap-1 -mt-0.5">
                <p className="text-[13px] text-gray-500 font-medium truncate max-w-[200px]">Magarpatta, Pune, Maharashtra...</p>
                <div className="group-hover:translate-y-0.5 transition-transform">▼</div>
              </div>
            </div>
          )}
        </div>

        {/* Center: Search Bar */}
        <div className="flex-grow max-w-2xl relative group hidden md:block">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blinkit-green transition-colors">
            <Search size={18} />
          </div>
          <input 
            type="text" 
            placeholder='Search "milk"' 
            className="w-full bg-[#f8f8f8] border border-transparent focus:border-blinkit-green focus:bg-white rounded-xl py-2.5 pl-10 pr-4 text-sm transition-all outline-none"
          />
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 md:gap-6 shrink-0">
          {!user ? (
             <Link to="/login" className="text-sm font-bold text-blinkit-text hover:text-blinkit-green transition-colors">Login</Link>
          ) : (
            <button 
              onClick={() => navigate('/profile')}
              className="hidden md:block text-sm font-bold text-blinkit-text hover:text-blinkit-green transition-colors"
            >
              Profile
            </button>
          )}

          <Link to="/cart" className="flex items-center gap-3 bg-blinkit-green text-white px-4 py-2.5 rounded-lg hover:bg-opacity-90 transition-all shadow-sm">
            <div className="relative">
              <ShoppingCart size={20} />
              {itemCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-primary text-black text-[9px] font-black h-4 w-4 flex items-center justify-center rounded-full border border-blinkit-green">
                  {itemCount}
                </span>
              )}
            </div>
            <div className="hidden sm:flex flex-col items-start leading-none gap-0.5">
               {itemCount > 0 ? (
                 <>
                   <span className="text-[10px] font-black uppercase tracking-tighter opacity-80">{itemCount} ITEMS</span>
                   <span className="text-xs font-bold">₹{totalAmount}</span>
                 </>
               ) : (
                 <span className="text-sm font-bold">My Cart</span>
               )}
            </div>
          </Link>

          {user && (
            <button 
              onClick={() => { logout(); navigate('/login'); }}
              className="p-2 text-gray-400 hover:text-red-500 transition-all rounded-full hover:bg-red-50 sm:block"
            >
              <LogOut size={20} />
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
