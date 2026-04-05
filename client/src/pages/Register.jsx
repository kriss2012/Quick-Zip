import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { User, Phone, Mail, Lock, ArrowRight, Loader2, Bike, ShoppingBag } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    role: 'customer',
  });
  const [loading, setLoading] = useState(false);
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.password) {
      return toast.error('Please fill required fields');
    }
    
    setLoading(true);
    try {
      await registerUser(formData);
      toast.success('Registration successful!');
      navigate(formData.role === 'rider' ? '/rider/dashboard' : '/');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-charcoal px-4 py-8">
      <div className="w-full max-w-md space-y-8 animate-slide-up">
        {/* Header */}
        <div className="text-center group">
          <div className="mx-auto bg-primary h-14 w-14 flex items-center justify-center rounded-2xl group-hover:rotate-12 transition-all transition-all shadow-[0_0_20px_rgba(255,214,0,0.2)]">
            <span className="text-charcoal text-3xl font-black">⚡</span>
          </div>
          <h2 className="mt-4 text-3xl font-black tracking-tighter uppercase">
            Join Quick<span className="text-primary">-Zip</span>
          </h2>
          <p className="mt-1 text-gray-400 font-medium">Create your account to start zipping</p>
        </div>

        {/* Card */}
        <div className="glass-card p-6 space-y-6">
          {/* Role Toggle */}
          <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
            <button
              onClick={() => setFormData({ ...formData, role: 'customer' })}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold transition-all ${
                formData.role === 'customer' ? 'bg-primary text-charcoal shadow-lg' : 'text-gray-400 hover:text-white'
              }`}
            >
              <ShoppingBag size={16} /> Customer
            </button>
            <button
              onClick={() => setFormData({ ...formData, role: 'rider' })}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold transition-all ${
                formData.role === 'rider' ? 'bg-accent text-white shadow-lg' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Bike size={16} /> Rider
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest pl-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-2.5 text-gray-500" size={16} />
                <input
                  type="text"
                  placeholder="Rahul Sharma"
                  className="input-field w-full pl-10 py-2.5 text-sm"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest pl-1">Phone (Required)</label>
              <div className="relative">
                <Phone className="absolute left-3 top-2.5 text-gray-500" size={16} />
                <input
                  type="text"
                  placeholder="+91 98765 43210"
                  className="input-field w-full pl-10 py-2.5 text-sm"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest pl-1">Email (Optional)</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 text-gray-500" size={16} />
                <input
                  type="email"
                  placeholder="rahul@example.com"
                  className="input-field w-full pl-10 py-2.5 text-sm"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest pl-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 text-gray-500" size={16} />
                <input
                  type="password"
                  placeholder="Min 8 characters"
                  className="input-field w-full pl-10 py-2.5 text-sm"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full h-12 text-md font-black flex items-center justify-center gap-2 rounded-xl transition-all active:scale-95 ${
                formData.role === 'rider' ? 'bg-accent text-white shadow-accent/20' : 'bg-primary text-charcoal shadow-primary/20 hover:scale-[1.02]'
              } shadow-xl`}
            >
              {loading ? <Loader2 className="animate-spin" /> : (
                <>Sign Up Now <ArrowRight size={18} /></>
              )}
            </button>
          </form>

          <div className="text-center">
            <p className="text-gray-500 text-xs font-medium">
              Already with us?{' '}
              <Link to="/login" className="text-primary font-black hover:underline">
                Login here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
