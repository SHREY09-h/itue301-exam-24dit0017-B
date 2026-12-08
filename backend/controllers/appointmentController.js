const crypto = require('node:crypto');
const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const appointmentEvents = require('../events/appointmentEvents');
const { STATUS_FLOW } = require('../config/constants');

async function createAppointment(req, res, next) {
  try {
    const { doctorId, date, timeSlot, visitType } = req.appointmentInput;
    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isAvailable) return res.status(400).json({ success: false, message: 'Doctor does not exist or is not available.' });
    const clash = await Appointment.findOne({ doctorId, date, timeSlot, status: { $ne: 'cancelled' } }).select('_id');
    if (clash) return res.status(409).json({ success: false, message: 'This doctor and time slot are already booked.' });
    const fee = visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee;
    const appointmentNo = `MS${Date.now()}${crypto.randomInt(100, 1000)}`;
    const appointment = await Appointment.create({ appointmentNo, patientId: req.user.id, doctorId, date, timeSlot, visitType, fee });
    appointmentEvents.emit('appointment-booked', {
      appointmentNo, doctorName: doctor.name, date: date.toISOString().slice(0, 10), timeSlot
    });
    return res.status(201).json({ success: true, appointmentNo, appointment: { ...appointment.toObject(), doctorId: { _id: doctor.id, name: doctor.name, specialization: doctor.specialization } } });
  } catch (error) { return next(error); }
}

async function myAppointments(req, res, next) {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .populate('doctorId', 'name specialization').sort({ date: -1 });
    return res.json({ success: true, appointments });
  } catch (error) { return next(error); }
}

async function cancelAppointment(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid appointment id.' });
    const appointment = await Appointment.findById(req.params.id).populate('doctorId', 'name specialization');
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' });
    if (String(appointment.patientId) !== req.user.id) return res.status(403).json({ success: false, message: 'You can only cancel your own appointments.' });
    if (appointment.status !== 'booked') return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled.' });
    appointment.status = 'cancelled';
    await appointment.save();
    return res.json({ success: true, appointment });
  } catch (error) { return next(error); }
}

async function updateAppointmentStatus(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid appointment id.' });
    const { status: nextStatus } = req.body;
    const appointment = await Appointment.findById(req.params.id).populate('doctorId', 'name specialization');
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' });
    const currentIndex = STATUS_FLOW.indexOf(appointment.status);
    if (!STATUS_FLOW.includes(nextStatus) || STATUS_FLOW.indexOf(nextStatus) !== currentIndex + 1) {
      return res.status(400).json({ success: false, message: 'Status must advance exactly one step: booked → checked-in → in-consultation → completed.' });
    }
    appointment.status = nextStatus;
    await appointment.save();
    return res.json({ success: true, appointment });
  } catch (error) { return next(error); }
}

module.exports = { createAppointment, myAppointments, cancelAppointment, updateAppointmentStatus };
