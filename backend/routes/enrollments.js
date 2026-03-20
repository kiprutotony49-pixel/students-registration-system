const express = require('express');
const router = express.Router();
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const enrollmentsController = require('../controllers/enrollmentsController');

router.post('/', authenticate, enrollmentsController.createEnrollment);
router.patch('/:id/status', authenticate, enrollmentsController.updateEnrollmentStatus);

router.get('/me', authenticate, enrollmentsController.getMyEnrollments);

router.get('/', authenticate, authorizeAdmin, enrollmentsController.getAllEnrollments);
router.get('/:id', authenticate, authorizeAdmin, enrollmentsController.getEnrollmentById);
router.delete('/:id', authenticate, authorizeAdmin, enrollmentsController.deleteEnrollment);

module.exports = router;
