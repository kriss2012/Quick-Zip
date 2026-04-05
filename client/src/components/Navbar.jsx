import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, LogOut, Search, MapPin } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { itemCount } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="sticky top-0 z-50 bg-charcoal/80 backdrop-blur-md border-b border-white/10 px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="bg-primary p-2 rounded-lg group-hover:scale-110 transition-all">
            <span className="text-charcoal font-black text-xl leading-none">⚡</span>
          </div>
          <div>
            <h1 className="text-xl font-black text-white leading-tight uppercase tracking-tighter">
              Quick<span className="text-primary">-Zip</span>
            </h1>
            <p className="text-[10px] text-gray-500 font-medium uppercase tracking-widest -mt-1">
              Zipped in mins
            </p>
          </div>
        </Link>

        {/* Address (Customer only) */}
        {user?.role === 'customer' && (
          <div className="hidden md:flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full cursor-pointer hover:bg-white/10 transition-all">
            <MapPin size={16} className="text-primary" />
            <div className="text-xs">
              <p className="text-gray-400 font-medium leading-none">Deliver to</p>
              <p className="text-white font-bold leading-none mt-1 truncate max-w-[150px]">Kharadi, Pune</p>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-4">
          <Link to="/search" className="p-2 text-gray-400 hover:text-white transition-all">
            <Search size={20} />
          </Link>
          
          <Link to="/cart" className="relative p-2 text-gray-400 hover:text-white transition-all group">
            <ShoppingCart size={22} className="group-hover:scale-110 transition-all" />
            {itemCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-accent text-white text-[10px] font-black h-5 w-5 flex items-center justify-center rounded-full border-2 border-charcoal">
                {itemCount}
              </span>
            )}
          </Link>

          <button 
            onClick={() => { logout(); navigate('/login'); }}
            className="p-2 text-gray-400 hover:text-accent transition-all"
          >
            <LogOut size={20} />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
