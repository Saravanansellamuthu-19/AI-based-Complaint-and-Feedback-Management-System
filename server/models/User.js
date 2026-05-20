const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    studentId: {
      type: String,
      required: [true, 'Student ID is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: ['student', 'admin'],
      default: 'student',
    },
    trustScore: {
      type: Number,
      default: 50,
      min: 0,
      max: 100,
    },
    totalComplaints: {
      type: Number,
      default: 0,
    },
    validComplaints: {
      type: Number,
      default: 0,
    },
    falseComplaints: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.updateTrustScore = function () {
  if (this.totalComplaints === 0) {
    this.trustScore = 50;
    return;
  }

  const validityRatio = this.validComplaints / this.totalComplaints;
  const falseRatio = this.falseComplaints / this.totalComplaints;

  let score = 50;
  score += validityRatio * 30;
  score -= falseRatio * 30;

  if (this.validComplaints >= 5 && validityRatio >= 0.8) score += 10;
  if (this.falseComplaints >= 3) score -= 20;

  this.trustScore = Math.max(0, Math.min(100, Math.round(score)));
};

module.exports = mongoose.model('User', userSchema);



