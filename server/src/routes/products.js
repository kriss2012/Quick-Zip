const router = require('express').Router();
const { getProducts, getProductById, getCategories, getFeaturedProducts } = require('../controllers/productController');

router.get('/', getProducts);
router.get('/categories', getCategories);
router.get('/featured', getFeaturedProducts);
router.get('/:id', getProductById);

module.exports = router;
