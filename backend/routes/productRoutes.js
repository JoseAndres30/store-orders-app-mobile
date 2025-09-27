const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct
} = require('../controllers/productController');

router.route('/')
  .get(getProducts)
  .post(protect, authorize('admin', 'employee'), createProduct);

router.route('/:id')
  .get(getProduct)
  .put(protect, authorize('admin', 'employee'), updateProduct)
  .delete(protect, authorize('admin', 'employee'), deleteProduct);

module.exports = router;