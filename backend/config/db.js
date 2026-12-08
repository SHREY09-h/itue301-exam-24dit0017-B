const mongoose = require('mongoose');
async function connectDB(uri) {
  if (!uri) throw new Error('MONGO_URI is required');
  await mongoose.connect(uri);
  console.log('[DB] MongoDB connected');
}
module.exports = connectDB;
