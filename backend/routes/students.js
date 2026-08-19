const express = require('express');
const router  = express.Router();
const Student = require('../models/Student');

// ── POST /api/students  → Add a student ──────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const student = new Student(req.body);
    const saved   = await student.save();
    res.status(201).json({ success: true, data: saved });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ── GET /api/students  → View all students (with department name via populate) ─
router.get('/', async (req, res) => {
  try {
    // .populate() replaces the ObjectId with the actual department document
    const students = await Student.find().populate('department', 'departmentName');
    res.json({ success: true, data: students });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/students/:id  → Get single student ───────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).populate('department', 'departmentName');
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, data: student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── PUT /api/students/:id  → Update student ───────────────────────────────────
router.put('/:id', async (req, res) => {
  try {
    const updated = await Student.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('department', 'departmentName');
    if (!updated) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ── DELETE /api/students/:id  → Delete student ────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Student.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, message: 'Student deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
