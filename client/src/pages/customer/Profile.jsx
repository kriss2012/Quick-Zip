import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Navbar from '../../components/Navbar';
import BottomNav from '../../components/BottomNav';
import AddressForm from '../../components/AddressForm';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { User, Phone, Mail, MapPin, Plus, Trash2, LogOut, ChevronRight, Settings, ShieldCheck } from 'lucide-react';
import { toast } from 'react-hot-toast';

const Profile = () => {
  const { user, logout } = useAuth();
  const [showAddAddress, setShowAddAddress] = useState(false);

  const { data: addresses, refetch } = useQuery({
    queryKey: ['addresses'],
    queryFn: async () => {
      const { data } = await api.get('/addresses');
      return data;
    },
  });

  const deleteAddress = async (id) => {
    try {
      await api.delete(`/addresses/${id}`);
      toast.success('Address deleted');
      refetch();
    } catch (err) {
      toast.error('Failed to delete address');
    }
  };

  const handleAddressCreated = async () => {
    setShowAddAddress(false);
    await refetch();
  };

  return (
    <div className="pb-24">
      <Navbar />
      
      <main className="max-w-3xl mx-auto px-4 mt-8 space-y-8 animate-slide-up">
        {/* User Header */}
        <section className="glass-card p-6 flex flex-col md:flex-row items-center gap-6 border-primary/20">
          <div className="h-24 w-24 rounded-3xl bg-primary flex items-center justify-center text-charcoal text-4xl font-black shadow-2xl shadow-primary/20">
            {user?.name?.[0] || 'U'}
          </div>
          <div className="text-center md:text-left flex-grow">
            <h2 className="text-3xl font-black capitalize tracking-tighter">{user?.name}</h2>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-2 text-gray-400 font-medium">
              <span className="flex items-center gap-1 text-sm uppercase tracking-widest font-black"><Phone size={14} className="text-primary" /> {user?.phone}</span>
              {user?.email && <span className="flex items-center gap-1 text-sm uppercase tracking-widest font-black"><Mail size={14} className="text-primary" /> {user?.email}</span>}
            </div>
          </div>
          <button 
            onClick={logout}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl border-2 border-accent/20 text-accent font-black text-sm uppercase tracking-widest hover:bg-accent hover:text-white transition-all"
          >
            <LogOut size={18} /> Logout
          </button>
        </section>

        {/* Saved Addresses */}
        <section className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-black text-gray-500 uppercase tracking-widest">Saved Addresses</h3>
            <button
              onClick={() => setShowAddAddress((current) => !current)}
              className="text-primary text-[10px] font-black uppercase tracking-widest flex items-center gap-1"
            >
              <Plus size={14} /> Add New
            </button>
          </div>

          {showAddAddress && (
            <AddressForm
              title="Save a new address"
              description="These addresses are used during checkout and delivery tracking."
              onCreated={handleAddressCreated}
              onCancel={() => setShowAddAddress(false)}
            />
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {addresses?.map((addr) => (
              <div key={addr.id} className="glass-card p-4 flex gap-4 group">
                <div className="h-10 w-10 bg-white/5 rounded-xl flex items-center justify-center text-gray-500 group-hover:text-primary transition-all">
                  <MapPin size={20} />
                </div>
                <div className="flex-grow">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest underline decoration-primary decoration-2 underline-offset-4">{addr.label || 'Other'}</p>
                    <button onClick={() => deleteAddress(addr.id)} className="text-gray-700 hover:text-accent transition-all"><Trash2 size={14} /></button>
                  </div>
                  <p className="text-sm font-bold text-white mt-1 leading-tight">{addr.line1}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{addr.area}, {addr.city} - {addr.pincode}</p>
                  {addr.isDefault && (
                    <span className="inline-block mt-2 text-[8px] font-black bg-primary/20 text-primary uppercase tracking-widest px-2 py-0.5 rounded-full border border-primary/20">Default</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Other Actions */}
        <section className="space-y-4">
          <h3 className="text-sm font-black text-gray-500 uppercase tracking-widest px-1">App Settings</h3>
          <div className="space-y-2">
            {[
              { icon: <Settings size={18} />, label: 'Settings & Privacy' },
              { icon: <ShieldCheck size={18} />, label: 'Safety & Support' },
            ].map((item, i) => (
              <button key={i} className="w-full glass-card p-4 flex items-center justify-between hover:bg-white/10 transition-all border border-white/5">
                <div className="flex items-center gap-4">
                  <div className="text-gray-500">{item.icon}</div>
                  <span className="font-bold text-sm tracking-tight">{item.label}</span>
                </div>
                <ChevronRight size={18} className="text-gray-700" />
              </button>
            ))}
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  );
};

export default Profile;
