import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, ShoppingBag, History, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { cn } from '../utils/cn';

const NavItem = ({ to, icon: Icon, label }) => (
  <NavLink to={to}>
    {({ isActive }) => (
      <div
        className={cn(
          'flex flex-col items-center gap-0.5 outline-none transition-all',
          isActive ? 'text-primary' : 'text-gray-400'
        )}
      >
        <div className="p-1">
          <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
        </div>
        <span className="text-[10px] font-bold tracking-tight">{label}</span>
      </div>
    )}
  </NavLink>
);

const BottomNav = () => {
  const { user } = useAuth();
  
  if (!user || user.role !== 'customer') return null;

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-blinkit-border shadow-[0_-2px_10px_rgba(0,0,0,0.05)] pb-safe">
      <div className="flex items-center justify-around py-2">
        <NavItem to="/" icon={Home} label="Home" />
        <NavItem to="/shop" icon={ShoppingBag} label="Categories" />
        <NavItem to="/orders" icon={History} label="Orders" />
        <NavItem to="/profile" icon={User} label="Profile" />
      </div>
    </div>
  );
};

export default BottomNav;
