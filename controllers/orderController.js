// server/controllers/orderController.js
const Order = require('../models/Order');
const { sendOrderConfirmation } = require('../utils/email');

exports.createOrder = async (req, res) => {
  try {
    const { items, totalAmount, address } = req.body;
    const user = req.user;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order items are required and must be an array'
      });
    }

    if (!totalAmount || isNaN(totalAmount) || totalAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid total amount is required'
      });
    }

    if (!address || typeof address !== 'string' || address.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Valid delivery address is required'
      });
    }

    const order = new Order({
      user: user._id,
      items: items.map(item => ({
        product: item.product,
        quantity: Number(item.quantity) || 1,
        price: Number(item.price)
      })),
      totalAmount: Number(totalAmount),
      address: address.trim(),
      deliveryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      status: 'pending'
    });

    await order.save();

    await order.populate([
      { path: 'user', select: 'name email' },
      { path: 'items.product', select: 'name price image' }
    ]);

    sendOrderConfirmation(order).catch(err => {
      console.error('Order confirmation email failed:', err);
    });

    res.status(201).json({
      success: true,
      message: 'Order placed successfully. Confirmation email sent.',
      orderId: order._id,
      order
    });
  } catch (error) {
    console.error('Create order error:', error.message, error.stack);

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: Object.values(error.errors).map(e => e.message)
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to place order. Please try again later.'
    });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate('items.product', 'name price image')
      .lean();

    res.status(200).json({
      success: true,
      orders,
      count: orders.length
    });
  } catch (err) {
    console.error('Get my orders error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id
    })
      .populate('items.product', 'name price image')
      .lean();

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found or you are not authorized'
      });
    }

    res.status(200).json({
      success: true,
      order
    });
  } catch (err) {
    console.error('Get order by ID error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ✅ CANCEL ORDER FUNCTION
// ✅ सिर्फ ये 25 lines add करो
// controllers/orderController.js के अंत में ये function add करो:
exports.cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Order find करो
    const order = await Order.findById(id).populate('user', 'id');

    if (!order) {
      return res.status(404).json({ 
        message: '❌ ऑर्डर नहीं मिला!' 
      });
    }

    // 2. User authorization check
    if (order.user._id.toString() !== req.user.id) {
      return res.status(403).json({ 
        message: '❌ अपना ही ऑर्डर कैंसल कर सकते हैं!' 
      });
    }

    // 3. Status check - सिर्फ pending cancel हो सकता है
    if (order.status !== 'pending') {
      return res.status(400).json({ 
        message: '⚠️ केवल pending ऑर्डर ही कैंसल हो सकते हैं!' 
      });
    }

    // 4. Cancel करो
    order.status = 'cancelled';
    order.cancelledAt = new Date();
    await order.save();

    // 5. Success response
    res.status(200).json({ 
      success: true,
      message: '✅ ऑर्डर सफलतापूर्वक कैंसल हो गया!',
      order: {
        id: order._id,
        status: order.status
      }
    });

  } catch (error) {
    console.error('Cancel Order Error:', error);
    res.status(500).json({ 
      message: '❌ सर्वर एरर - कैंसल नहीं हो सका!' 
    });
  }
};


