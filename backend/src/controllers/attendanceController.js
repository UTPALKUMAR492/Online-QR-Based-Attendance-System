const { validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
const Session = require('../models/Session');
const Attendance = require('../models/Attendance');
const ClassModel = require('../models/Class');
const emitter = require('../utils/events');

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

  const created = await Attendance.create({ sessionId: session._id, studentId: req.user._id });

  // populate student info for streaming
  await created.populate('studentId', 'name email');

  // emit a session-specific event for real-time updates
  try {
    emitter.emit(`session:${session._id}`, created);
  } catch (err) {
    // non-fatal if emitter fails
    console.error('Emitter error:', err.message);
  }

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

exports.getSessionAttendanceList = async (req, res) => {
  const { sessionId } = req.params;
  const session = await Session.findById(sessionId);
  if (!session) {
    return res.status(404).json({ message: 'Session not found' });
  }

  const classDoc = await ClassModel.findById(session.classId);
  if (!classDoc || classDoc.teacherId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Permission denied' });
  }

  const list = await Attendance.find({ sessionId: session._id }).populate('studentId', 'name email').sort({ scanTime: 1 }).lean();
  res.json({ list });
};

exports.streamSessionEvents = async (req, res) => {
  const { sessionId } = req.params;
  const token = req.query.token;

  if (!token) {
    return res.status(401).end('Authentication token required in query param');
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return res.status(401).end('Invalid token');
  }

  // verify teacher owns the session
  const session = await Session.findById(sessionId);
  if (!session) return res.status(404).end('Session not found');

  const classDoc = await ClassModel.findById(session.classId);
  if (!classDoc || classDoc.teacherId.toString() !== payload.id) {
    return res.status(403).end('Permission denied');
  }

  res.writeHead(200, {
    Connection: 'keep-alive',
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
  });

  const onAttendance = (attendance) => {
    // only send if for this session
    if (attendance.sessionId.toString() !== sessionId.toString()) return;
    const data = JSON.stringify({ attendance });
    res.write(`event: attendance\ndata: ${data}\n\n`);
  };

  emitter.on(`session:${session._id}`, onAttendance);

  // send initial ping with count
  (async () => {
    const count = await Attendance.countDocuments({ sessionId: session._id });
    res.write(`event: init\ndata: ${JSON.stringify({ count })}\n\n`);
  })();

  req.on('close', () => {
    emitter.removeListener(`session:${session._id}`, onAttendance);
  });
};

exports.getSessionAttendanceList = async (req, res) => {
  const { sessionId } = req.params;
  const session = await Session.findById(sessionId);
  if (!session) {
    return res.status(404).json({ message: 'Session not found' });
  }

  const classDoc = await ClassModel.findById(session.classId);
  if (!classDoc || classDoc.teacherId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Permission denied' });
  }

  const list = await Attendance.find({ sessionId: session._id }).populate('studentId', 'name email').sort({ scanTime: 1 }).lean();
  res.json({ list });
};
