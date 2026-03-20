const express = require('express');
const router = express.Router();
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const usersController = require('../controllers/usersController');

// Public
router.post('/register', usersController.register);
router.post('/login', usersController.login);

// Authenticated
router.get('/me', authenticate, usersController.getMe);

// Admin only
router.get('/', authenticate, authorizeAdmin, usersController.getAllUsers);
router.put('/:id', authenticate, authorizeAdmin, usersController.updateUser);
router.delete('/:id', authenticate, authorizeAdmin, usersController.deleteUser);

module.exports = router;
