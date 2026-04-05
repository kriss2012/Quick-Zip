import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import BottomNav from '../../components/BottomNav';
import { useCart } from '../../context/CartContext';
import { Minus, Plus, Trash2, ArrowRight, ShoppingBag, Truck } from 'lucide-react';

const Cart = () => {
  const { cart, updateQuantity, removeFromCart, subtotal, itemCount } = useCart();
  const navigate = useNavigate();

  const deliveryFee = subtotal >= 500 ? 0 : 40;
  const total = subtotal + deliveryFee;

  if (cart.length === 0) {
    return (
      <div className="min-h-screen pb-24">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 mt-20 flex flex-col items-center justify-center text-center space-y-6 animate-slide-up">
          <div className="h-32 w-32 bg-white/5 rounded-full flex items-center justify-center text-gray-700">
            <ShoppingBag size={64} />
          </div>
          <div>
            <h2 className="text-3xl font-black uppercase tracking-tighter">Your cart is empty</h2>
            <p className="text-gray-500 font-medium max-w-xs mx-auto mt-2">
              Looks like you haven't added anything to your zip yet. Let's change that!
            </p>
          </div>
          <Link to="/shop" className="btn-primary px-10 py-4 text-lg">
            Start Shopping
          </Link>
        </main>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="pb-24">
      <Navbar />
      
      <main className="max-w-3xl mx-auto px-4 mt-8 space-y-8 animate-slide-up">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-black uppercase tracking-tighter">Your Zip <span className="text-primary">({itemCount})</span></h2>
          <button onClick={() => navigate('/shop')} className="text-primary text-xs font-black uppercase tracking-widest hover:underline">Add more items</button>
        </div>

        {/* Cart Items */}
        <div className="space-y-4">
          {cart.map((item) => (
            <div key={item.id} className="glass-card flex items-center gap-4 p-4">
              <div className="h-20 w-20 bg-white/5 rounded-xl overflow-hidden flex-shrink-0">
                <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
              </div>
              <div className="flex-grow min-w-0">
                <h3 className="font-bold text-lg leading-tight truncate">{item.name}</h3>
                <p className="text-xs font-black text-gray-500 uppercase tracking-widest">{item.unit}</p>
                <p className="text-lg font-black mt-1">₹{item.price}</p>
              </div>
              <div className="flex flex-col items-end justify-between self-stretch">
                <button onClick={() => removeFromCart(item.id)} className="text-gray-600 hover:text-accent transition-all p-1">
                  <Trash2 size={18} />
                </button>
                <div className="flex items-center bg-white/5 rounded-xl border border-white/10 p-1">
                  <button 
                    onClick={() => updateQuantity(item.id, -1)}
                    className="h-8 w-8 flex items-center justify-center hover:bg-white/5 rounded-lg transition-all"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="w-8 text-center font-black">{item.quantity}</span>
                  <button 
                    onClick={() => updateQuantity(item.id, 1)}
                    className="h-8 w-8 flex items-center justify-center hover:bg-white/5 rounded-lg transition-all"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="glass-card p-6 space-y-4 border-primary/20 shadow-[0_0_40px_rgba(255,214,0,0.05)]">
          <div className="flex items-center justify-between text-gray-400 font-bold uppercase text-[10px] tracking-widest">
            <span>Subtotal</span>
            <span className="text-white text-sm">₹{subtotal.toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between text-gray-400 font-bold uppercase text-[10px] tracking-widest">
            <span className="flex items-center gap-2">
              <Truck size={14} /> Delivery Fee
            </span>
            <span className={deliveryFee === 0 ? 'text-primary font-black' : 'text-white text-sm'}>
              {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee.toFixed(2)}`}
            </span>
          </div>
          {deliveryFee > 0 && (
            <p className="bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest p-2 rounded-lg text-center">
              Add ₹{500 - subtotal} more for FREE delivery
            </p>
          )}
          <div className="h-px bg-white/10 my-2" />
          <div className="flex items-center justify-between">
            <span className="text-xl font-black uppercase tracking-tighter">Total</span>
            <span className="text-2xl font-black text-primary">₹{total.toFixed(2)}</span>
          </div>
          
          <button 
            onClick={() => navigate('/checkout')}
            className="btn-primary w-full h-14 text-lg mt-4 shadow-xl"
          >
            Proceed to Checkout <ArrowRight size={20} />
          </button>
        </div>
      </main>

      <BottomNav />
    </div>
  );
};

export default Cart;
