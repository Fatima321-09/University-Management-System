const express    = require('express');
const router     = express.Router();
const Department = require('../models/Department');
const Student    = require('../models/Student');

// ── POST /api/departments  → Add department ───────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const dept  = new Department(req.body);
    const saved = await dept.save();
    res.status(201).json({ success: true, data: saved });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ── GET /api/departments  → View all departments ─────────────────────────────
router.get('/', async (req, res) => {
  try {
    const departments = await Department.find();
    res.json({ success: true, data: departments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── PUT /api/departments/:id  → Update department ────────────────────────────
router.put('/:id', async (req, res) => {
  try {
    const updated = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ success: false, message: 'Department not found' });
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ── DELETE /api/departments/:id ───────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Department.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Department not found' });
    res.json({ success: true, message: 'Department deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/departments/students-by-dept  → $lookup (aggregation pipeline) ──
// Demonstrates MongoDB $lookup — equivalent to a SQL LEFT JOIN
router.get('/students-by-dept', async (req, res) => {
  try {
    const result = await Department.aggregate([
      {
        $lookup: {
          from:         'students',        // collection name (lowercase plural)
          localField:   '_id',             // Department field
          foreignField: 'department',      // Student field that references Department
          as:           'students',        // output array field name
        },
      },
      {
        $project: {
          departmentName: 1,
          studentCount: { $size: '$students' },
          students: {
            $map: {
              input: '$students',
              as:    's',
              in: { name: '$$s.name', rollNumber: '$$s.rollNumber', semester: '$$s.semester' },
            },
          },
        },
      },
    ]);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/departments/:id/students  → Students in dept via .populate() ─────
router.get('/:id/students', async (req, res) => {
  try {
    const students = await Student.find({ department: req.params.id }).populate('department', 'departmentName');
    res.json({ success: true, data: students });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
