const mongoose = require('mongoose');

const adminResponseSchema = new mongoose.Schema(
  {
    complaintId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Complaint',
      required: true,
      unique: true,
    },
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    response: {
      type: String,
      required: [true, 'Response is required'],
      trim: true,
      minlength: [10, 'Response must be at least 10 characters'],
      maxlength: [1000, 'Response cannot exceed 1000 characters'],
    },
    actionTaken: {
      type: String,
      trim: true,
      maxlength: [500, 'Action taken cannot exceed 500 characters'],
    },
    status: {
      type: String,
      enum: ['pending', 'responded', 'action_taken', 'closed'],
      default: 'pending',
    },
    isPublic: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

adminResponseSchema.index({ complaintId: 1 });
adminResponseSchema.index({ adminId: 1, createdAt: -1 });

module.exports = mongoose.model('AdminResponse', adminResponseSchema);



