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

const Checkout = () => {
  const { cart, subtotal, clearCart, itemCount } = useCart();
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
    <div className="min-h-screen bg-blinkit-bg pb-32">
      <Navbar />
      
      <main className="max-w-3xl mx-auto px-4 mt-8 space-y-6">
        <div className="space-y-1 px-1">
           <h2 className="text-3xl font-black text-blinkit-text lowercase tracking-tight">checkout</h2>
           <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">{itemCount} items • ₹{finalTotal.toFixed(2)} total</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          <div className="lg:col-span-3 space-y-6">
            {/* Address Selection */}
            <section className="white-card space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-blinkit-text lowercase italic">delivery address</h3>
                <button className="text-blinkit-green text-xs font-black uppercase tracking-tighter hover:underline flex items-center gap-1 bg-blinkit-green/5 px-3 py-1.5 rounded-lg transition-all">
                  <Plus size={14} /> Add New
                </button>
              </div>
              
              <div className="space-y-3">
                {addresses?.map((addr) => (
                  <div 
                    key={addr.id}
                    onClick={() => setSelectedAddress(addr)}
                    className={cn(
                      "p-4 rounded-2xl flex items-start gap-4 cursor-pointer border-2 transition-all group",
                      selectedAddress?.id === addr.id ? 'border-blinkit-green bg-blinkit-green/5' : 'border-gray-100 hover:border-gray-200 bg-white'
                    )}
                  >
                    <div className={cn(
                      "p-3 rounded-xl border transition-all",
                      selectedAddress?.id === addr.id ? 'bg-blinkit-green text-white border-blinkit-green' : 'bg-gray-50 text-gray-400 border-gray-100'
                    )}>
                      <MapPin size={20} />
                    </div>
                    <div className="flex-grow space-y-1">
                      <div className="flex items-center justify-between">
                        <p className={cn("font-black uppercase tracking-widest text-[10px]", selectedAddress?.id === addr.id ? 'text-blinkit-green' : 'text-gray-400')}>
                          {addr.label || 'Other'}
                        </p>
                        {selectedAddress?.id === addr.id && <Zap size={14} className="text-blinkit-green fill-current" />}
                      </div>
                      <p className="text-sm font-bold text-blinkit-text leading-snug">{addr.line1}</p>
                      <p className="text-[11px] text-gray-500 font-medium lowercase italic">{addr.area}, {addr.city}</p>
                    </div>
                  </div>
                ))}
                
                {selectedAddress && rangeStatus && !rangeStatus.inRange && (
                  <div className="bg-red-50 border border-red-100 rounded-2xl p-4 flex gap-4 text-red-600 animate-pulse">
                    <MapPin size={24} className="flex-shrink-0" />
                    <div className="space-y-1">
                      <p className="font-black uppercase tracking-widest text-xs">Out of Range</p>
                      <p className="text-[11px] font-bold leading-tight">{rangeStatus.message}</p>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Payment Method */}
            <section className="white-card space-y-4">
              <h3 className="text-sm font-bold text-blinkit-text lowercase italic">payment method</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[
                  { id: 'upi', icon: <Zap size={18} />, label: 'UPI / GPay' },
                  { id: 'card', icon: <CreditCard size={18} />, label: 'Credit/Debit' },
                  { id: 'cod', icon: <Banknote size={18} />, label: 'Cash on Delivery' },
                ].map(pm => (
                  <button
                    key={pm.id}
                    onClick={() => setPaymentMethod(pm.id)}
                    className={cn(
                      "p-4 flex flex-col items-center justify-center gap-2 font-bold uppercase text-[10px] tracking-widest transition-all border-2 rounded-2xl",
                      paymentMethod === pm.id ? 'border-blinkit-green bg-blinkit-green/5 text-blinkit-green' : 'text-gray-400 border-gray-100 bg-white hover:border-gray-200'
                    )}
                  >
                    <div className={cn("p-2 rounded-xl border", paymentMethod === pm.id ? 'bg-blinkit-green text-white border-blinkit-green' : 'bg-gray-50 border-transparent')}>
                      {pm.icon}
                    </div>
                    {pm.label}
                  </button>
                ))}
              </div>
            </section>
          </div>

          <div className="lg:col-span-2 space-y-6">
            {/* Coupons */}
            <section className="white-card !p-2 flex items-center gap-3 border shadow-sm">
              <div className="h-10 w-10 flex items-center justify-center bg-primary/20 text-black rounded-xl">
                 <Ticket size={20} />
              </div>
              <input 
                type="text" 
                placeholder="PROMO CODE"
                className="flex-grow bg-transparent border-none text-[11px] font-black uppercase tracking-[0.2em] placeholder:text-gray-400 focus:ring-0 outline-none"
                value={coupon}
                onChange={(e) => setCoupon(e.target.value.toUpperCase())}
              />
              <button 
                onClick={applyCoupon}
                disabled={!coupon}
                className="text-blinkit-green text-xs font-black uppercase tracking-tighter px-4 disabled:opacity-30 hover:underline"
              >
                Apply
              </button>
            </section>

            {/* Final Summary */}
            <div className="white-card space-y-4 shadow-xl border-blinkit-border">
              <h3 className="text-sm font-bold text-blinkit-text lowercase italic border-b border-gray-50 pb-2">bill summary</h3>
              
              <div className="space-y-2.5">
                <div className="flex justify-between text-xs font-medium text-gray-500">
                  <span>Item Total</span>
                  <span className="text-blinkit-text font-bold">₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xs font-medium text-gray-500">
                  <span>Delivery Fee</span>
                  <span className={cn("font-bold", deliveryFee === 0 ? 'text-blinkit-green' : 'text-blinkit-text')}>
                    {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between text-xs font-medium text-gray-500">
                  <span>Taxes & Handling</span>
                  <span className="text-blinkit-text font-bold">₹{tax}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-xs font-bold text-blinkit-green bg-blinkit-green/5 px-2 py-1 rounded-lg">
                    <span>Coupon Savings</span>
                    <span>-₹{discount}</span>
                  </div>
                )}
                
                <div className="h-px bg-gray-50 my-2" />
                
                <div className="flex justify-between items-center py-2">
                  <div className="flex flex-col">
                    <span className="text-sm font-black text-blinkit-text tracking-tighter uppercase whitespace-nowrap">Grand Total</span>
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest leading-none">Inclusive of all taxes</span>
                  </div>
                  <span className="text-3xl font-black text-blinkit-text tracking-tighter">₹{finalTotal.toFixed(2)}</span>
                </div>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-2xl space-y-3">
                 <div className="flex items-center gap-3">
                    <div className="bg-green-100 text-blinkit-green p-1.5 rounded-lg">
                       <Zap size={14} className="fill-current" />
                    </div>
                    <p className="text-[10px] font-black text-blinkit-green uppercase tracking-widest">Safe & Secure Payments</p>
                 </div>
                 <p className="text-[10px] text-gray-400 font-medium leading-relaxed italic">
                   Shifted to <span className="text-gray-600 font-bold">AWS Cloud</span> for 99.9% secure transaction processing. 100% money-back guarantee.
                 </p>
              </div>

              <button 
                onClick={placeOrder}
                disabled={isPlacing || (rangeStatus && !rangeStatus.inRange)}
                className="btn-success w-full h-14 !rounded-2xl shadow-xl shadow-green-500/10 disabled:grayscale disabled:opacity-50 flex items-center justify-center gap-3 text-lg"
              >
                {isPlacing ? <Loader2 className="animate-spin" /> : (
                  <>Place Order <ChevronRight size={22} /></>
                )}
              </button>
            </div>
          </div>
        </div>
      </main>

      <BottomNav />
    </div>
  );
};

export default Checkout;
