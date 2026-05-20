const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Complaint title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Complaint description is required'],
      trim: true,
      minlength: [20, 'Description must be at least 20 characters'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['infrastructure', 'academic', 'hostel', 'canteen', 'safety', 'administration', 'faculty', 'other'],
    },
    severity: {
      type: String,
      required: [true, 'Severity is required'],
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    isAnonymous: { type: Boolean, default: false },
    isVerified: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['submitted', 'in_review', 'action_taken', 'closed', 'rejected'],
      default: 'submitted',
    },
    statusHistory: [
      {
        status: {
          type: String,
          enum: ['submitted', 'in_review', 'action_taken', 'closed', 'rejected'],
        },
        timestamp: { type: Date, default: Date.now },
        note: String,
      },
    ],
    adminResponse: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AdminResponse',
    },
    isResolved: { type: Boolean, default: false },
    resolvedAt: Date,
    isFalseComplaint: { type: Boolean, default: false },
    tags: [{ type: String, trim: true }],
    hiddenFromAdmin: { type: Boolean, default: false }, // Soft delete: hide from admin panel but keep for stats
  },
  { timestamps: true }
);

complaintSchema.pre('save', function (next) {
  if (this.isNew) {
    this.statusHistory.push({ status: 'submitted', timestamp: new Date(), note: 'Complaint submitted' });
  }
  next();
});

complaintSchema.index({ userId: 1, createdAt: -1 });
complaintSchema.index({ status: 1, priority: 1 });
complaintSchema.index({ category: 1 });
complaintSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Complaint', complaintSchema);

