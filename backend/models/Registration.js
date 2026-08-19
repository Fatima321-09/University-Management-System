const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema(
  {
    // Referencing pattern: student ObjectId
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    // Referencing pattern: course ObjectId
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    registrationDate: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Prevent a student from registering in the same course twice
registrationSchema.index({ student: 1, course: 1 }, { unique: true });

module.exports = mongoose.model('Registration', registrationSchema);
