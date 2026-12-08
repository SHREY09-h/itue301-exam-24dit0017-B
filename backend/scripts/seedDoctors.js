require('dotenv').config();
const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  const samples = [
    { name: 'Dr. Asha Patel', specialization: 'Cardiology', consultationFee: 800, isAvailable: true },
    { name: 'Dr. Rohan Shah', specialization: 'Dermatology', consultationFee: 500, isAvailable: true },
    { name: 'Dr. Meera Desai', specialization: 'Pediatrics', consultationFee: 600, isAvailable: false }
  ];
  for (const doctor of samples) {
    await Doctor.updateOne({ name: doctor.name }, { $set: doctor }, { upsert: true, runValidators: true });
  }
  console.log('[SEED] Three sample doctors are available.');
  await mongoose.disconnect();
}
seed().catch(async (error) => { console.error(error.message); await mongoose.disconnect(); process.exitCode = 1; });
