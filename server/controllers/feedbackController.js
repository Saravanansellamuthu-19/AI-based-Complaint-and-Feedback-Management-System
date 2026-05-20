const Feedback = require('../models/Feedback');
const { validationResult } = require('express-validator');

exports.createFeedback = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });

    const { title, content, type, category, rating, complaintId, isAnonymous } = req.body;
    
    // Build feedback object with only defined fields
    const feedbackData = {
      userId: req.user.id,
      title,
      content,
      type: type || 'general',
      isAnonymous: !!isAnonymous,
    };
    
    // Only add optional fields if they have valid values
    if (category && category.trim() !== '') feedbackData.category = category;
    if (rating) feedbackData.rating = rating;
    if (complaintId) feedbackData.complaintId = complaintId;
    
    const feedback = new Feedback(feedbackData);

    await feedback.save();
    if (type === 'complaint_followup' && complaintId) {
      feedback.adminViewed = false;
      await feedback.save();
    }

    res.status(201).json({ success: true, message: 'Feedback submitted successfully', data: { feedback } });
  } catch (error) {
    console.error('Create feedback error:', error);
    res.status(500).json({ success: false, message: 'Server error creating feedback', error: error.message });
  }
};

exports.getFeedback = async (req, res) => {
  try {
    const { type, page = 1, limit = 10 } = req.query;
    const query = {};
    if (type) query.type = type;
    if (req.user.role === 'student') query.userId = req.user.id;

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const feedback = await Feedback.find(query)
      .populate('userId', req.user.role === 'admin' ? 'name email' : 'name')
      .populate('complaintId', 'title status')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit, 10));

    const processed = feedback.map((item) => {
      const obj = item.toObject();
      if (item.isAnonymous && req.user.role === 'student') obj.userId = null;
      return obj;
    });

    const total = await Feedback.countDocuments(query);
    res.json({
      success: true,
      data: { feedback: processed, pagination: { page: parseInt(page, 10), limit: parseInt(limit, 10), total, pages: Math.ceil(total / parseInt(limit, 10)) } },
    });
  } catch (error) {
    console.error('Get feedback error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching feedback', error: error.message });
  }
};



