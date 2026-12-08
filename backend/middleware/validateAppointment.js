const mongoose = require('mongoose');
const { TIME_SLOTS, VISIT_TYPES } = require('../config/constants');

module.exports = function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType = 'in-person' } = req.body || {};
  if (!mongoose.isValidObjectId(doctorId)) return res.status(400).json({ success: false, message: 'doctorId must be a valid id.' });
  const dateMatch = typeof date === 'string' && /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!dateMatch) return res.status(400).json({ success: false, message: 'date must be a valid YYYY-MM-DD date.' });
  const [, year, month, day] = dateMatch.map(Number);
  const dateOnly = new Date(Date.UTC(year, month - 1, day));
  if (dateOnly.getUTCFullYear() !== year || dateOnly.getUTCMonth() !== month - 1 || dateOnly.getUTCDate() !== day) {
    return res.status(400).json({ success: false, message: 'date must be a valid calendar date.' });
  }
  const today = new Date();
  const todayOnly = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  if (dateOnly < todayOnly) return res.status(400).json({ success: false, message: 'Appointment date cannot be in the past.' });
  if (!TIME_SLOTS.includes(timeSlot)) return res.status(400).json({ success: false, message: 'timeSlot is not available.' });
  if (!VISIT_TYPES.includes(visitType)) return res.status(400).json({ success: false, message: 'visitType must be in-person or video.' });
  req.appointmentInput = { doctorId, date: dateOnly, timeSlot, visitType };
  next();
};
