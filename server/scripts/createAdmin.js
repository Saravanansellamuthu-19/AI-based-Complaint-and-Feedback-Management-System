const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

const createAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/complaint-system');
    console.log('✓ Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@college.edu' });
    if (existingAdmin) {
      console.log('❌ Admin user already exists!');
      console.log('Email: admin@college.edu');
      process.exit(0);
    }

    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@college.edu',
      studentId: 'ADMIN001',
      password: 'admin123',
      role: 'admin',
      trustScore: 100,
    });

    console.log('✓ Admin user created successfully!');
    console.log('==========================================');
    console.log('Email: admin@college.edu');
    console.log('Password: admin123');
    console.log('Role: admin');
    console.log('==========================================');
    console.log('Please change the password after first login!');
    
    process.exit(0);
  } catch (error) {
    console.error('Error creating admin:', error);
    process.exit(1);
  }
};

createAdmin();
