import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../../components/Navbar';
import BottomNav from '../../components/BottomNav';
import { useCart } from '../../context/CartContext';
import { 
  Minus, Plus, Trash2, ArrowRight, ShoppingBag, 
  Truck, ShieldCheck, CreditCard, ChevronLeft 
} from 'lucide-react';
import { cn } from '../../utils/cn';

const Cart = () => {
  const { cart, updateQuantity, removeFromCart, subtotal, itemCount } = useCart();
  const navigate = useNavigate();

  const FREE_DELIVERY_THRESHOLD = 500;
  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : 40;
  const total = subtotal + deliveryFee;
  const progressToFree = Math.min((subtotal / FREE_DELIVERY_THRESHOLD) * 100, 100);

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, staggerChildren: 0.1 } }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen pb-24 bg-charcoal">
        <Navbar />
        <motion.main 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-7xl mx-auto px-4 mt-32 flex flex-col items-center justify-center text-center space-y-8"
        >
          <div className="relative">
            <div className="h-40 w-40 bg-white/5 rounded-[3rem] flex items-center justify-center text-gray-800 border border-white/5">
              <ShoppingBag size={80} strokeWidth={1} />
            </div>
            <motion.div 
               animate={{ scale: [1, 1.2, 1] }}
               transition={{ duration: 2, repeat: Infinity }}
               className="absolute -top-2 -right-2 h-12 w-12 bg-primary rounded-2xl flex items-center justify-center text-charcoal shadow-2xl"
            >
              <Plus size={24} strokeWidth={3} />
            </motion.div>
          </div>
          <div className="space-y-2">
            <h2 className="text-4xl font-black uppercase tracking-tighter text-white">Your Zip is Empty</h2>
            <p className="text-gray-500 font-medium max-w-xs mx-auto">
              Your daily essentials are waiting to be zipped. Add items to see them here!
            </p>
          </div>
          <Link to="/shop" className="btn-primary group px-12 py-5 text-lg !rounded-[2rem]">
            Explore Store <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </motion.main>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-32 bg-charcoal selection:bg-primary/30">
      <Navbar />
      
      <motion.main 
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="max-w-2xl mx-auto px-4 mt-10 space-y-8"
      >
        <div className="flex items-end justify-between px-2">
          <div className="space-y-1">
             <button 
               onClick={() => navigate('/shop')}
               className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-primary transition-colors mb-2"
             >
                <ChevronLeft size={14} /> Continue Shopping
             </button>
             <h2 className="text-5xl font-black uppercase tracking-tighter text-white leading-none">Your Zip</h2>
          </div>
          <div className="h-10 px-4 bg-primary rounded-2xl flex items-center justify-center text-charcoal font-black text-xs uppercase tracking-widest shadow-lg">
             {itemCount} Items
          </div>
        </div>

        {/* Free Delivery Progress Bar */}
        <div className="glass-card !bg-white/5 !p-6 space-y-4 border-white/5">
          <div className="flex items-center justify-between">
             <div className="flex items-center gap-3">
                <div className={cn("p-2 rounded-xl border", subtotal >= FREE_DELIVERY_THRESHOLD ? "bg-green-500/20 border-green-500/20 text-green-400" : "bg-primary/10 border-primary/20 text-primary")}>
                   <Truck size={20} />
                </div>
                <div>
                   <h3 className="font-bold text-sm text-white">
                      {subtotal >= FREE_DELIVERY_THRESHOLD ? "Free Delivery Applied!" : "Free Delivery Progress"}
                   </h3>
                   <p className="text-[10px] uppercase font-black tracking-widest text-gray-500">
                      {subtotal >= FREE_DELIVERY_THRESHOLD ? "You saved ₹40!" : `Add ₹${FREE_DELIVERY_THRESHOLD - subtotal} more for FREE Delivery`}
                   </p>
                </div>
             </div>
             {subtotal < FREE_DELIVERY_THRESHOLD && (
                <span className="text-xs font-black text-white">₹{subtotal} / ₹{FREE_DELIVERY_THRESHOLD}</span>
             )}
          </div>
          
          <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
             <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progressToFree}%` }}
                className={cn("h-full rounded-full transition-all duration-500 shadow-[0_0_15px_rgba(255,255,255,0.1)]", subtotal >= FREE_DELIVERY_THRESHOLD ? "bg-green-400" : "bg-primary")}
             />
          </div>
        </div>

        {/* Items Cluster */}
        <div className="space-y-3">
          <AnimatePresence mode='popLayout'>
            {cart.map((item) => (
              <motion.div 
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                key={item.id} 
                className="glass-card flex items-center gap-5 p-4 bg-[#181818] border-white/5 group hover:border-white/10 transition-all"
              >
                <div className="h-24 w-24 bg-white/5 rounded-[1.5rem] overflow-hidden flex-shrink-0 relative">
                  <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover group-hover:scale-110 transition-all duration-500" />
                  <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                
                <div className="flex-grow min-w-0 space-y-1">
                  <h3 className="font-bold text-lg leading-tight text-white mb-1">{item.name}</h3>
                  <div className="flex items-center gap-3">
                     <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest bg-white/5 px-2 py-0.5 rounded-md border border-white/5">{item.unit}</span>
                     <span className="text-sm font-black text-white/40">₹{item.price} / unit</span>
                  </div>
                  <p className="text-xl font-black text-white pt-2">₹{(item.price * item.quantity).toFixed(2)}</p>
                </div>

                <div className="flex flex-col items-end justify-between self-stretch pt-1">
                  <button 
                    onClick={() => removeFromCart(item.id)} 
                    className="text-gray-600 hover:text-accent transition-all p-2 bg-white/5 rounded-xl border border-transparent hover:border-accent/20"
                  >
                    <Trash2 size={16} />
                  </button>
                  
                  <div className="flex items-center bg-white/5 rounded-2xl border border-white/10 p-1 backdrop-blur-xl">
                    <button 
                      onClick={() => updateQuantity(item.id, -1)}
                      className="h-10 w-10 flex items-center justify-center hover:bg-white/10 rounded-xl transition-all text-gray-400 hover:text-white"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-8 text-center font-black text-sm">{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.id, 1)}
                      className="h-10 w-10 flex items-center justify-center hover:bg-primary transition-all rounded-xl text-gray-400 hover:text-charcoal"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Order Summary / Checkout Section */}
        <div className="glass-card p-10 space-y-6 border-white/5 bg-gradient-to-br from-white/5 items-center justify-center to-transparent shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5">
             <ShoppingBag size={120} />
          </div>
          
          <div className="space-y-4 relative z-10">
            <div className="flex items-center justify-between text-gray-400 font-bold uppercase text-[10px] tracking-[0.2em]">
              <span>Cart Subtotal</span>
              <span className="text-white text-lg font-black">₹{subtotal.toFixed(2)}</span>
            </div>
            
            <div className="flex items-center justify-between text-gray-400 font-bold uppercase text-[10px] tracking-[0.2em]">
              <span className="flex items-center gap-2">
                <Truck size={14} className="text-gray-600" /> Delivery Fee
              </span>
              <span className={cn("text-lg font-black", deliveryFee === 0 ? 'text-green-400' : 'text-white')}>
                {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee.toFixed(2)}`}
              </span>
            </div>

            <div className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/5">
               <ShieldCheck size={18} className="text-primary" />
               <p className="text-[10px] uppercase font-black tracking-widest text-gray-500 leading-tight">
                  <span className="text-white">Secure Checkout</span> backed by AWS Cloud & Razorpay Grade Security
               </p>
            </div>

            <div className="h-px bg-white/5 my-6" />
            
            <div className="flex items-end justify-between">
              <div>
                 <span className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500 block mb-1">To Pay</span>
                 <span className="text-4xl font-black text-white tracking-tighter leading-none">₹{total.toFixed(2)}</span>
              </div>
              <button 
                onClick={() => navigate('/checkout')}
                className="btn-primary group h-16 px-10 text-lg !rounded-[2rem] shadow-[0_20px_50px_rgba(255,214,0,0.15)] active:scale-95"
              >
                Checkout <ArrowRight size={22} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>

        {/* Payment Methods Visual */}
        <div className="flex items-center justify-center gap-6 opacity-30 grayscale hover:grayscale-0 transition-all pb-10">
           <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest">
              <CreditCard size={14} /> Cards
           </div>
           <div className="h-1 w-1 bg-gray-700 rounded-full" />
           <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest">
              <Zap size={14} /> UPI
           </div>
           <div className="h-1 w-1 bg-gray-700 rounded-full" />
           <div className="text-[10px] font-black uppercase tracking-widest">
              Net Banking
           </div>
        </div>
      </motion.main>

      <BottomNav />
    </div>
  );
};

export default Cart;
