const express = require('express');
const router = express.Router();
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const studentsController = require('../controllers/studentsController');

// Student endpoints
router.post('/', authenticate, studentsController.createStudent);
router.get('/me', authenticate, studentsController.getMyProfile);
router.put('/me', authenticate, studentsController.updateMyProfile);

// Admin endpoints
router.get('/', authenticate, authorizeAdmin, studentsController.getAllStudents);
router.get('/:id', authenticate, authorizeAdmin, studentsController.getStudentById);
router.put('/:id', authenticate, authorizeAdmin, studentsController.updateStudentById);
router.patch('/:id/status', authenticate, authorizeAdmin, studentsController.updateStudentStatus);
router.delete('/:id', authenticate, authorizeAdmin, studentsController.deleteStudent);

module.exports = router;
