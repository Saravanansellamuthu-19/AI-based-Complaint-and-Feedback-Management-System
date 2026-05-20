const { validationResult } = require('express-validator');

exports.handleValidationErrors = (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });
    }
    next();
  } catch (error) {
    console.error('Validation middleware error:', error);
    return res.status(500).json({ success: false, message: 'Validation error', error: error.message });
  }
};



