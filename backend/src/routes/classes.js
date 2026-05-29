const express = require('express');
const { body } = require('express-validator');
const classController = require('../controllers/classController');
const auth = require('../middleware/auth');
const requireRole = require('../middleware/role');

const router = express.Router();

router.use(auth);
router.use(requireRole('TEACHER'));

router.get('/', classController.getTeacherClasses);
router.post(
  '/',
  [
    body('className').notEmpty().withMessage('Class name is required'),
    body('subjectCode').notEmpty().withMessage('Subject code is required'),
  ],
  classController.createClass
);
router.get('/:classId', classController.getClassDetails);
router.get('/:classId/history', classController.getClassHistory);

module.exports = router;
