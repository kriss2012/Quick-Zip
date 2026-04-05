const prisma = require('../models/prisma');

async function getProducts(req, res) {
  const { category, search, page = 1, limit = 20, featured } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const where = { isActive: true };

  if (category) where.category = category;
  if (featured === 'true') where.isFeatured = true;
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({ where, skip, take: parseInt(limit), orderBy: { sortOrder: 'asc' } }),
    prisma.product.count({ where }),
  ]);

  res.json({ products, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
}

async function getProductById(req, res) {
  const product = await prisma.product.findUnique({ where: { id: req.params.id } });
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
}

async function getCategories(req, res) {
  const categories = await prisma.product.groupBy({
    by: ['category'],
    where: { isActive: true },
    _count: { category: true },
  });
  res.json(categories.map(c => ({ name: c.category, count: c._count.category })));
}

async function getFeaturedProducts(req, res) {
  const products = await prisma.product.findMany({
    where: { isActive: true, isFeatured: true },
    orderBy: { sortOrder: 'asc' },
    take: 10,
  });
  res.json(products);
}

// Admin
async function createProduct(req, res) {
  const { name, description, category, price, mrp, unit, imageUrl, stock, isFeatured, sortOrder } = req.body;
  const product = await prisma.product.create({
    data: { name, description, category, price, mrp, unit, imageUrl, stock: parseInt(stock) || 0, isFeatured: !!isFeatured, sortOrder: parseInt(sortOrder) || 0 },
  });
  res.status(201).json(product);
}

async function updateProduct(req, res) {
  const product = await prisma.product.update({
    where: { id: req.params.id },
    data: req.body,
  });
  res.json(product);
}

module.exports = { getProducts, getProductById, getCategories, getFeaturedProducts, createProduct, updateProduct };
