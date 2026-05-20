const mongoose = require('mongoose');

const trustScoreSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    currentScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      default: 50,
    },
    history: [
      {
        score: { type: Number, required: true },
        reason: { type: String, required: true },
        complaintId: { type: mongoose.Schema.Types.ObjectId, ref: 'Complaint' },
        timestamp: { type: Date, default: Date.now },
      },
    ],
    totalComplaints: { type: Number, default: 0 },
    validComplaints: { type: Number, default: 0 },
    falseComplaints: { type: Number, default: 0 },
    lastUpdated: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

trustScoreSchema.index({ userId: 1 });
trustScoreSchema.index({ currentScore: -1 });

module.exports = mongoose.model('TrustScore', trustScoreSchema);



