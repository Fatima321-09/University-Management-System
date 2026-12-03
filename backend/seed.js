const path = require('node:path');
const mongoose = require('mongoose');
const Department = require('./models/Department');
const Student = require('./models/Student');
const Course = require('./models/Course');

require('dotenv').config({ path: path.join(__dirname, '.env') });

const departments = {
  CS: 'Computer Science',
  BBA: 'Business Administration',
  EE: 'Electrical Engineering',
};

const students = [
  ['Ayesha Siddiqui', 'CS-2025-021', 3, 'CS', 'Street 8, Johar Town', '54782'],
  ['Hamza Mahmood', 'CS-2024-038', 5, 'CS', 'Block C, Faisal Town', '54770'],
  ['Maryam Iqbal', 'CS-2026-014', 1, 'CS', 'Block B, Model Town', '54700'],
  ['Bilal Ahmed', 'BBA-2024-026', 5, 'BBA', 'Main Boulevard, Gulberg III', '54660'],
  ['Zainab Raza', 'BBA-2025-009', 3, 'BBA', 'Moon Market Road, Allama Iqbal Town', '54570'],
  ['Usman Tariq', 'BBA-2023-041', 7, 'BBA', 'Street 5, DHA Phase 5', '54792'],
  ['Hira Nadeem', 'EE-2025-017', 3, 'EE', 'Canal Road, Muslim Town', '54600'],
  ['Saad Farooq', 'EE-2023-032', 7, 'EE', 'Main Market, Samanabad', '54500'],
];

const courses = [
  { courseName: 'Programming Fundamentals', courseCode: 'CS-101', creditHours: 4 },
  { courseName: 'Data Structures', courseCode: 'CS-201', creditHours: 3 },
  { courseName: 'Principles of Management', courseCode: 'BBA-101', creditHours: 3 },
  { courseName: 'Circuit Analysis', courseCode: 'EE-201', creditHours: 4 },
];

// Validate through the existing model and leave matching records untouched on reruns.
async function insertIfMissing(Model, key, fields) {
  const document = new Model(fields);
  await document.validate();
  return Model.findOneAndUpdate(
    { [key]: fields[key] },
    { $setOnInsert: { ...document.toObject(), createdAt: new Date(), updatedAt: new Date() } },
    { upsert: true, new: true, timestamps: false }
  );
}

async function seed() {
  try {
    if (!process.env.MONGO_URI) throw new Error('MONGO_URI is missing');
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
    await Promise.all([Department.init(), Student.init(), Course.init()]);

    const departmentIds = {};
    for (const [code, departmentName] of Object.entries(departments)) {
      const department = await insertIfMissing(Department, 'departmentName', { departmentName });
      departmentIds[code] = department._id;
    }

    for (const [name, rollNumber, semester, code, street, zipCode] of students) {
      await insertIfMissing(Student, 'rollNumber', {
        name,
        rollNumber,
        semester,
        department: departmentIds[code],
        address: { street, city: 'Lahore', state: 'Punjab', zipCode },
      });
    }

    for (const course of courses) {
      await insertIfMissing(Course, 'courseCode', course);
    }

    console.log('Confirmed 3 demo departments, 8 demo students, and 4 demo courses.');
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch(error => {
  console.error('Seed failed:', error.message);
  process.exitCode = 1;
});
