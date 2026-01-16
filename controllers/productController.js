// server/controllers/productController.js
const Product = require('../models/Product');

exports.getAllProducts = async (req, res) => {
  try {
    // Query params (फ्रंटएंड से आ रहे हैं)
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const search = req.query.search?.trim();
    const sort = req.query.sort; // 'price' (low→high) या '-price' (high→low)

    // Query build करो
    const query = {};

    // सर्च: नाम पर केस-इंसेंसिटिव
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    // सॉर्टिंग ऑब्जेक्ट
    const sortObj = {};
    if (sort === 'price') {
      sortObj.price = 1; // Low to High
    } else if (sort === '-price') {
      sortObj.price = -1; // High to Low
    } else {
      sortObj.createdAt = -1; // Default: newest first
    }

    // Pagination
    const skip = (page - 1) * limit;

    // Query execute (lean() से तेज़)
    const products = await Product.find(query)
      .sort(sortObj)
      .skip(skip)
      .limit(limit)
      .lean();

    // कुल गिनती (पेजिनेशन के लिए)
    const total = await Product.countDocuments(query);

    res.status(200).json({
      success: true,
      products,
      total,
      page,
      pages: Math.ceil(total / limit),
      currentPageItems: products.length,
      message: products.length ? undefined : 'No products found for this filter'
    });
  } catch (err) {
    console.error('Get all products error:', err.message);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching products',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).lean();

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.status(200).json({
      success: true,
      product
    });
  } catch (err) {
    console.error('Get product by ID error:', err.message);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching product details'
    });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const { name, description, price, category, image, stock } = req.body;

    // बेसिक सर्वर-साइड वैलिडेशन
    if (!name?.trim() || !price || isNaN(price) || !category?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Name, price and category are required and must be valid'
      });
    }

    const product = new Product({
      name: name.trim(),
      description: description?.trim() || '',
      price: Number(price),
      category: category.trim(),
      image: image || '',
      stock: Number(stock) || 0
    });

    await product.save();

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product
    });
  } catch (err) {
    console.error('Create product error:', err.message);

    // Mongoose duplicate key (unique field error)
    if (err.code === 11000) {
      return res.status(400).json({
        success: false,
        message: `Duplicate value: ${Object.keys(err.keyValue).join(', ')} already exists`
      });
    }

    // Validation error
    if (err.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: Object.values(err.errors).map(e => e.message).join(', ')
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error while creating product'
    });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: req.body }, // सिर्फ भेजे गए फील्ड्स अपडेट हों
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      product
    });
  } catch (err) {
    console.error('Update product error:', err.message);
    res.status(500).json({
      success: false,
      message: 'Server error while updating product'
    });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    await Product.deleteOne({ _id: req.params.id });

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (err) {
    console.error('Delete product error:', err.message);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting product'
    });
  }
};

// // server/controllers/productController.js
// const Product = require('../models/Product');

// exports.getAllProducts = async (req, res) => {
//   try {
//     const products = await Product.find().sort({ createdAt: -1 });
//     res.json(products);
//   } catch (err) {
//     res.status(500).json({ message: 'Server error' });
//   }
// };

// exports.getProductById = async (req, res) => {
//   try {
//     const product = await Product.findById(req.params.id);
//     if (!product) {
//       return res.status(404).json({ message: 'Product not found' });
//     }
//     res.json(product);
//   } catch (err) {
//     res.status(500).json({ message: 'Server error' });
//   }
// };

// exports.createProduct = async (req, res) => {
//   try {
//     const { name, description, price, category, image, stock } = req.body;

//     const product = new Product({
//       name,
//       description,
//       price,
//       category,
//       image,
//       stock
//     });

//     await product.save();
//     res.status(201).json(product);
//   } catch (err) {
//     res.status(500).json({ message: 'Server error' });
//   }
// };

// exports.updateProduct = async (req, res) => {
//   try {
//     const product = await Product.findByIdAndUpdate(
//       req.params.id,
//       req.body,
//       { new: true, runValidators: true }
//     );

//     if (!product) {
//       return res.status(404).json({ message: 'Product not found' });
//     }

//     res.json(product);
//   } catch (err) {
//     res.status(500).json({ message: 'Server error' });
//   }
// };

// exports.deleteProduct = async (req, res) => {
//   try {
//     const product = await Product.findById(req.params.id);
//     if (!product) {
//       return res.status(404).json({ message: 'Product not found' });
//     }

//     await product.deleteOne();
//     res.json({ message: 'Product removed' });
//   } catch (err) {
//     res.status(500).json({ message: 'Server error' });
//   }
// };