const router = require('express').Router();
const { validateOffer } = require('../controllers/offersController');
const { requireAuth } = require('../middleware/auth');

router.post('/validate', requireAuth, validateOffer);

module.exports = router;
