const router = require('express').Router();
const { getAddresses, createAddress, updateAddress, deleteAddress, checkRange } = require('../controllers/addressController');
const { requireAuth } = require('../middleware/auth');

router.get('/check-range', checkRange);
router.get('/', requireAuth, getAddresses);
router.post('/', requireAuth, createAddress);
router.put('/:id', requireAuth, updateAddress);
router.delete('/:id', requireAuth, deleteAddress);

module.exports = router;
