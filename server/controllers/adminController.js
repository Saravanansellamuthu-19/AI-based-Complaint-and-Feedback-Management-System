const Complaint = require('../models/Complaint');
const AdminResponse = require('../models/AdminResponse');
const { adjustTrustScoreForResolution } = require('../utils/trustScoreCalculator');

exports.respondToComplaint = async (req, res) => {
  try {
    const { response, actionTaken } = req.body;
    const complaintId = req.params.id;

    const complaint = await Complaint.findById(complaintId);
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });

    let adminResponse = await AdminResponse.findOne({ complaintId });
    if (adminResponse) {
      adminResponse.response = response;
      adminResponse.actionTaken = actionTaken;
      adminResponse.status = actionTaken ? 'action_taken' : 'responded';
      adminResponse.updatedAt = new Date();
    } else {
      adminResponse = new AdminResponse({
        complaintId,
        adminId: req.user.id,
        response,
        actionTaken,
        status: actionTaken ? 'action_taken' : 'responded',
      });
    }

    await adminResponse.save();

    complaint.adminResponse = adminResponse._id;
    complaint.status = actionTaken ? 'action_taken' : 'in_review';
    complaint.statusHistory.push({ status: complaint.status, timestamp: new Date(), note: 'Admin responded' });
    await complaint.save();

    res.json({ success: true, message: 'Response added successfully', data: { adminResponse, complaint } });
  } catch (error) {
    console.error('Respond to complaint error:', error);
    res.status(500).json({ success: false, message: 'Server error responding to complaint', error: error.message });
  }
};

exports.resolveComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });

    complaint.status = 'closed';
    complaint.isResolved = true;
    complaint.resolvedAt = new Date();
    complaint.statusHistory.push({ status: 'closed', timestamp: new Date(), note: 'Complaint resolved' });
    await complaint.save();

    await adjustTrustScoreForResolution(complaint.userId, true);
    res.json({ success: true, message: 'Complaint marked as resolved', data: { complaint } });
  } catch (error) {
    console.error('Resolve complaint error:', error);
    res.status(500).json({ success: false, message: 'Server error resolving complaint', error: error.message });
  }
};

exports.getDashboard = async (req, res) => {
  try {
    const totalComplaints = await Complaint.countDocuments();
    const pendingComplaints = await Complaint.countDocuments({ status: 'submitted' });
    const inReviewComplaints = await Complaint.countDocuments({ status: 'in_review' });
    const resolvedComplaints = await Complaint.countDocuments({ status: 'closed' });
    const highPriorityComplaints = await Complaint.countDocuments({ priority: 'high', status: { $ne: 'closed' } });

    const categoryStats = await Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 }, resolved: { $sum: { $cond: [{ $eq: ['$status', 'closed'] }, 1, 0] } } } },
    ]);
    const priorityStats = await Complaint.aggregate([{ $group: { _id: '$priority', count: { $sum: 1 } } }]);
    const recentComplaints = await Complaint.find().populate('userId', 'name studentId').sort({ createdAt: -1 }).limit(10);

    const resolvedComplaintsWithTime = await Complaint.find({ status: 'closed', resolvedAt: { $exists: true } });
    let avgResolutionTime = 0;
    if (resolvedComplaintsWithTime.length > 0) {
      const totalTime = resolvedComplaintsWithTime.reduce((sum, comp) => sum + (comp.resolvedAt - comp.createdAt) / (1000 * 60 * 60 * 24), 0);
      avgResolutionTime = Math.round(totalTime / resolvedComplaintsWithTime.length);
    }

    res.json({
      success: true,
      data: {
        stats: { total: totalComplaints, pending: pendingComplaints, inReview: inReviewComplaints, resolved: resolvedComplaints, highPriority: highPriorityComplaints, avgResolutionTime },
        categoryStats,
        priorityStats,
        recentComplaints,
      },
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching dashboard', error: error.message });
  }
};



