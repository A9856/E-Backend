// server/routes/cart.js
const express = require('express');
const router = express.Router();
const {
  addToCart,
  getCart,
  removeFromCart,
  updateCartItemQuantity
} = require('../controllers/cartController');
const { protect } = require('../middlewares/auth');

// All routes protected
router.use(protect);

router.post('/', addToCart);
router.get('/', getCart);
router.delete('/:productId', removeFromCart);
router.put('/:productId', updateCartItemQuantity);

module.exports = router;