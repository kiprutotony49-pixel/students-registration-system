const express = require('express');
const router = express.Router();
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const gradesController = require('../controllers/gradesController');

router.get('/me', authenticate, gradesController.getMyGrades);

// Admin only
router.post('/', authenticate, authorizeAdmin, gradesController.createGrade);
router.get('/', authenticate, authorizeAdmin, gradesController.getAllGrades);
router.get('/:id', authenticate, authorizeAdmin, gradesController.getGradeById);
router.put('/:id', authenticate, authorizeAdmin, gradesController.updateGrade);
router.delete('/:id', authenticate, authorizeAdmin, gradesController.deleteGrade);

module.exports = router;
