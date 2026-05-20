const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

const createTestUser = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/complaint-system');
    console.log('✓ Connected to MongoDB');

    // Check if test user already exists
    const existingUser = await User.findOne({ email: 'student@college.edu' });
    if (existingUser) {
      console.log('❌ Test student user already exists!');
      console.log('Email: student@college.edu');
      process.exit(0);
    }

    // Create test student user
    const student = await User.create({
      name: 'Test Student',
      email: 'student@college.edu',
      studentId: 'STU001',
      password: 'student123',
      role: 'student',
      trustScore: 50,
    });

    console.log('✓ Test student user created successfully!');
    console.log('==========================================');
    console.log('Email: student@college.edu');
    console.log('Password: student123');
    console.log('Role: student');
    console.log('==========================================');
    
    process.exit(0);
  } catch (error) {
    console.error('Error creating test user:', error);
    process.exit(1);
  }
};

createTestUser();
