let io;

function initSocket(socketIo) {
  io = socketIo;

  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // Customer joins their order room
    socket.on('join_order', ({ orderId }) => {
      socket.join(`order:${orderId}`);
      console.log(`📦 Socket ${socket.id} joined order:${orderId}`);
    });

    // Rider joins their personal room
    socket.on('rider:join', ({ riderId }) => {
      socket.join(`rider:${riderId}`);
      console.log(`🛵 Rider ${riderId} joined room`);
    });

    // Rider broadcasts location update
    socket.on('rider:location', ({ orderId, lat, lng }) => {
      if (orderId) {
        io.to(`order:${orderId}`).emit('order:location_update', { lat, lng, timestamp: new Date() });
      }
    });

    // Rider toggles online status
    socket.on('rider:status', ({ riderId, isOnline }) => {
      io.to(`rider:${riderId}`).emit('rider:status_changed', { isOnline });
    });

    socket.on('disconnect', () => {
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });
}

function getIo() {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
}

// Emit helpers
function emitOrderStatusChanged(orderId, status) {
  getIo().to(`order:${orderId}`).emit('order:status_changed', { status, timestamp: new Date() });
}

function emitRiderAssigned(orderId, riderInfo) {
  getIo().to(`order:${orderId}`).emit('order:rider_assigned', riderInfo);
}

function emitNewOrderToRider(riderId, orderPayload) {
  getIo().to(`rider:${riderId}`).emit('rider:new_order', orderPayload);
}

module.exports = { initSocket, getIo, emitOrderStatusChanged, emitRiderAssigned, emitNewOrderToRider };
