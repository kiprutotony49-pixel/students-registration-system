const express = require('express');
const router = express.Router();
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const coursesController = require('../controllers/coursesController');

router.get('/', authenticate, coursesController.getAllCourses);
router.get('/:id', authenticate, coursesController.getCourseById);

// Admin only
router.post('/', authenticate, authorizeAdmin, coursesController.createCourse);
router.put('/:id', authenticate, authorizeAdmin, coursesController.updateCourse);
router.delete('/:id', authenticate, authorizeAdmin, coursesController.deleteCourse);

module.exports = router;
