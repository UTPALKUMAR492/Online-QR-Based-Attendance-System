const { validationResult } = require('express-validator');
const Session = require('../models/Session');
const Attendance = require('../models/Attendance');
const ClassModel = require('../models/Class');

exports.scanAttendance = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { token } = req.body;
  const session = await Session.findOne({ uniqueToken: token });
  if (!session) {
    return res.status(404).json({ message: 'Invalid QR Code' });
  }

  if (new Date() > new Date(session.expiresAt)) {
    return res.status(400).json({ message: 'QR Code has expired' });
  }

  const existing = await Attendance.findOne({ sessionId: session._id, studentId: req.user._id });
  if (existing) {
    return res.status(400).json({ message: 'Attendance already marked' });
  }

  await Attendance.create({ sessionId: session._id, studentId: req.user._id });

  res.status(201).json({ message: 'Success' });
};

exports.getSessionAttendanceCount = async (req, res) => {
  const { sessionId } = req.params;
  const session = await Session.findById(sessionId);
  if (!session) {
    return res.status(404).json({ message: 'Session not found' });
  }

  const classDoc = await ClassModel.findById(session.classId);
  if (!classDoc || classDoc.teacherId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Permission denied' });
  }

  const count = await Attendance.countDocuments({ sessionId: session._id });
  res.json({ count });
};
