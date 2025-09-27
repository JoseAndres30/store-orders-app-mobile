const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { register, login, createEmployee } = require('../controllers/authController');

router.post('/register', register);
router.post('/login', login);
router.post('/create-employee', protect, authorize('admin'), createEmployee);

module.exports = router;