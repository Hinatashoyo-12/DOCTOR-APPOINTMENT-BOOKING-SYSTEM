const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Review = require('../models/Review');
const Payment = require('../models/Payment');
const Notification = require('../models/Notification');

const seedData = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/doctor_booking');
    console.log('Connected to database for seeding...');

    // Clear existing data
    await User.deleteMany();
    await Doctor.deleteMany();
    await Appointment.deleteMany();
    await Review.deleteMany();
    await Payment.deleteMany();
    await Notification.deleteMany();
    console.log('Cleared existing collections.');

    // 1. Create Admins and Patients
    const users = await User.create([
      {
        name: 'System Admin',
        email: 'admin@example.com',
        password: 'admin123', // will be hashed by pre-save middleware
        phone: '9876543210',
        age: 35,
        gender: 'Male',
        address: '123 Hospital Ave, Cityville',
        role: 'admin'
      },
      {
        name: 'John Doe',
        email: 'patient@example.com',
        password: 'patient123', // will be hashed by pre-save middleware
        phone: '8765432109',
        age: 28,
        gender: 'Male',
        address: '456 Oak St, Suburbia',
        role: 'patient',
        medicalHistory: 'Mild asthma, allergy to penicillin.'
      },
      {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: 'patient123',
        phone: '7654321098',
        age: 30,
        gender: 'Female',
        address: '789 Pine Rd, MetroCity',
        role: 'patient'
      }
    ]);

    console.log('Users (Admins & Patients) seeded.');

    // 2. Create Doctors
    const doctors = await Doctor.create([
      {
        name: 'Dr. Sarah Connor',
        email: 'sarah@example.com',
        password: 'doctor123', // hashed on save
        specialty: 'Cardiology',
        qualification: 'MD, FACC, MBBS',
        experience: 12,
        fees: 800,
        hospital: 'St. Jude Heart Center',
        about: 'Specializes in interventional cardiology, cardiovascular diagnostics, and preventative care.',
        availability: {
          days: ['Monday', 'Wednesday', 'Friday'],
          slots: ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM']
        },
        rating: 4.8,
        totalRatings: 1,
        image: ''
      },
      {
        name: 'Dr. Robert Chen',
        email: 'robert@example.com',
        password: 'doctor123',
        specialty: 'Dermatology',
        qualification: 'MD, DNB (Dermatology)',
        experience: 8,
        fees: 600,
        hospital: 'Metro Skin & Laser Clinic',
        about: 'Expertise in clinical dermatology, acne treatments, skin cancer screenings, and laser therapies.',
        availability: {
          days: ['Tuesday', 'Thursday'],
          slots: ['10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM', '04:00 PM']
        },
        rating: 4.5,
        totalRatings: 1,
        image: ''
      },
      {
        name: 'Dr. Emily Watson',
        email: 'emily@example.com',
        password: 'doctor123',
        specialty: 'Pediatrics',
        qualification: 'MD (Pediatrics), DCH',
        experience: 15,
        fees: 500,
        hospital: 'City Children Hospital',
        about: 'Dedicated to providing compassionate care for newborns, infants, children, and adolescents.',
        availability: {
          days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'],
          slots: ['09:00 AM', '10:00 AM', '11:00 AM', '04:00 PM']
        },
        rating: 4.9,
        totalRatings: 1,
        image: ''
      },
      {
        name: 'Dr. David Miller',
        email: 'david@example.com',
        password: 'doctor123',
        specialty: 'General Medicine',
        qualification: 'MBBS, MD (General Medicine)',
        experience: 10,
        fees: 400,
        hospital: 'Family Care Clinic',
        about: 'Comprehensive primary care services, chronic disease management, and general wellness counseling.',
        availability: {
          days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          slots: ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM', '04:00 PM']
        },
        rating: 4.2,
        totalRatings: 0,
        image: ''
      }
    ]);

    console.log('Doctors seeded.');

    // 3. Create Sample Completed/Rated Appointments to establish rating metrics
    const patientUser = users[1]; // John Doe
    const doctorCardio = doctors[0]; // Dr. Connor
    const doctorDerm = doctors[1]; // Dr. Chen
    const doctorPeds = doctors[2]; // Dr. Watson

    const app1 = await Appointment.create({
      patientId: patientUser._id,
      doctorId: doctorCardio._id,
      date: '2026-06-01',
      time: '10:00 AM',
      status: 'Completed',
      paymentStatus: 'Paid',
      amount: doctorCardio.fees,
      notes: 'Routine checkup for blood pressure'
    });

    const app2 = await Appointment.create({
      patientId: patientUser._id,
      doctorId: doctorDerm._id,
      date: '2026-06-02',
      time: '11:00 AM',
      status: 'Completed',
      paymentStatus: 'Paid',
      amount: doctorDerm.fees,
      notes: 'Consultation for skin rash'
    });

    const app3 = await Appointment.create({
      patientId: patientUser._id,
      doctorId: doctorPeds._id,
      date: '2026-06-03',
      time: '09:00 AM',
      status: 'Completed',
      paymentStatus: 'Paid',
      amount: doctorPeds.fees,
      notes: 'Child immunization guidance'
    });

    console.log('Completed appointments seeded.');

    // 4. Seed Reviews (this will trigger average updates due to pre-save/post-save hooks)
    await Review.create({
      userId: patientUser._id,
      doctorId: doctorCardio._id,
      appointmentId: app1._id,
      rating: 5,
      comment: 'Very professional doctor. Answered all my questions and guided me clearly.'
    });

    await Review.create({
      userId: patientUser._id,
      doctorId: doctorDerm._id,
      appointmentId: app2._id,
      rating: 4,
      comment: 'Nice experience. The doctor was attentive, and prescription works well.'
    });

    await Review.create({
      userId: patientUser._id,
      doctorId: doctorPeds._id,
      appointmentId: app3._id,
      rating: 5,
      comment: 'Excellent with children! Dr. Watson made my kid feel completely safe.'
    });

    console.log('Doctor reviews seeded and average ratings updated.');

    // 5. Seed Payments
    await Payment.create([
      {
        appointmentId: app1._id,
        amount: doctorCardio.fees,
        transactionId: 'pay_mock_111111',
        paymentStatus: 'Paid'
      },
      {
        appointmentId: app2._id,
        amount: doctorDerm.fees,
        transactionId: 'pay_mock_222222',
        paymentStatus: 'Paid'
      },
      {
        appointmentId: app3._id,
        amount: doctorPeds.fees,
        transactionId: 'pay_mock_333333',
        paymentStatus: 'Paid'
      }
    ]);
    console.log('Payments logs seeded.');

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding database:', err.message);
    process.exit(1);
  }
};

seedData();
