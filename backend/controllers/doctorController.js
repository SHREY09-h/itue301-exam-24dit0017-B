const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');
const doctorCache = require('../utils/doctorCache');

async function listDoctors(req, res, next) {
  try {
    const cached = doctorCache.get('doctors:all');
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.json({ success: true, doctors: cached });
    }
    const doctors = await Doctor.find().sort({ name: 1 }).lean();
    doctorCache.set('doctors:all', doctors);
    res.set('X-Cache', 'MISS');
    return res.json({ success: true, doctors });
  } catch (error) { return next(error); }
}

async function updateDoctor(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid doctor id.' });
    const { isAvailable } = req.body;
    if (typeof isAvailable !== 'boolean') return res.status(400).json({ success: false, message: 'isAvailable must be a boolean.' });
    const doctor = await Doctor.findByIdAndUpdate(req.params.id, { isAvailable }, { new: true, runValidators: true });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found.' });
    doctorCache.del('doctors:all');
    return res.json({ success: true, doctor });
  } catch (error) { return next(error); }
}

module.exports = { listDoctors, updateDoctor };
