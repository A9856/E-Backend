require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const path = require('path');
// Routes imports
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const cartRoutes = require('./routes/cart');
const wishlistRoutes = require('./routes/wishlist');

// एक्स्ट्रा routes जो ज्यादातर प्रोजेक्ट में जरूरी होते हैं
// const categoryRoutes = require('./routes/categories');      // कैटेगरी मैनेजमेंट
// const reviewRoutes = require('./routes/reviews');           // प्रोडक्ट रिव्यूज
// const paymentRoutes = require('./routes/payments');         // पेमेंट गेटवे (Stripe/Razorpay)

const app = express();

// Middleware
app.use(cors({
  origin: ['http://localhost:5173'], // अपना frontend URL डालें
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files (अगर प्रोडक्ट इमेज अपलोड कर रहे हो)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes - मुख्य रूट्स
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);

// एक्स्ट्रा उपयोगी रूट्स
// app.use('/api/categories', categoryRoutes);
// app.use('/api/reviews', reviewRoutes);
// app.use('/api/payments', paymentRoutes);

// Health Check Route (सर्वर चेक करने के लिए)
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'Server is running',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// 404 Not Found
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found` });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Server Error:', err.stack);
  res.status(500).json({
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});
app.use(require('./middlewares/error'));

// Database Connection
connectDB();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

// require('dotenv').config();
// const express = require('express');
// const cors = require('cors');
// const connectDB = require('./config/db');

// const authRoutes = require('./routes/auth');
// const productRoutes = require('./routes/products');
// const orderRoutes = require('./routes/orders');
// const cartRoutes = require('./routes/cart');
// const wishlistRoutes = require('./routes/wishlist');

// const app = express();

// // Middleware
// app.use(cors());
// app.use(express.json());

// // Routes
// app.use('/api/auth', authRoutes);
// app.use('/api/products', productRoutes);
// app.use('/api/orders', orderRoutes);
// app.use('/api/cart', cartRoutes);
// app.use('/api/wishlist', wishlistRoutes);

// // Database Connection
// connectDB();

// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
// });