const express = require('express');
const { body } = require('express-validator');
const attendanceController = require('../controllers/attendanceController');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

router.post(
  '/scan',
  [body('token').notEmpty().withMessage('QR code token is required')],
  attendanceController.scanAttendance
);

router.get('/session/:sessionId/count', attendanceController.getSessionAttendanceCount);

module.exports = router;
