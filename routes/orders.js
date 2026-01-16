// server/routes/orders.js
const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { protect } = require('../middlewares/auth');

router.post('/', protect, orderController.createOrder);
router.get('/myorders', protect, orderController.getMyOrders);
router.get('/:id', protect, orderController.getOrderById);

// ✅ CANCEL ROUTE - यह missing था!
router.post('/:id/cancel', protect, orderController.cancelOrder);

module.exports = router;


