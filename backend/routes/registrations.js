const express      = require('express');
const router       = express.Router();
const Registration = require('../models/Registration');

// ── POST /api/registrations  → Register student in a course ──────────────────
router.post('/', async (req, res) => {
  try {
    const reg   = new Registration(req.body);
    const saved = await reg.save();
    // Populate both student and course for readable response
    const populated = await saved.populate([
      { path: 'student', select: 'name rollNumber' },
      { path: 'course',  select: 'courseName courseCode' },
    ]);
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ success: false, message: 'Student is already registered in this course' });
    }
    res.status(400).json({ success: false, message: err.message });
  }
});

// ── GET /api/registrations  → All registrations ───────────────────────────────
router.get('/', async (req, res) => {
  try {
    const regs = await Registration.find()
      .populate('student', 'name rollNumber semester')
      .populate('course',  'courseName courseCode creditHours');
    res.json({ success: true, data: regs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/registrations/student/:studentId  → Courses of a student ────────
router.get('/student/:studentId', async (req, res) => {
  try {
    const regs = await Registration.find({ student: req.params.studentId })
      .populate('course', 'courseName courseCode creditHours');
    res.json({ success: true, data: regs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── DELETE /api/registrations/:id  → Remove registration ─────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Registration.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Registration not found' });
    res.json({ success: true, message: 'Registration removed' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
