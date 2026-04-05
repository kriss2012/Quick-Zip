import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, ShoppingBag, History, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const BottomNav = () => {
  const { user } = useAuth();
  
  if (!user || user.role !== 'customer') return null;

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-charcoal/90 backdrop-blur-xl border-t border-primary/20 pb-safe">
      <div className="flex items-center justify-around py-3">
        <NavLink 
          to="/" 
          className={({ isActive }) => 
            `flex flex-col items-center gap-1 transition-all ${isActive ? 'text-primary' : 'text-gray-500'}`
          }
        >
          <Home size={22} />
          <span className="text-[10px] font-bold uppercase tracking-wider">Home</span>
        </NavLink>

        <NavLink 
          to="/shop" 
          className={({ isActive }) => 
            `flex flex-col items-center gap-1 transition-all ${isActive ? 'text-primary' : 'text-gray-500'}`
          }
        >
          <ShoppingBag size={22} />
          <span className="text-[10px] font-bold uppercase tracking-wider">Shop</span>
        </NavLink>

        <NavLink 
          to="/orders" 
          className={({ isActive }) => 
            `flex flex-col items-center gap-1 transition-all ${isActive ? 'text-primary' : 'text-gray-500'}`
          }
        >
          <History size={22} />
          <span className="text-[10px] font-bold uppercase tracking-wider">Orders</span>
        </NavLink>

        <NavLink 
          to="/profile" 
          className={({ isActive }) => 
            `flex flex-col items-center gap-1 transition-all ${isActive ? 'text-primary' : 'text-gray-500'}`
          }
        >
          <User size={22} />
          <span className="text-[10px] font-bold uppercase tracking-wider">Profile</span>
        </NavLink>
      </div>
    </div>
  );
};

export default BottomNav;
