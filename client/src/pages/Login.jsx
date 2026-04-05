import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { Phone, Lock, ArrowRight, Loader2 } from 'lucide-react';

const Login = () => {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!phone || !password) return toast.error('Fill in all fields');
    
    setLoading(true);
    try {
      const user = await login(phone, password);
      toast.success(`Welcome back, ${user.name || 'User'}!`);
      navigate(user.role === 'rider' ? '/rider/dashboard' : '/');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-charcoal px-4 py-12">
      <div className="w-full max-w-md space-y-8 animate-slide-up">
        {/* Logo */}
        <div className="text-center group">
          <div className="mx-auto bg-primary h-16 w-16 flex items-center justify-center rounded-2xl group-hover:rotate-12 transition-all duration-500 shadow-[0_0_30px_rgba(255,214,0,0.3)]">
            <span className="text-charcoal text-4xl font-black">⚡</span>
          </div>
          <h2 className="mt-6 text-4xl font-black tracking-tighter uppercase">
            Quick<span className="text-primary">-Zip</span>
          </h2>
          <p className="mt-2 text-gray-400 font-medium">Zipped to your door in minutes</p>
        </div>

        {/* Card */}
        <div className="glass-card p-8 space-y-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-400 uppercase tracking-widest px-1">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-4 top-3.5 text-gray-500" size={18} />
                <input
                  type="text"
                  placeholder="+91 98765 43210"
                  className="input-field w-full pl-12"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-400 uppercase tracking-widest px-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-3.5 text-gray-500" size={18} />
                <input
                  type="password"
                  placeholder="••••••••"
                  className="input-field w-full pl-12"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full h-14 text-lg"
            >
              {loading ? <Loader2 className="animate-spin" /> : (
                <>Login Now <ArrowRight size={20} /></>
              )}
            </button>
          </form>

          <div className="text-center pt-2">
            <p className="text-gray-400 text-sm">
              Don't have an account?{' '}
              <Link to="/register" className="text-primary font-bold hover:underline">
                Register here
              </Link>
            </p>
          </div>
        </div>

        {/* Dev disclaimer */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-xs text-gray-500 text-center">
          <p>Demo credentials available in seed file.</p>
          <p className="mt-1">Use +919876543210 / customer123</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
