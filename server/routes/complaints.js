const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { createComplaint, getComplaints, getComplaint, updateStatus, markAsFalse, deleteComplaint } = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validation');

const createComplaintValidation = [
  body('title').trim().isLength({ min: 5, max: 200 }).withMessage('Title must be between 5 and 200 characters'),
  body('description').trim().isLength({ min: 20, max: 2000 }).withMessage('Description must be between 20 and 2000 characters'),
  body('category')
    .isIn(['infrastructure', 'academic', 'hostel', 'canteen', 'safety', 'administration', 'faculty', 'other'])
    .withMessage('Invalid category'),
  body('severity').optional().isIn(['low', 'medium', 'high']).withMessage('Invalid severity'),
];

router.use(protect);

router.post('/', createComplaintValidation, handleValidationErrors, createComplaint);
router.get('/', getComplaints);
router.get('/:id', getComplaint);

router.put('/:id/status', authorize('admin'), updateStatus);
router.put('/:id/mark-false', authorize('admin'), markAsFalse);

// ✅ Requested: Admin can delete a student's complaint
router.delete('/:id', authorize('admin'), deleteComplaint);

module.exports = router;



