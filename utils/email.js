// server/utils/email.js
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendOrderConfirmation = async (order) => {
  try {
    // ऑर्डर को populate करो ताकि user और product डेटा आए
    await order.populate([
      { path: 'user', select: 'name email' },
      { path: 'items.product', select: 'name price image' }
    ]);

    // प्रोडक्ट्स की लिस्ट HTML में बनाओ
    const itemList = order.items
      .map(item => `
        <tr>
          <td style="padding: 10px; border-bottom: 1px solid #eee;">
            <strong>${item.product?.name || 'Unknown Product'}</strong>
          </td>
          <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">
            ${item.quantity}
          </td>
          <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">
            ₹${item.price.toLocaleString('en-IN')}
          </td>
          <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">
            ₹${(item.quantity * item.price).toLocaleString('en-IN')}
          </td>
        </tr>
      `)
      .join('');

    // प्रोफेशनल HTML ईमेल टेम्प्लेट
    const mailOptions = {
      from: `"GrokMart" <${process.env.EMAIL_USER}>`,
      to: order.user.email,
      subject: `Order Confirmation - GrokMart #${order._id}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Order Confirmation - GrokMart</title>
          <style>
            body { font-family: Arial, Helvetica, sans-serif; margin: 0; padding: 0; background: #f4f4f4; color: #333; }
            .container { max-width: 600px; margin: 0 auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
            .header { background: linear-gradient(90deg, #2563eb, #3b82f6); color: white; padding: 40px 20px; text-align: center; }
            .header h1 { margin: 0; font-size: 32px; }
            .content { padding: 30px 25px; line-height: 1.6; }
            .table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            .table th, .table td { padding: 12px 15px; border-bottom: 1px solid #eee; }
            .table th { background: #f8fafc; text-align: left; font-weight: 600; }
            .total { font-size: 22px; font-weight: bold; text-align: right; padding: 20px 0; border-top: 2px solid #2563eb; }
            .footer { background: #f8fafc; padding: 20px; text-align: center; font-size: 13px; color: #666; }
            .btn { display: inline-block; background: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; margin: 20px 0; }
            .highlight { color: #2563eb; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="container">
            <!-- Header -->
            <div class="header">
              <h1>Order Confirmed!</h1>
              <p>Thank you for shopping with GrokMart</p>
            </div>

            <!-- Content -->
            <div class="content">
              <p>Dear <strong>${order.user.name}</strong>,</p>
              <p>We’re thrilled to confirm your order! It’s being processed right now.</p>

              <h3>Order Details</h3>
              <table class="table">
                <tr><th>Order ID</th><td>#${order._id}</td></tr>
                <tr><th>Order Date</th><td>${new Date(order.createdAt).toLocaleString('en-IN')}</td></tr>
                <tr><th>Email</th><td>${order.user.email}</td></tr>
                <tr><th>Shipping Address</th><td>${order.address}</td></tr>
              </table>

              <h3>Your Items</h3>
              <table class="table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Qty</th>
                    <th>Unit Price</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>${itemList}</tbody>
              </table>

              <div class="total">
                Grand Total: ₹${order.totalAmount.toLocaleString('en-IN')}
              </div>

              <p><strong>Expected Delivery:</strong> ${new Date(order.deliveryDate || Date.now() + 7*24*60*60*1000).toLocaleDateString('en-IN')} (Standard Shipping)</p>

              <p style="text-align:center;">
                <a href="https://yourwebsite.com/track/${order._id}" class="btn">Track Your Order</a>
              </p>
            </div>

            <!-- Footer -->
            <div class="footer">
              <p>Thank you for choosing GrokMart!</p>
              <p>Questions? Reply to this email or contact support@grokmart.com</p>
              <p>© 2026 GrokMart. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Order confirmation email sent to ${order.user.email}`);
  } catch (error) {
    console.error('❌ Email sending failed:', error.message);
  }
};

module.exports = { sendOrderConfirmation };


// const nodemailer = require('nodemailer');

// const transporter = nodemailer.createTransport({
//   service: 'gmail',
//   auth: {
//     user: process.env.EMAIL_USER,
//     pass: process.env.EMAIL_PASS,
//   },
// });

// const sendOrderConfirmation = async (order) => {
//   try {
//     await order.populate([
//       { path: 'user', select: 'name email' },
//       { path: 'items.product', select: 'name price' }
//     ]);

//     const itemList = order.items
//       .map(item => `
//         <tr>
//           <td>${item.product.name}</td>
//           <td>${item.quantity}</td>
//           <td>₹${item.price.toLocaleString('en-IN')}</td>
//           <td>₹${(item.quantity * item.price).toLocaleString('en-IN')}</td>
//         </tr>
//       `)
//       .join('');

//     const mailOptions = {
//       from: `"GrokMart" <${process.env.EMAIL_USER}>`,
//       to: order.user.email,
//       subject: `Order Confirmation - Order #${order._id}`,
//       html: `
//         <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
//           <h2>Thank You, ${order.user.name}!</h2>
//           <p>Your order has been successfully placed.</p>
          
//           <h3>Order Summary</h3>
//           <table border="1" cellpadding="8" cellspacing="0" style="width:100%; border-collapse: collapse;">
//             <thead>
//               <tr style="background:#f0f0f0;">
//                 <th>Product</th>
//                 <th>Qty</th>
//                 <th>Unit Price</th>
//                 <th>Total</th>
//               </tr>
//             </thead>
//             <tbody>${itemList}</tbody>
//           </table>
          
//           <p><strong>Total Amount:</strong> ₹${order.totalAmount.toLocaleString('en-IN')}</p>
//           <p><strong>Order Date:</strong> ${new Date(order.createdAt).toLocaleString('en-IN')}</p>
//           <p><strong>Expected Delivery:</strong> ${new Date(order.deliveryDate).toLocaleDateString('en-IN')} (7 days from order)</p>
          
//           <hr>
//           <p style="color:#666; font-size:14px;">
//             Thank you for shopping with GrokMart!<br>
//             For any queries, reply to this email.
//           </p>
//         </div>
//       `
//     };

//     await transporter.sendMail(mailOptions);
//     console.log(`Order confirmation email sent to ${order.user.email}`);
//   } catch (error) {
//     console.error('Email sending failed:', error);
//   }
// };

// module.exports = { sendOrderConfirmation };