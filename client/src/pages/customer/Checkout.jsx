import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import Navbar from '../../components/Navbar';
import BottomNav from '../../components/BottomNav';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import { MapPin, Plus, ChevronRight, Zap, CreditCard, Banknote, Ticket, Loader2 } from 'lucide-react';

const Checkout = () => {
  const { cart, subtotal, clearCart } = useCart();
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [isPlacing, setIsPlacing] = useState(false);
  const navigate = useNavigate();

  const { data: addresses, refetch: refetchAddresses } = useQuery({
    queryKey: ['addresses'],
    queryFn: async () => {
      const { data } = await api.get('/addresses');
      if (data.length > 0 && !selectedAddress) setSelectedAddress(data.find(a => a.isDefault) || data[0]);
      return data;
    },
  });

  const { data: rangeStatus } = useQuery({
    queryKey: ['range-check', selectedAddress?.id],
    queryFn: async () => {
      if (!selectedAddress) return null;
      const { data } = await api.get('/addresses/check-range', {
        params: { lat: selectedAddress.lat, lng: selectedAddress.lng }
      });
      return data;
    },
    enabled: !!selectedAddress,
  });

  const applyCoupon = async () => {
    if (!coupon) return;
    try {
      const { data } = await api.post('/offers/validate', { code: coupon, cartTotal: subtotal });
      setDiscount(data.discount);
      toast.success(`Coupon applied! Saved ₹${data.discount}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Invalid coupon');
    }
  };

  const placeOrder = async () => {
    if (!selectedAddress) return toast.error('Please select an address');
    if (rangeStatus && !rangeStatus.inRange) return toast.error('Address out of delivery range');

    setIsPlacing(true);
    try {
      const orderData = {
        addressId: selectedAddress.id,
        items: cart.map(i => ({ productId: i.id, quantity: i.quantity })),
        paymentMethod,
        couponCode: discount > 0 ? coupon : null,
      };

      const { data } = await api.post('/orders', orderData);
      toast.success('Order placed successfully! ⚡');
      clearCart();
      navigate(`/order/${data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to place order');
    } finally {
      setIsPlacing(false);
    }
  };

  const deliveryFee = subtotal >= 500 ? 0 : 40;
  const tax = Number((subtotal * 0.05).toFixed(2));
  const finalTotal = subtotal + deliveryFee + tax - discount;

  return (
    <div className="pb-24">
      <Navbar />
      
      <main className="max-w-3xl mx-auto px-4 mt-8 space-y-6 animate-slide-up">
        <h2 className="text-3xl font-black uppercase tracking-tighter px-1">Checkout</h2>

        {/* Address Selection */}
        <section className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-black text-gray-500 uppercase tracking-widest">Delivery Address</h3>
            <button className="text-primary text-xs font-black uppercase tracking-widest hov:underline flex items-center gap-1">
              <Plus size={14} /> Add New
            </button>
          </div>
          
          <div className="space-y-3">
            {addresses?.map((addr) => (
              <div 
                key={addr.id}
                onClick={() => setSelectedAddress(addr)}
                className={`glass-card p-4 flex items-start gap-4 cursor-pointer border-2 transition-all ${
                  selectedAddress?.id === addr.id ? 'border-primary bg-primary/5' : 'border-white/5 hover:border-white/20'
                }`}
              >
                <div className={`p-2 rounded-xl border ${selectedAddress?.id === addr.id ? 'bg-primary text-charcoal border-primary' : 'bg-white/5 text-gray-500 border-white/10'}`}>
                  <MapPin size={20} />
                </div>
                <div className="flex-grow">
                  <p className="font-bold text-white uppercase tracking-wider text-xs">{addr.label || 'Other'}</p>
                  <p className="text-sm text-gray-400 mt-1">{addr.line1}, {addr.area}, {addr.city}</p>
                </div>
              </div>
            ))}
            
            {selectedAddress && rangeStatus && !rangeStatus.inRange && (
              <div className="bg-accent/10 border border-accent/20 rounded-2xl p-4 flex gap-3 text-accent animate-pulse">
                <MapPin size={24} className="flex-shrink-0" />
                <div className="text-xs">
                  <p className="font-black uppercase tracking-widest">Out of Range</p>
                  <p className="font-medium mt-1">{rangeStatus.message}</p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Payment Method */}
        <section className="space-y-4">
          <h3 className="text-sm font-black text-gray-500 uppercase tracking-widest px-1">Payment Method</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { id: 'upi', icon: <Zap size={18} />, label: 'UPI / GPay' },
              { id: 'card', icon: <CreditCard size={18} />, label: 'Credit/Debit' },
              { id: 'cod', icon: <Banknote size={18} />, label: 'Cash on Delivery' },
            ].map(pm => (
              <button
                key={pm.id}
                onClick={() => setPaymentMethod(pm.id)}
                className={`glass-card p-4 flex items-center justify-center gap-2 font-bold uppercase text-[10px] tracking-widest transition-all border-2 ${
                  paymentMethod === pm.id ? 'border-primary bg-primary/5 text-primary' : 'text-gray-400 border-white/5 hover:text-white'
                }`}
              >
                {pm.icon} {pm.label}
              </button>
            ))}
          </div>
        </section>

        {/* Coupons */}
        <section className="glass-card p-4 flex items-center gap-3">
          <Ticket size={20} className="text-primary" />
          <input 
            type="text" 
            placeholder="ENTER COUPON CODE"
            className="flex-grow bg-transparent border-none text-xs font-black uppercase tracking-widest placeholder:text-gray-600 focus:ring-0"
            value={coupon}
            onChange={(e) => setCoupon(e.target.value.toUpperCase())}
          />
          <button 
            onClick={applyCoupon}
            disabled={!coupon}
            className="text-primary text-xs font-black uppercase tracking-widest disabled:opacity-30"
          >
            Apply
          </button>
        </section>

        {/* Final Summary */}
        <div className="glass-card p-6 space-y-3 bg-gradient-premium border-primary/10">
          <div className="flex justify-between text-[10px] font-black text-gray-500 uppercase tracking-widest">
            <span>Order Value</span>
            <span className="text-white">₹{subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-[10px] font-black text-gray-500 uppercase tracking-widest">
            <span>Delivery Fee</span>
            <span className={deliveryFee === 0 ? 'text-primary' : 'text-white'}>
              {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee.toFixed(2)}`}
            </span>
          </div>
          <div className="flex justify-between text-[10px] font-black text-gray-500 uppercase tracking-widest">
            <span>Taxes (5% CST)</span>
            <span className="text-white">₹{tax}</span>
          </div>
          {discount > 0 && (
            <div className="flex justify-between text-[10px] font-black text-primary uppercase tracking-widest">
              <span>Coupon Discount</span>
              <span>-₹{discount}</span>
            </div>
          )}
          <div className="h-px bg-white/5 my-2" />
          <div className="flex justify-between items-center">
            <span className="text-xl font-black uppercase tracking-tighter">To Pay</span>
            <span className="text-3xl font-black text-primary">₹{finalTotal.toFixed(2)}</span>
          </div>
          
          <button 
            onClick={placeOrder}
            disabled={isPlacing || (rangeStatus && !rangeStatus.inRange)}
            className="btn-primary w-full h-14 mt-4 shadow-xl disabled:bg-gray-700 disabled:text-gray-500"
          >
            {isPlacing ? <Loader2 className="animate-spin" /> : (
              <>Place Order <ChevronRight size={20} /></>
            )}
          </button>
        </div>
      </main>

      <BottomNav />
    </div>
  );
};

export default Checkout;
