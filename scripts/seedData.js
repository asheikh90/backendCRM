import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Lead from '../models/Lead.js';

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('📦 MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany({});
    await Lead.deleteMany({});

    // Create admin user
    const adminUser = await User.create({
      username: 'admin',
      email: 'admin@forgerhq.com',
      password: 'admin123',
      role: 'admin'
    });

    // Create sample leads
    const sampleLeads = [
      {
        name: 'John Smith',
        phone: '+1234567890',
        email: 'john.smith@email.com',
        leadSource: 'website',
        serviceType: 'collision-repair',
        status: 'new',
        tags: ['urgent', 'insurance-claim'],
        notes: 'Rear-end collision, needs full assessment',
        estimatedValue: 3500,
        assignedTo: adminUser._id
      },
      {
        name: 'Sarah Johnson',
        phone: '+1234567891',
        email: 'sarah.j@email.com',
        leadSource: 'gmb',
        serviceType: 'dent-removal',
        status: 'quote-sent',
        tags: ['minor-damage'],
        notes: 'Small dent on driver side door',
        estimatedValue: 800,
        assignedTo: adminUser._id
      },
      {
        name: 'Mike Wilson',
        phone: '+1234567892',
        email: 'mike.wilson@email.com',
        leadSource: 'cold-email',
        serviceType: 'paint-work',
        status: 'follow-up',
        tags: ['custom-paint'],
        notes: 'Interested in custom paint job for classic car',
        estimatedValue: 5000,
        followUpFlag: true,
        assignedTo: adminUser._id
      },
      {
        name: 'Lisa Brown',
        phone: '+1234567893',
        email: 'lisa.brown@email.com',
        leadSource: 'referral',
        serviceType: 'glass-repair',
        status: 'booked',
        tags: ['windshield'],
        notes: 'Windshield replacement scheduled for next week',
        estimatedValue: 400,
        assignedTo: adminUser._id
      },
      {
        name: 'David Lee',
        phone: '+1234567894',
        email: 'david.lee@email.com',
        leadSource: 'manual',
        serviceType: 'detailing',
        status: 'closed-won',
        tags: ['premium-service'],
        notes: 'Full detail package completed successfully',
        estimatedValue: 300,
        assignedTo: adminUser._id
      }
    ];

    await Lead.insertMany(sampleLeads);

    console.log('✅ Sample data seeded successfully');
    console.log('👤 Admin user created:');
    console.log('   Email: admin@forgerhq.com');
    console.log('   Password: admin123');
    console.log(`📊 Created ${sampleLeads.length} sample leads`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
