const prisma = require('../models/prisma');
const { emitOrderStatusChanged } = require('../services/socketService');

async function getAllOrders(req, res) {
  const { status, page = 1, limit = 20 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const where = status ? { status } : {};
  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      skip,
      take: parseInt(limit),
      include: { customer: { select: { name: true, phone: true } }, address: true, items: { include: { product: { select: { name: true } } } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.order.count({ where }),
  ]);
  res.json({ orders, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
}

async function updateOrderStatus(req, res) {
  const { status } = req.body;
  const order = await prisma.order.update({ where: { id: req.params.id }, data: { status } });
  emitOrderStatusChanged(order.id, status);
  res.json(order);
}

async function getAdminProducts(req, res) {
  const products = await prisma.product.findMany({ orderBy: { sortOrder: 'asc' } });
  res.json(products);
}

async function getAllRiders(req, res) {
  const riders = await prisma.rider.findMany({
    include: { user: { select: { name: true, phone: true, email: true } } },
  });
  res.json(riders);
}

async function getAnalytics(req, res) {
  const [totalOrders, totalRevenue, totalRiders, pendingOrders] = await Promise.all([
    prisma.order.count(),
    prisma.order.aggregate({ _sum: { total: true }, where: { paymentStatus: 'paid' } }),
    prisma.rider.count(),
    prisma.order.count({ where: { status: { in: ['pending', 'confirmed', 'packing', 'picked_up', 'on_the_way'] } } }),
  ]);

  const recentOrders = await prisma.order.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' },
    include: { customer: { select: { name: true } } },
  });

  res.json({
    totalOrders,
    totalRevenue: parseFloat(totalRevenue._sum.total || 0),
    totalRiders,
    pendingOrders,
    recentOrders,
  });
}

async function createOffer(req, res) {
  const offer = await prisma.offer.create({ data: { ...req.body, code: req.body.code.toUpperCase() } });
  res.status(201).json(offer);
}

module.exports = { getAllOrders, updateOrderStatus, getAdminProducts, getAllRiders, getAnalytics, createOffer };
