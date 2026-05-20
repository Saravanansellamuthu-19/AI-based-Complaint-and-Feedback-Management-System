const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { createFeedback, getFeedback } = require('../controllers/feedbackController');
const { protect } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validation');

const createFeedbackValidation = [
  body('title').trim().isLength({ min: 5, max: 200 }).withMessage('Title must be between 5 and 200 characters'),
  body('content').trim().isLength({ min: 10, max: 1000 }).withMessage('Content must be between 10 and 1000 characters'),
  body('type').optional().isIn(['general', 'complaint_followup', 'suggestion']).withMessage('Invalid feedback type'),
  body('rating').optional().isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
];

router.use(protect);
router.post('/', createFeedbackValidation, handleValidationErrors, createFeedback);
router.get('/', getFeedback);

module.exports = router;



