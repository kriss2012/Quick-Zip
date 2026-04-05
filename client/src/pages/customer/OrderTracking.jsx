import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import Navbar from '../../components/Navbar';
import BottomNav from '../../components/BottomNav';
import api from '../../services/api';
import socket from '../../services/socket';
import { Package, Bike, CheckCircle, Clock, MapPin, Phone, MessageSquare, ChevronRight } from 'lucide-react';

// Custom icons
const riderIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/3144/3144467.png',
  iconSize: [40, 40],
  iconAnchor: [20, 40],
});

const warehouseIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/2897/2897785.png',
  iconSize: [40, 40],
  iconAnchor: [20, 40],
});

const RecenterMap = ({ lat, lng }) => {
  const map = useMap();
  useEffect(() => {
    if (lat && lng) map.setView([lat, lng], 15);
  }, [lat, lng, map]);
  return null;
};

const OrderTracking = () => {
  const { id: orderId } = useParams();
  const [status, setStatus] = useState(null);
  const [riderLocation, setRiderLocation] = useState(null);
  const [riderInfo, setRiderInfo] = useState(null);

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', orderId],
    queryFn: async () => {
      const { data } = await api.get(`/orders/${orderId}`);
      setStatus(data.status);
      if (data.rider) setRiderInfo(data.rider);
      return data;
    },
  });

  useEffect(() => {
    if (orderId) {
      socket.emit('join_order', { orderId });
      
      socket.on('order:status_changed', ({ status: newStatus }) => {
        setStatus(newStatus);
        if (newStatus === 'delivered') setRiderLocation(null);
      });

      socket.on('order:location_update', ({ lat, lng }) => {
        setRiderLocation({ lat, lng });
      });

      socket.on('order:rider_assigned', (info) => {
        setRiderInfo(info);
      });

      return () => {
        socket.off('order:status_changed');
        socket.off('order:location_update');
        socket.off('order:rider_assigned');
      };
    }
  }, [orderId]);

  const statuses = [
    { id: 'confirmed', label: 'Confirmed', icon: <CheckCircle /> },
    { id: 'packing', label: 'Packing', icon: <Package /> },
    { id: 'picked_up', label: 'Picked Up', icon: <Bike /> },
    { id: 'on_the_way', label: 'On the Way', icon: <MapPin /> },
    { id: 'delivered', label: 'Delivered', icon: <CheckCircle /> },
  ];

  const currentStatusIndex = statuses.findIndex(s => s.id === status);

  if (isLoading) return <div className="h-screen w-screen flex items-center justify-center bg-charcoal"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;

  return (
    <div className="pb-24">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6 animate-slide-up">
        {/* Real-time Map */}
        <div className="lg:col-span-2 h-[400px] md:h-[500px] rounded-3xl overflow-hidden glass-card relative z-0 border-2 border-white/5">
          <MapContainer center={[18.5562, 73.9348]} zoom={13} style={{ h: '100%', w: '100%' }} className="h-full w-full">
            <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
            
            {/* Warehouse */}
            <Marker position={[18.5562, 73.9348]} icon={warehouseIcon}>
              <Popup>Quick-Zip Dark Store</Popup>
            </Marker>

            {/* Rider */}
            {riderLocation && (
              <Marker position={[riderLocation.lat, riderLocation.lng]} icon={riderIcon}>
                <Popup>Your Zip Rider is here!</Popup>
                <RecenterMap lat={riderLocation.lat} lng={riderLocation.lng} />
              </Marker>
            )}

            {/* Customer Address */}
            {order?.address && (
              <Marker position={[order.address.lat, order.address.lng]}>
                <Popup>Your Delivery Address</Popup>
              </Marker>
            )}
          </MapContainer>

          {/* Map Overlay Status */}
          <div className="absolute top-4 left-4 z-[1000] bg-charcoal/80 backdrop-blur-md p-4 rounded-2xl border border-primary/20 flex items-center gap-3 shadow-2xl">
            <div className="bg-primary p-2 rounded-lg text-charcoal">
              <Clock size={20} className="animate-pulse" />
            </div>
            <div>
              <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest leading-none">ETA</p>
              <p className="text-lg font-black text-white leading-none mt-1">12-15 Mins</p>
            </div>
          </div>
        </div>

        {/* Order Details & Timeline */}
        <div className="space-y-6">
          {/* Rider Card */}
          {riderInfo && status !== 'delivered' && (
            <div className="glass-card p-4 space-y-4 border-primary/30">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-2xl bg-white/5 overflow-hidden flex items-center justify-center text-primary text-xl font-black border border-white/10">
                  {riderInfo.name?.[0] || 'R'}
                </div>
                <div className="flex-grow">
                  <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Your Rider</p>
                  <h3 className="text-xl font-black text-white">{riderInfo.name}</h3>
                  <p className="text-xs text-primary font-bold">{riderInfo.vehicle || 'Bike'} • MH12 AB 1234</p>
                </div>
                <div className="flex gap-2">
                  <a href={`tel:${riderInfo.phone}`} className="p-3 bg-white/5 rounded-xl hover:bg-primary hover:text-charcoal transition-all">
                    <Phone size={20} />
                  </a>
                  <button className="p-3 bg-white/5 rounded-xl hover:bg-primary hover:text-charcoal transition-all">
                    <MessageSquare size={20} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Status Timeline */}
          <div className="glass-card p-6 space-y-6">
            <h3 className="text-xl font-black uppercase tracking-tighter">Track Order <span className="text-primary">#{order?.orderNumber}</span></h3>
            
            <div className="space-y-8">
              {statuses.map((s, i) => {
                const isCompleted = i <= currentStatusIndex;
                const isCurrent = i === currentStatusIndex;
                return (
                  <div key={s.id} className="flex gap-4 relative group">
                    {/* Line */}
                    {i !== statuses.length - 1 && (
                      <div className={`absolute left-4 top-8 w-0.5 h-8 ${isCompleted && i < currentStatusIndex ? 'bg-primary' : 'bg-white/10'}`} />
                    )}
                    
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center transition-all duration-500 shadow-[0_0_20px_rgba(255,214,0,0)] ${
                      isCompleted ? 'bg-primary text-charcoal shadow-primary/30' : 'bg-white/5 text-gray-600'
                    } ${isCurrent ? 'scale-125 ring-4 ring-primary/20' : ''}`}>
                      {React.cloneElement(s.icon, { size: 16 })}
                    </div>
                    
                    <div className="flex-grow">
                      <h4 className={`text-sm font-black uppercase tracking-wider ${isCompleted ? 'text-white' : 'text-gray-600'}`}>
                        {s.label}
                      </h4>
                      {isCurrent && <p className="text-[10px] text-primary font-bold uppercase tracking-widest mt-0.5">Live Update</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Items Summary */}
          <div className="glass-card p-6 space-y-4">
             <div className="flex items-center justify-between">
               <h3 className="text-sm font-black text-gray-500 uppercase tracking-widest">Order Summary</h3>
               <span className="text-xs text-white font-bold">₹{order?.total}</span>
             </div>
             <div className="space-y-2">
               {order?.items.map(item => (
                 <div key={item.id} className="flex justify-between text-xs text-gray-400 font-medium">
                   <span>{item.quantity} x {item.product.name}</span>
                   <span className="text-white">₹{item.price * item.quantity}</span>
                 </div>
               ))}
             </div>
          </div>
        </div>
      </main>

      <BottomNav />
    </div>
  );
};

export default OrderTracking;
