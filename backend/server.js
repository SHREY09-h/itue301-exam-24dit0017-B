require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const { notFound, errorHandler } = require('./middleware/errorHandlers');
require('./listeners/reminderListener');

const app = express();
app.use(cors());
app.use(requestLogger);
app.use(express.json());
app.get('/api/v1/health', (req, res) => res.json({ success: true, message: 'MediSlot API is running.' }));
app.use('/api/v1/auth', require('./routes/authRoutes'));
app.use('/api/v1/doctors', require('./routes/doctorRoutes'));
app.use('/api/v1/appointments', require('./routes/appointmentRoutes'));
app.use(notFound);
app.use(errorHandler);

const port = Number(process.env.PORT) || 5000;
connectDB(process.env.MONGO_URI)
  .then(() => app.listen(port, () => console.log(`[SERVER] MediSlot listening on ${port}`)))
  .catch((error) => { console.error(`[DB] Could not connect: ${error.message}`); process.exit(1); });

module.exports = app;
