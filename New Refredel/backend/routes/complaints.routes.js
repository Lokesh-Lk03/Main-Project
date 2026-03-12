const express = require('express');
const multer = require('multer');
const { createComplaint, getComplaints, updateComplaint } = require('../controllers/complaints.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.route('/')
    .get(protect, getComplaints)
    .post(protect, authorize('student'), upload.single('attachment'), createComplaint);

router.route('/:id')
    .patch(protect, authorize('admin', 'staff'), updateComplaint);

module.exports = router;
