const Complaint = require('../models/Complaint');
const User = require('../models/User');
const { calculatePriority, extractTags } = require('../utils/priorityEngine');
const { adjustTrustScoreForResolution, applyTrustScoreDelta } = require('../utils/trustScoreCalculator');

// ========================================
// 🤖 AI PRIORITY DETECTION FEATURE
// ========================================
// Import AI-based sentiment analysis for automatic priority detection
const { analyzeComplaintPriority } = require('../ai/priorityAnalyzer');
// ========================================

exports.createComplaint = async (req, res) => {
  try {
    const { title, description, category, severity, isAnonymous, isVerified } = req.body;
    
    // Validate required fields
    if (!title || !description || !category) {
      return res.status(400).json({ 
        success: false, 
        message: 'Validation failed: Missing required fields',
        errors: [
          { path: 'title', msg: 'Title is required' },
          { path: 'description', msg: 'Description is required' },
          { path: 'category', msg: 'Category is required' }
        ]
      });
    }

    // Validate field lengths
    if (title.trim().length < 5) {
      return res.status(400).json({ 
        success: false, 
        message: 'Validation failed: Title too short',
        errors: [{ path: 'title', msg: 'Title must be at least 5 characters' }]
      });
    }

    if (description.trim().length < 20) {
      return res.status(400).json({ 
        success: false, 
        message: 'Validation failed: Description too short',
        errors: [{ path: 'description', msg: 'Description must be at least 20 characters' }]
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const complaint = new Complaint({
      userId: req.user.id,
      title: title.trim(),
      description: description.trim(),
      category,
      severity: severity || 'medium',
      isAnonymous: !!isAnonymous,
      isVerified: !!isVerified,
    });

    // ========================================
    // 🤖 AI PRIORITY DETECTION - NEW FEATURE
    // ========================================
    // Step 1: Run AI sentiment analysis on complaint text
    const aiDetectedPriority = analyzeComplaintPriority(description.trim());
    
    // Step 2: Calculate priority using existing keyword-based engine (preserved for backward compatibility)
    const keywordBasedPriority = calculatePriority(complaint, user.trustScore);
    
    // Step 3: Use AI-detected priority as the primary priority
    // This enhances the system with intelligent sentiment-based priority detection
    complaint.priority = aiDetectedPriority;
    
    console.log(`📊 Priority Comparison - AI: ${aiDetectedPriority}, Keyword-based: ${keywordBasedPriority}`);
    // ========================================
    
    complaint.tags = extractTags(title, description);
    
    // Save complaint to database
    await complaint.save();
    console.log('Complaint saved successfully:', complaint._id);

    // Update user's total complaints count
    user.totalComplaints += 1;
    await user.save();

    res.status(201).json({ 
      success: true, 
      message: 'Complaint submitted successfully', 
      data: { complaint } 
    });
  } catch (error) {
    console.error('Create complaint error:', error);
    
    // Handle Mongoose validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.keys(error.errors).map(key => ({
        path: key,
        msg: error.errors[key].message
      }));
      return res.status(400).json({ 
        success: false, 
        message: 'Validation failed', 
        errors 
      });
    }
    
    res.status(500).json({ 
      success: false, 
      message: 'Server error creating complaint', 
      error: error.message 
    });
  }
};

exports.getComplaints = async (req, res) => {
  try {
    const { status, priority, category, page = 1, limit = 10 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (category) query.category = category;

    if (req.user.role === 'student') query.userId = req.user.id;
    
    // ✅ Filter out soft-deleted complaints for admin
    if (req.user.role === 'admin') query.hiddenFromAdmin = { $ne: true };

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const complaints = await Complaint.find(query)
      .populate('userId', req.user.role === 'admin' ? 'name email studentId' : 'name')
      .populate('adminResponse')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit, 10));

    const processed = complaints.map((c) => {
      const obj = c.toObject();
      if (c.isAnonymous && req.user.role === 'student') obj.userId = null;
      return obj;
    });

    const total = await Complaint.countDocuments(query);
    res.json({
      success: true,
      data: { complaints: processed, pagination: { page: parseInt(page, 10), limit: parseInt(limit, 10), total, pages: Math.ceil(total / parseInt(limit, 10)) } },
    });
  } catch (error) {
    console.error('Get complaints error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching complaints', error: error.message });
  }
};

exports.getComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id).populate('userId', 'name email studentId').populate('adminResponse');
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });

    if (req.user.role === 'student' && complaint.userId._id.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this complaint' });
    }

    const obj = complaint.toObject();
    if (complaint.isAnonymous && req.user.role === 'student') obj.userId = null;
    res.json({ success: true, data: { complaint: obj } });
  } catch (error) {
    console.error('Get complaint error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching complaint', error: error.message });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { status, note } = req.body;
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });

    complaint.status = status;
    complaint.statusHistory.push({ status, timestamp: new Date(), note: note || `Status changed to ${status}` });
    if (status === 'closed') {
      complaint.isResolved = true;
      complaint.resolvedAt = new Date();
    }
    await complaint.save();
    res.json({ success: true, message: 'Status updated successfully', data: { complaint } });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ success: false, message: 'Server error updating status', error: error.message });
  }
};

exports.markAsFalse = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });

    complaint.isFalseComplaint = true;
    complaint.status = 'rejected';
    complaint.statusHistory.push({ status: 'rejected', timestamp: new Date(), note: 'Complaint marked as false' });
    await complaint.save();

    // ✅ Requirement: Fake reduces 5 trust score immediately
    const user = await User.findById(complaint.userId);
    if (user) {
      user.falseComplaints = (user.falseComplaints || 0) + 1;
      await user.save();
      // Apply fixed penalty and log
      await applyTrustScoreDelta(user._id, -5, 'Fake complaint penalty applied (-5)', complaint._id);
    } else {
      await adjustTrustScoreForResolution(complaint.userId, false);
    }
    res.json({ success: true, message: 'Complaint marked as false', data: { complaint } });
  } catch (error) {
    console.error('Mark false error:', error);
    res.status(500).json({ success: false, message: 'Server error marking complaint as false', error: error.message });
  }
};

// ADMIN-ONLY: delete a complaint (requested feature)
// ✅ Soft delete: Mark as hidden from admin panel but keep in DB for stats/counts
exports.deleteComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });

    // Soft delete: hide from admin view but keep for statistics
    complaint.hiddenFromAdmin = true;
    await complaint.save();

    res.json({ success: true, message: 'Complaint deleted successfully' });
  } catch (error) {
    console.error('Delete complaint error:', error);
    res.status(500).json({ success: false, message: 'Server error deleting complaint', error: error.message });
  }
};
