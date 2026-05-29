const { validationResult } = require('express-validator');
const ClassModel = require('../models/Class');
const Session = require('../models/Session');
const Attendance = require('../models/Attendance');

exports.getTeacherClasses = async (req, res) => {
  const classes = await ClassModel.find({ teacherId: req.user._id }).lean();
  res.json({ classes });
};

exports.createClass = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { className, subjectCode } = req.body;

  const created = await ClassModel.create({
    className,
    subjectCode,
    teacherId: req.user._id,
  });

  res.status(201).json({ class: created });
};

exports.getClassDetails = async (req, res) => {
  const { classId } = req.params;
  const classDoc = await ClassModel.findOne({ _id: classId, teacherId: req.user._id }).lean();
  if (!classDoc) {
    return res.status(404).json({ message: 'Class not found' });
  }

  const activeSession = await Session.findOne({
    classId: classDoc._id,
    expiresAt: { $gt: new Date() },
  }).sort({ createdAt: -1 }).lean();

  let attendanceCount = 0;
  if (activeSession) {
    attendanceCount = await Attendance.countDocuments({ sessionId: activeSession._id });
  }

  res.json({ class: classDoc, activeSession, attendanceCount });
};

exports.getClassHistory = async (req, res) => {
  const { classId } = req.params;
  const classDoc = await ClassModel.findOne({ _id: classId, teacherId: req.user._id }).lean();
  if (!classDoc) {
    return res.status(404).json({ message: 'Class not found' });
  }

  const sessions = await Session.find({ classId: classDoc._id }).sort({ createdAt: -1 }).lean();

  // annotate each session with attendee count
  const sessionsWithCount = await Promise.all(
    sessions.map(async (s) => {
      const count = await Attendance.countDocuments({ sessionId: s._id });
      return { ...s, attendanceCount: count };
    })
  );

  res.json({ class: classDoc, sessions: sessionsWithCount });
};
