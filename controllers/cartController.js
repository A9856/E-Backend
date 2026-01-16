// server/controllers/cartController.js
const User = require('../models/User');

exports.addToCart = async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const userId = req.user._id;

  try {
    let user = await User.findById(userId);

    // चेक करें प्रोडक्ट पहले से कार्ट में है या नहीं
    const itemIndex = user.cart.findIndex(item => item.product.toString() === productId);

    if (itemIndex > -1) {
      // पहले से है → क्वांटिटी बढ़ाओ
      user.cart[itemIndex].quantity += quantity;
    } else {
      // नया ऐड करो
      user.cart.push({ product: productId, quantity });
    }

    await user.save();

    // Populate करो ताकि product डेटा (name, price, image) आए
    user = await User.findById(userId).populate('cart.product');

    res.status(200).json({ cart: user.cart });
  } catch (err) {
    console.error('Add to cart error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getCart = async (req, res) => {
  try {
    // डायरेक्ट populate के साथ लाओ
    const user = await User.findById(req.user._id).populate('cart.product');
    res.status(200).json({ cart: user.cart });
  } catch (err) {
    console.error('Get cart error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.removeFromCart = async (req, res) => {
  const productId = req.params.productId;
  const userId = req.user._id;

  try {
    const user = await User.findById(userId);
    user.cart = user.cart.filter(item => item.product.toString() !== productId);

    await user.save();

    // Populate करो
    const updatedUser = await User.findById(userId).populate('cart.product');

    res.status(200).json({ cart: updatedUser.cart });
  } catch (err) {
    console.error('Remove from cart error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateCartItemQuantity = async (req, res) => {
  const { productId } = req.params;
  const { quantity } = req.body;
  const userId = req.user._id;

  try {
    const user = await User.findById(userId);
    const item = user.cart.find(item => item.product.toString() === productId);

    if (!item) {
      return res.status(404).json({ message: 'Item not in cart' });
    }

    if (quantity <= 0) {
      user.cart = user.cart.filter(i => i.product.toString() !== productId);
    } else {
      item.quantity = quantity;
    }

    await user.save();

    // Populate करो
    const updatedUser = await User.findById(userId).populate('cart.product');

    res.status(200).json({ cart: updatedUser.cart });
  } catch (err) {
    console.error('Update quantity error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};
