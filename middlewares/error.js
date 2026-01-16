// server/middlewares/error.js

const errorHandler = (err, req, res, next) => {
  // डिफॉल्ट स्टेटस कोड और मैसेज सेट करें
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message || 'Internal Server Error';

  // Mongoose cast error (invalid ID)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Resource not found (Invalid ID)';
  }

  // Mongoose duplicate key error (जैसे ईमेल पहले से मौजूद)
  if (err.code === 11000) {
    statusCode = 400;
    message = `Duplicate field value entered: ${Object.keys(err.keyValue).join(', ')}`;
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map(val => val.message)
      .join(', ');
  }

  // JWT related errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
  }

  // डेवलपमेंट मोड में ज्यादा डिटेल्स दिखाएं
  const response = {
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  };

  // लॉगिंग (प्रोडक्शन में आप Winston या अन्य लॉगर यूज कर सकते हैं)
  console.error(`[${new Date().toISOString()}] ERROR: ${message}`);
  if (err.stack) {
    console.error(err.stack);
  }

  res.status(statusCode).json(response);
};

module.exports = errorHandler;