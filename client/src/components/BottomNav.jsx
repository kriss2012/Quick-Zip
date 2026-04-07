import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, ShoppingBag, History, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const BottomNav = () => {
  const { user } = useAuth();
  
  if (!user || user.role !== 'customer') return null;

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-blinkit-border shadow-[0_-2px_10px_rgba(0,0,0,0.05)] pb-safe">
      <div className="flex items-center justify-around py-2">
        <NavLink 
          to="/" 
          className={({ isActive }) => 
            `flex flex-col items-center gap-0.5 transition-all outline-none ${isActive ? 'text-primary' : 'text-gray-400'}`
          }
        >
          <div className="p-1">
            <Home size={22} strokeWidth={isActive ? 2.5 : 2} />
          </div>
          <span className="text-[10px] font-bold tracking-tight">Home</span>
        </NavLink>

        <NavLink 
          to="/shop" 
          className={({ isActive }) => 
            `flex flex-col items-center gap-0.5 transition-all outline-none ${isActive ? 'text-primary' : 'text-gray-400'}`
          }
        >
          <div className="p-1">
            <ShoppingBag size={22} strokeWidth={isActive ? 2.5 : 2} />
          </div>
          <span className="text-[10px] font-bold tracking-tight">Categories</span>
        </NavLink>

        <NavLink 
          to="/orders" 
          className={({ isActive }) => 
            `flex flex-col items-center gap-0.5 transition-all outline-none ${isActive ? 'text-primary' : 'text-gray-400'}`
          }
        >
          <div className="p-1">
            <History size={22} strokeWidth={isActive ? 2.5 : 2} />
          </div>
          <span className="text-[10px] font-bold tracking-tight">Orders</span>
        </NavLink>

        <NavLink 
          to="/profile" 
          className={({ isActive }) => 
            `flex flex-col items-center gap-0.5 transition-all outline-none ${isActive ? 'text-primary' : 'text-gray-400'}`
          }
        >
          <div className="p-1">
            <User size={22} strokeWidth={isActive ? 2.5 : 2} />
          </div>
          <span className="text-[10px] font-bold tracking-tight">Profile</span>
        </NavLink>
      </div>
    </div>
  );
};

export default BottomNav;
