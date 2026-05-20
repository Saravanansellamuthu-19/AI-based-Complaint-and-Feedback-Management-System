const User = require('../models/User');
const TrustScore = require('../models/TrustScore');
const Complaint = require('../models/Complaint');

exports.updateTrustScore = async (userId, reason, complaintId = null) => {
  const user = await User.findById(userId);
  if (!user) throw new Error('User not found');

  const totalComplaints = await Complaint.countDocuments({ userId });
  const validComplaints = await Complaint.countDocuments({ userId, isFalseComplaint: false, isResolved: true });
  const falseComplaints = await Complaint.countDocuments({ userId, isFalseComplaint: true });

  user.totalComplaints = totalComplaints;
  user.validComplaints = validComplaints;
  user.falseComplaints = falseComplaints;
  user.updateTrustScore();
  await user.save();

  let doc = await TrustScore.findOne({ userId });
  if (!doc) {
    doc = new TrustScore({ userId, currentScore: user.trustScore, totalComplaints, validComplaints, falseComplaints });
  } else {
    doc.currentScore = user.trustScore;
    doc.totalComplaints = totalComplaints;
    doc.validComplaints = validComplaints;
    doc.falseComplaints = falseComplaints;
    doc.lastUpdated = new Date();
  }

  doc.history.push({ score: user.trustScore, reason, complaintId, timestamp: new Date() });
  if (doc.history.length > 50) doc.history = doc.history.slice(-50);
  await doc.save();

  return user.trustScore;
};

exports.adjustTrustScoreForResolution = async (userId, isValid) => {
  if (isValid) {
    await exports.updateTrustScore(userId, 'Complaint marked as valid', null);
  } else {
    await exports.updateTrustScore(userId, 'Complaint marked as false', null);
  }
};

/**
 * Apply a direct trust score delta (e.g. -5 for fake complaints) and log it in TrustScore history.
 * This is used when the project requires a fixed penalty/bonus rather than ratio-based recalculation.
 */
exports.applyTrustScoreDelta = async (userId, delta, reason, complaintId = null) => {
  const user = await User.findById(userId);
  if (!user) throw new Error('User not found');

  user.trustScore = Math.max(0, Math.min(100, (user.trustScore || 0) + delta));
  await user.save();

  let doc = await TrustScore.findOne({ userId });
  if (!doc) {
    doc = new TrustScore({
      userId,
      currentScore: user.trustScore,
      totalComplaints: user.totalComplaints || 0,
      validComplaints: user.validComplaints || 0,
      falseComplaints: user.falseComplaints || 0,
    });
  } else {
    doc.currentScore = user.trustScore;
    doc.lastUpdated = new Date();
  }

  doc.history.push({ score: user.trustScore, reason, complaintId, timestamp: new Date() });
  if (doc.history.length > 50) doc.history = doc.history.slice(-50);
  await doc.save();

  return user.trustScore;
};


