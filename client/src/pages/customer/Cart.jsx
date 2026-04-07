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
      <div className="min-h-screen pb-24 bg-blinkit-bg">
        <Navbar />
        <motion.main 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-7xl mx-auto px-4 mt-32 flex flex-col items-center justify-center text-center space-y-6"
        >
          <div className="relative">
            <div className="h-40 w-40 bg-white rounded-[3rem] shadow-sm flex items-center justify-center text-gray-200 border border-blinkit-border">
              <ShoppingBag size={80} strokeWidth={1} />
            </div>
            <motion.div 
               animate={{ scale: [1, 1.2, 1] }}
               transition={{ duration: 2, repeat: Infinity }}
               className="absolute -top-2 -right-2 h-12 w-12 bg-primary rounded-2xl flex items-center justify-center text-black shadow-lg"
            >
              <Plus size={24} strokeWidth={3} />
            </motion.div>
          </div>
          <div className="space-y-1">
            <h2 className="text-2xl font-black text-blinkit-text lowercase tracking-tight">your zip is empty</h2>
            <p className="text-sm text-gray-400 font-medium max-w-xs mx-auto">
              Your daily essentials are waiting to be zipped. Add items to see them here!
            </p>
          </div>
          <Link to="/shop" className="btn-primary px-10 py-3 !rounded-xl shadow-lg">
            Start Shopping <ArrowRight size={18} />
          </Link>
        </motion.main>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-32 bg-blinkit-bg">
      <Navbar />
      
      <motion.main 
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="max-w-2xl mx-auto px-4 mt-8 space-y-6"
      >
        <div className="flex items-center justify-between px-2">
           <h2 className="text-2xl font-black text-blinkit-text lowercase tracking-tight">your zip ({itemCount} items)</h2>
           <button 
             onClick={() => navigate('/shop')}
             className="text-xs font-bold text-blinkit-green hover:underline"
           >
              Add more items
           </button>
        </div>

        {/* Free Delivery Progress Bar - Blinkit Style */}
        <div className="white-card !p-5 space-y-3">
          <div className="flex items-start gap-4">
              <div className={cn("p-2 rounded-xl", subtotal >= FREE_DELIVERY_THRESHOLD ? "bg-green-50 text-blinkit-green" : "bg-orange-50 text-orange-500")}>
                 <Truck size={20} />
              </div>
              <div className="flex-grow">
                 <h3 className="font-bold text-sm text-blinkit-text">
                    {subtotal >= FREE_DELIVERY_THRESHOLD ? "Free delivery applied" : "Delivery fee ₹40"}
                 </h3>
                 <p className="text-xs text-gray-500 font-medium">
                    {subtotal >= FREE_DELIVERY_THRESHOLD ? "You're saving ₹40 on this order!" : `Add items worth ₹${FREE_DELIVERY_THRESHOLD - subtotal} more for free delivery`}
                 </p>
              </div>
          </div>
          
          <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
             <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progressToFree}%` }}
                className={cn("h-full rounded-full transition-all duration-500", subtotal >= FREE_DELIVERY_THRESHOLD ? "bg-blinkit-green" : "bg-orange-400")}
             />
          </div>
        </div>

        {/* Items Cluster */}
        <div className="white-card !p-0 overflow-hidden divide-y divide-blinkit-border">
          <AnimatePresence mode='popLayout'>
            {cart.map((item) => (
              <motion.div 
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                key={item.id} 
                className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors group"
              >
                <div className="h-16 w-16 bg-white border border-blinkit-border rounded-lg overflow-hidden flex-shrink-0">
                  <img src={item.imageUrl} alt={item.name} className="h-full w-full object-contain" />
                </div>
                
                <div className="flex-grow min-w-0">
                  <h3 className="text-sm font-bold text-blinkit-text leading-tight truncate">{item.name}</h3>
                  <p className="text-[11px] text-gray-500 mb-1">{item.unit}</p>
                  <p className="text-sm font-bold text-blinkit-text">₹{item.price}</p>
                </div>

                <div className="flex items-center gap-2 bg-blinkit-green text-white p-1 rounded-lg">
                  <button 
                    onClick={() => updateQuantity(item.id, -1)}
                    className="h-8 w-8 flex items-center justify-center hover:bg-white/10 rounded-md transition-all font-bold"
                  >
                    {item.quantity === 1 ? <Trash2 size={14} /> : <Minus size={14} />}
                  </button>
                  <span className="w-4 text-center font-bold text-sm">{item.quantity}</span>
                  <button 
                    onClick={() => updateQuantity(item.id, 1)}
                    className="h-8 w-8 flex items-center justify-center hover:bg-white/10 rounded-md transition-all font-bold"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Bil Summary Section */}
        <div className="white-card space-y-4">
          <h3 className="text-sm font-bold text-blinkit-text lowercase">bill details</h3>
          
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between text-gray-500">
              <span className="flex items-center gap-1.5"><ShoppingBag size={14} /> Item total</span>
              <span className="font-medium text-blinkit-text">₹{subtotal.toFixed(2)}</span>
            </div>
            
            <div className="flex items-center justify-between text-gray-500">
              <span className="flex items-center gap-1.5"><Truck size={14} /> Delivery fee</span>
              <span className={cn("font-medium", deliveryFee === 0 ? 'text-blinkit-green' : 'text-blinkit-text')}>
                {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee.toFixed(2)}`}
              </span>
            </div>

            <div className="h-px bg-blinkit-border my-2" />
            
            <div className="flex items-center justify-between text-sm font-bold text-blinkit-text">
              <span>Grand total</span>
              <span>₹{total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Cancellation Policy */}
        <div className="white-card !bg-gray-50 !border-dashed space-y-2">
           <h3 className="text-[11px] font-bold text-blinkit-text uppercase tracking-wider">Cancellation Policy</h3>
           <p className="text-[10px] text-gray-500 leading-relaxed font-medium">
             Orders cannot be cancelled once packed for delivery. In case of unexpected delays, a refund will be provided if the order is cancelled by the store.
           </p>
        </div>

        {/* Sticky Proceed Section */}
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-blinkit-border p-4 md:relative md:bg-transparent md:border-none md:p-0 z-40">
           <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
              <div className="flex flex-col">
                 <span className="text-[10px] font-bold text-gray-500 uppercase">To Pay</span>
                 <span className="text-xl font-black text-blinkit-text">₹{total.toFixed(2)}</span>
              </div>
              <button 
                onClick={() => navigate('/checkout')}
                className="btn-success flex-grow max-w-xs h-12 !rounded-xl text-md flex items-center justify-center gap-2"
              >
                Proceed to Pay <ArrowRight size={20} />
              </button>
           </div>
        </div>
      </motion.main>

      <BottomNav />
    </div>
  );
};

export default Cart;
