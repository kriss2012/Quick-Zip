const prisma = require('../models/prisma');
const { emitOrderStatusChanged, emitRiderAssigned } = require('../services/socketService');
const { haversineDistance, WAREHOUSE } = require('../middleware/checkDeliveryRadius');

async function getAvailableOrders(req, res) {
  const orders = await prisma.order.findMany({
    where: { status: 'confirmed', riderId: null },
    include: { address: true, items: { include: { product: { select: { name: true } } } } },
    orderBy: { createdAt: 'asc' },
  });
  res.json(orders);
}

async function acceptOrder(req, res) {
  const riderId = req.user.id;
  const { id: orderId } = req.params;

  const order = await prisma.order.findFirst({ where: { id: orderId, status: 'confirmed', riderId: null } });
  if (!order) return res.status(400).json({ error: 'Order no longer available' });

  const updated = await prisma.order.update({
    where: { id: orderId },
    data: { riderId, status: 'packing' },
  });
  await prisma.rider.update({ where: { id: riderId }, data: { currentOrderId: orderId } });

  const rider = await prisma.user.findUnique({ where: { id: riderId }, select: { name: true, phone: true } });
  const riderProfile = await prisma.rider.findUnique({ where: { id: riderId } });

  emitRiderAssigned(orderId, { riderId, name: rider.name, phone: rider.phone, vehicle: riderProfile.vehicleType });
  emitOrderStatusChanged(orderId, 'packing');

  res.json(updated);
}

async function markPickedUp(req, res) {
  const riderId = req.user.id;
  const { id: orderId } = req.params;

  const order = await prisma.order.findFirst({ where: { id: orderId, riderId, status: 'packing' } });
  if (!order) return res.status(400).json({ error: 'Invalid order or status' });

  const updated = await prisma.order.update({ where: { id: orderId }, data: { status: 'picked_up' } });
  emitOrderStatusChanged(orderId, 'picked_up');
  res.json(updated);
}

async function markOnTheWay(req, res) {
  const riderId = req.user.id;
  const { id: orderId } = req.params;

  const order = await prisma.order.findFirst({ where: { id: orderId, riderId, status: 'picked_up' } });
  if (!order) return res.status(400).json({ error: 'Invalid order or status' });

  const updated = await prisma.order.update({ where: { id: orderId }, data: { status: 'on_the_way' } });
  emitOrderStatusChanged(orderId, 'on_the_way');
  res.json(updated);
}

async function markDelivered(req, res) {
  const riderId = req.user.id;
  const { id: orderId } = req.params;

  const order = await prisma.order.findFirst({ where: { id: orderId, riderId, status: 'on_the_way' } });
  if (!order) return res.status(400).json({ error: 'Invalid order or status' });

  const address = await prisma.address.findUnique({ where: { id: order.addressId } });
  const dist = address
    ? haversineDistance(WAREHOUSE.lat, WAREHOUSE.lng, parseFloat(address.lat), parseFloat(address.lng))
    : 3;

  const base = 30, distBonus = Math.floor(dist) * 8;
  const h = new Date().getHours();
  const peakBonus = ((h >= 12 && h <= 14) || (h >= 18 && h <= 21)) ? 20 : 0;
  const earning = base + distBonus + peakBonus;

  await prisma.$transaction([
    prisma.order.update({ where: { id: orderId }, data: { status: 'delivered', deliveredAt: new Date() } }),
    prisma.earning.create({ data: { riderId, orderId, amount: earning } }),
    prisma.rider.update({
      where: { id: riderId },
      data: {
        totalDeliveries: { increment: 1 },
        totalEarnings: { increment: earning },
        currentOrderId: null,
      },
    }),
  ]);

  emitOrderStatusChanged(orderId, 'delivered');
  res.json({ message: 'Order delivered', earning });
}

async function updateStatus(req, res) {
  const { isOnline } = req.body;
  await prisma.rider.update({ where: { id: req.user.id }, data: { isOnline } });
  res.json({ isOnline });
}

async function updateLocation(req, res) {
  const { lat, lng } = req.body;
  await prisma.rider.update({ where: { id: req.user.id }, data: { currentLat: lat, currentLng: lng } });
  res.json({ updated: true });
}

async function getEarnings(req, res) {
  const { from, to } = req.query;
  const where = { riderId: req.user.id };
  if (from) where.date = { ...(where.date || {}), gte: new Date(from) };
  if (to) where.date = { ...(where.date || {}), lte: new Date(to) };

  const earnings = await prisma.earning.findMany({
    where,
    include: { order: { select: { orderNumber: true, createdAt: true } } },
    orderBy: { date: 'desc' },
  });
  const total = earnings.reduce((sum, e) => sum + parseFloat(e.amount), 0);
  res.json({ earnings, total });
}

async function getStats(req, res) {
  const rider = await prisma.rider.findUnique({ where: { id: req.user.id } });
  const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
  const todayEarnings = await prisma.earning.aggregate({
    where: { riderId: req.user.id, date: { gte: todayStart } },
    _sum: { amount: true },
  });
  res.json({
    totalDeliveries: rider.totalDeliveries,
    totalEarnings: parseFloat(rider.totalEarnings),
    todayEarnings: parseFloat(todayEarnings._sum.amount || 0),
    rating: parseFloat(rider.rating),
    isOnline: rider.isOnline,
  });
}

module.exports = { getAvailableOrders, acceptOrder, markPickedUp, markOnTheWay, markDelivered, updateStatus, updateLocation, getEarnings, getStats };
