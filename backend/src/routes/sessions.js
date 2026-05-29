const express = require('express');
const { body } = require('express-validator');
const sessionController = require('../controllers/sessionController');
const auth = require('../middleware/auth');
const requireRole = require('../middleware/role');

const router = express.Router();
router.use(auth);
router.use(requireRole('TEACHER'));

router.post(
  '/',
  [body('classId').notEmpty().withMessage('Class ID is required')],
  sessionController.createSession
);
router.get('/class/:classId', sessionController.getSessionByClass);
router.patch('/:sessionId/expire', sessionController.expireSession);

module.exports = router;
