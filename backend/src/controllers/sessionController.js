const crypto = require('crypto');
const { validationResult } = require('express-validator');
const ClassModel = require('../models/Class');
const Session = require('../models/Session');

exports.createSession = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { classId } = req.body;
  const classDoc = await ClassModel.findOne({ _id: classId, teacherId: req.user._id });
  if (!classDoc) {
    return res.status(404).json({ message: 'Class not found or permission denied' });
  }

  const uniqueToken = crypto.randomBytes(24).toString('hex');
  const createdAt = new Date();
  const expiresAt = new Date(createdAt.getTime() + 5 * 60 * 1000);

  const session = await Session.create({
    classId: classDoc._id,
    uniqueToken,
    createdAt,
    expiresAt,
  });

  res.status(201).json({ session });
};

exports.getSessionByClass = async (req, res) => {
  const { classId } = req.params;
  const classDoc = await ClassModel.findOne({ _id: classId, teacherId: req.user._id });
  if (!classDoc) {
    return res.status(404).json({ message: 'Class not found' });
  }

  const session = await Session.findOne({
    classId: classDoc._id,
    expiresAt: { $gt: new Date() },
  }).sort({ createdAt: -1 }).lean();

  if (!session) {
    return res.json({ session: null });
  }

  res.json({ session });
};
