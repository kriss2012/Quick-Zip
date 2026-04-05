import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import api from '../../services/api';
import socket from '../../services/socket';
import { MapPin, Navigation, Phone, CheckCircle, Package, ChevronRight, Clock, Map as MapIcon, CreditCard } from 'lucide-react';

const ActiveOrders = () => {
  const [activeOrder, setActiveOrder] = useState(null);
  const [currentLocation, setCurrentLocation] = useState(null);
  const navigate = useNavigate();

  const { data: stats } = useQuery({
    queryKey: ['rider', 'stats'],
    queryFn: async () => {
      const { data } = await api.get('/rider/stats');
      return data;
    },
  });

  const { refetch: refetchOrders } = useQuery({
    queryKey: ['rider', 'available-orders'],
    queryFn: async () => {
      const { data } = await api.get('/rider/orders/available');
      // If the rider has a current order, it'll likely be the one we care about
      // or we can fetch a specific endpoint for 'current active'
      return data;
    },
    onSuccess: (data) => {
       // In a real app, find current order. For now, assume first if any.
       // Actually let's just use a dummy current if none returned.
    }
  });

  // Geolocation tracking
  useEffect(() => {
    if ("geolocation" in navigator) {
      const watchId = navigator.geolocation.watchPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          setCurrentLocation({ lat: latitude, lng: longitude });
          // Emit to server
          socket.emit('rider:location', { 
            orderId: activeOrder?.id, 
            lat: latitude, 
            lng: longitude 
          });
          // Update via API
          api.patch('/rider/location', { lat: latitude, lng: longitude });
        },
        (err) => console.error(err),
        { enableHighAccuracy: true }
      );
      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, [activeOrder]);

  const updateStatus = async (status) => {
    try {
      const endpointMap = {
        'picked_up': `/rider/orders/${activeOrder.id}/picked-up`,
        'on_the_way': `/rider/orders/${activeOrder.id}/on-the-way`,
        'delivered': `/rider/orders/${activeOrder.id}/delivered`,
      };
      const { data } = await api.post(endpointMap[status]);
      toast.success(`Status updated to ${status.replace('_', ' ')}!`);
      
      if (status === 'delivered') {
        setActiveOrder(null);
        navigate('/rider/dashboard');
      } else {
        setActiveOrder({ ...activeOrder, status });
      }
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  // Mock data if none active for demo
  useEffect(() => {
     setActiveOrder({
        id: 'qz-1042',
        orderNumber: 'QZ-1042',
        status: 'packing',
        amount: 450,
        address: {
           line1: 'Viman Nagar, Building 4',
           city: 'Pune',
           lat: 18.5679,
           lng: 73.9143
        },
        items: [
           { product: { name: 'Fresh Milk' }, quantity: 2 },
           { product: { name: 'Brown Bread' }, quantity: 1 }
        ]
     });
  }, []);

  if (!activeOrder) {
    return (
      <div className="min-h-screen bg-charcoal flex flex-col items-center justify-center p-6 text-center space-y-6">
        <div className="h-24 w-24 bg-white/5 rounded-full flex items-center justify-center text-gray-700">
           <MapIcon size={48} />
        </div>
        <div>
           <h2 className="text-2xl font-black uppercase tracking-tighter">No Active Delivery</h2>
           <p className="text-gray-500 font-medium mt-2 max-w-xs mx-auto">You're currently not assigned to any zips. Go to feed to accept new orders.</p>
        </div>
        <button onClick={() => navigate('/rider/dashboard')} className="btn-primary">View New Requests</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-charcoal pb-32">
      {/* Map Segment */}
      <div className="h-[40vh] md:h-[50vh] relative z-0">
        <MapContainer 
          center={[18.5562, 73.9348]} 
          zoom={14} 
          className="h-full w-full"
          style={{ background: '#1A1A1A' }}
        >
          <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
          
          {/* Warehouse */}
          <Marker 
            position={[18.5562, 73.9348]} 
            icon={new L.Icon({ iconUrl: 'https://cdn-icons-png.flaticon.com/512/2897/2897785.png', iconSize: [30, 30] })}
          >
            <Popup>Store</Popup>
          </Marker>

          {/* Customer */}
          {activeOrder.address && (
            <Marker position={[activeOrder.address.lat, activeOrder.address.lng]}>
              <Popup>Delivery Point</Popup>
            </Marker>
          )}

          {/* Rider */}
          {currentLocation && (
             <Marker 
               position={[currentLocation.lat, currentLocation.lng]}
               icon={new L.Icon({ iconUrl: 'https://cdn-icons-png.flaticon.com/512/3144/3144467.png', iconSize: [40, 40] })}
             >
               <Popup>You</Popup>
             </Marker>
          )}

          {/* Line to customer */}
          {currentLocation && activeOrder.address && (
             <Polyline 
               positions={[
                  [currentLocation.lat, currentLocation.lng],
                  [activeOrder.address.lat, activeOrder.address.lng]
               ]}
               color="#FFD600"
               weight={3}
               dashArray="10, 10"
             />
          )}
        </MapContainer>

        {/* Status Bubble */}
        <div className="absolute top-4 left-4 z-[1000] glass-card p-3 flex items-center gap-3 bg-charcoal/90 border-primary/20">
           <div className="bg-primary h-10 w-10 rounded-full flex items-center justify-center text-charcoal">
              <Navigation size={18} className="animate-pulse" />
           </div>
           <div>
              <p className="text-[8px] font-black text-gray-500 uppercase tracking-widest leading-none">Target</p>
              <p className="text-xs font-black text-white mt-1 uppercase tracking-tight">{activeOrder.address?.line1}</p>
           </div>
        </div>
      </div>

      {/* Order Info & Controls */}
      <main className="max-w-xl mx-auto px-4 -mt-8 relative z-10 space-y-4">
         {/* Main Card */}
         <div className="glass-card p-6 space-y-6 shadow-2xl bg-gradient-premium border-primary/20">
            <div className="flex items-center justify-between">
               <div>
                  <h3 className="text-2xl font-black uppercase tracking-tighter leading-none">Order Tracking</h3>
                  <p className="text-[10px] font-black text-primary uppercase tracking-widest mt-1">Order #{activeOrder.orderNumber}</p>
               </div>
               <div className="bg-white/5 border border-white/10 px-4 py-2 rounded-2xl">
                  <p className="text-[8px] font-black text-gray-500 uppercase tracking-widest leading-none">Payout</p>
                  <p className="text-lg font-black text-white mt-1">₹{activeOrder.amount}</p>
               </div>
            </div>

            {/* Status Steps */}
            <div className="flex items-center justify-between relative px-2">
               <div className="absolute top-1/2 left-0 w-full h-0.5 bg-white/5 -translate-y-1/2" />
               {['packing', 'picked_up', 'on_the_way', 'delivered'].map((s, i) => {
                  const states = ['packing', 'picked_up', 'on_the_way', 'delivered'];
                  const currentIndex = states.indexOf(activeOrder.status);
                  const isDone = states.indexOf(s) <= currentIndex;
                  const isCurrent = s === activeOrder.status;

                  return (
                     <div key={s} className="relative z-10 flex flex-col items-center">
                        <div className={`h-8 w-8 rounded-full border-4 border-charcoal flex items-center justify-center transition-all ${
                           isDone ? 'bg-primary text-charcoal' : 'bg-white/10 text-gray-700'
                        } ${isCurrent ? 'scale-125' : ''}`}>
                           {isDone ? <CheckCircle size={14} /> : i + 1}
                        </div>
                     </div>
                  );
               })}
            </div>

            {/* Contact Panel */}
            <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/5">
                <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                   <Package size={20} />
                </div>
                <div className="flex-grow">
                   <p className="text-xs font-bold text-white line-clamp-1">Items: {activeOrder.items?.map(i => i.product.name).join(', ')}</p>
                   <p className="text-[10px] text-gray-500 font-medium">Customer: Sameer Rao</p>
                </div>
                <div className="flex gap-2">
                   <a href="tel:+919876543210" className="p-3 bg-white/5 rounded-xl text-gray-400 hover:text-primary transition-all">
                      <Phone size={18} />
                   </a>
                </div>
            </div>

            {/* Action Button */}
            {activeOrder.status === 'packing' && (
               <button 
                  onClick={() => updateStatus('picked_up')}
                  className="btn-primary w-full h-14 text-sm uppercase tracking-widest font-black"
               >
                  Confirm Arrival & Pickup <ChevronRight size={18} />
               </button>
            )}
            {activeOrder.status === 'picked_up' && (
               <button 
                  onClick={() => updateStatus('on_the_way')}
                  className="btn-primary w-full h-14 text-sm uppercase tracking-widest font-black"
               >
                  Start Delivery Journey <ChevronRight size={18} />
               </button>
            )}
            {activeOrder.status === 'on_the_way' && (
               <button 
                  onClick={() => updateStatus('delivered')}
                  className="w-full h-16 bg-accent text-white rounded-2xl font-black uppercase tracking-widest transition-all shadow-xl shadow-accent/20 hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-3"
               >
                  Mark as Delivered <CheckCircle size={24} />
               </button>
            )}
         </div>
      </main>
    </div>
  );
};

export default ActiveOrders;
