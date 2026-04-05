import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { connectSocket, disconnectSocket } from './services/socket';

// Customer Pages
import Home from './pages/customer/Home';
import Shop from './pages/customer/Shop';
import Cart from './pages/customer/Cart';
import Checkout from './pages/customer/Checkout';
import OrderTracking from './pages/customer/OrderTracking';
import OrderHistory from './pages/customer/OrderHistory';
import Profile from './pages/customer/Profile';

// Rider Pages
import RiderDashboard from './pages/rider/Dashboard';
import ActiveOrders from './pages/rider/ActiveOrders';
import Earnings from './pages/rider/Earnings';
import RiderProfile from './pages/rider/RiderProfile';

// Common
import Login from './pages/Login';
import Register from './pages/Register';

const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="h-screen w-screen flex items-center justify-center bg-charcoal">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
  </div>;
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/" />;
  return children;
};

const App = () => {
  const { user } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (user) {
      connectSocket();
    } else {
      disconnectSocket();
    }
  }, [user]);

  return (
    <div className="min-h-screen bg-charcoal text-white selection:bg-primary/30">
      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Customer App */}
        <Route path="/" element={
          <ProtectedRoute role="customer">
            <Home />
          </ProtectedRoute>
        } />
        <Route path="/shop" element={
          <ProtectedRoute role="customer">
            <Shop />
          </ProtectedRoute>
        } />
        <Route path="/cart" element={
          <ProtectedRoute role="customer">
            <Cart />
          </ProtectedRoute>
        } />
        <Route path="/checkout" element={
          <ProtectedRoute role="customer">
            <Checkout />
          </ProtectedRoute>
        } />
        <Route path="/order/:id" element={
          <ProtectedRoute role="customer">
            <OrderTracking />
          </ProtectedRoute>
        } />
        <Route path="/orders" element={
          <ProtectedRoute role="customer">
            <OrderHistory />
          </ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute role="customer">
            <Profile />
          </ProtectedRoute>
        } />

        {/* Rider App */}
        <Route path="/rider/dashboard" element={
          <ProtectedRoute role="rider">
            <RiderDashboard />
          </ProtectedRoute>
        } />
        <Route path="/rider/active" element={
          <ProtectedRoute role="rider">
            <ActiveOrders />
          </ProtectedRoute>
        } />
        <Route path="/rider/earnings" element={
          <ProtectedRoute role="rider">
            <Earnings />
          </ProtectedRoute>
        } />
        <Route path="/rider/profile" element={
          <ProtectedRoute role="rider">
            <RiderProfile />
          </ProtectedRoute>
        } />

        {/* Generic redirects based on role */}
        <Route path="*" element={
          user?.role === 'rider' ? <Navigate to="/rider/dashboard" /> : <Navigate to="/" />
        } />
      </Routes>
    </div>
  );
};

export default App;
