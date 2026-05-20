const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    complaintId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Complaint',
    },
    type: {
      type: String,
      enum: ['general', 'complaint_followup', 'suggestion'],
      required: true,
      default: 'general',
    },
    title: {
      type: String,
      required: [true, 'Feedback title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    content: {
      type: String,
      required: [true, 'Feedback content is required'],
      trim: true,
      minlength: [10, 'Content must be at least 10 characters'],
      maxlength: [1000, 'Content cannot exceed 1000 characters'],
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: function () {
        return this.type === 'complaint_followup';
      },
    },
    category: {
      type: String,
      enum: ['infrastructure', 'academic', 'hostel', 'canteen', 'safety', 'administration', 'faculty', 'other'],
    },
    isAnonymous: { type: Boolean, default: false },
    adminViewed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

feedbackSchema.index({ userId: 1, createdAt: -1 });
feedbackSchema.index({ complaintId: 1 });
feedbackSchema.index({ type: 1 });

module.exports = mongoose.model('Feedback', feedbackSchema);



