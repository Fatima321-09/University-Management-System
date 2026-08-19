const mongoose = require('mongoose');

// Embedded sub-document for address
const addressSchema = new mongoose.Schema({
  street:  { type: String, required: true },
  city:    { type: String, required: true },
  state:   { type: String, required: true },
  zipCode: { type: String, required: true },
}, { _id: false }); // _id: false → no separate _id for embedded doc

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
    },
    rollNumber: {
      type: String,
      required: [true, 'Roll number is required'],
      unique: true,
      trim: true,
    },
    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      min: 1,
      max: 8,
    },
    // Embedding: address lives inside the student document
    address: {
      type: addressSchema,
      required: true,
    },
    // Referencing: department stored as ObjectId → referencing pattern
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Student', studentSchema);
