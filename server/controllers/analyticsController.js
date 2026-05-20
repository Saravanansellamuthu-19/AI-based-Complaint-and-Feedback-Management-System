const Complaint = require('../models/Complaint');
const User = require('../models/User');

exports.getTransparencyData = async (req, res) => {
  try {
    const totalComplaints = await Complaint.countDocuments();
    const resolvedComplaints = await Complaint.countDocuments({ status: 'closed' });
    const pendingComplaints = await Complaint.countDocuments({ status: { $in: ['submitted', 'in_review'] } });

    const resolvedComplaintsWithTime = await Complaint.find({ status: 'closed', resolvedAt: { $exists: true } });
    let avgResolutionTime = 0;
    if (resolvedComplaintsWithTime.length > 0) {
      const totalTime = resolvedComplaintsWithTime.reduce((sum, comp) => sum + (comp.resolvedAt - comp.createdAt) / (1000 * 60 * 60 * 24), 0);
      avgResolutionTime = Math.round(totalTime / resolvedComplaintsWithTime.length);
    }

    const categoryStats = await Complaint.aggregate([
      { $group: { _id: '$category', total: { $sum: 1 }, resolved: { $sum: { $cond: [{ $eq: ['$status', 'closed'] }, 1, 0] } }, pending: { $sum: { $cond: [{ $in: ['$status', ['submitted', 'in_review']] }, 1, 0] } } } },
      { $project: { category: '$_id', total: 1, resolved: 1, pending: 1, resolutionRate: { $cond: [{ $eq: ['$total', 0] }, 0, { $multiply: [{ $divide: ['$resolved', '$total'] }, 100] }] } } },
    ]);

    const priorityStats = await Complaint.aggregate([{ $group: { _id: '$priority', count: { $sum: 1 } } }]);
    const resolutionRate = totalComplaints > 0 ? Math.round((resolvedComplaints / totalComplaints) * 100) : 0;

    res.json({
      success: true,
      data: { overview: { totalComplaints, resolvedComplaints, pendingComplaints, resolutionRate, avgResolutionTime }, categoryStats, priorityStats, monthlyTrend: [] },
    });
  } catch (error) {
    console.error('Get transparency data error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching transparency data', error: error.message });
  }
};

exports.getUserStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const userComplaints = await Complaint.find({ userId });
    const totalComplaints = userComplaints.length;
    const resolvedComplaints = userComplaints.filter((c) => c.status === 'closed').length;
    const pendingComplaints = userComplaints.filter((c) => ['submitted', 'in_review'].includes(c.status)).length;
    const user = await User.findById(userId);

    res.json({
      success: true,
      data: { trustScore: user.trustScore, totalComplaints, resolvedComplaints, pendingComplaints, validComplaints: user.validComplaints, falseComplaints: user.falseComplaints },
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching user stats', error: error.message });
  }
};



