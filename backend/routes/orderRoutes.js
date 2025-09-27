const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { 
  createOrder, 
  getOrders,
  updateOrderStatus 
} = require('../controllers/orderController');

router.route('/')
  .post(protect, createOrder)
  .get(protect, getOrders);

router.route('/:id/status')
  .patch(protect, authorize('admin', 'employee'), updateOrderStatus);

module.exports = router;