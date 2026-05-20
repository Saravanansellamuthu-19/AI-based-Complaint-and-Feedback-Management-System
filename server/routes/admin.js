const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { respondToComplaint, resolveComplaint, getDashboard } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validation');

router.use(protect);
router.use(authorize('admin'));

const respondValidation = [
  body('response').trim().isLength({ min: 10, max: 1000 }).withMessage('Response must be between 10 and 1000 characters'),
  body('actionTaken').optional().trim().isLength({ max: 500 }).withMessage('Action taken cannot exceed 500 characters'),
];

router.post('/complaints/:id/respond', respondValidation, handleValidationErrors, respondToComplaint);
router.put('/complaints/:id/resolve', resolveComplaint);
router.get('/dashboard', getDashboard);

module.exports = router;



