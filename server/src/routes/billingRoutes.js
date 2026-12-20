const express = require('express');
const { requireAuth } = require('../middleware/auth');
const {
  getBillingStatus,
  createCheckoutSession,
  completeDemoPayment,
} = require('../controllers/billingController');

const router = express.Router();

router.use(requireAuth);
router.get('/status', getBillingStatus);
router.post('/checkout', createCheckoutSession);
router.post('/demo-complete', completeDemoPayment);

module.exports = router;
