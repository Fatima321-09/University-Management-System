const express = require('express');
const cors = require('cors');
const connectToDatabase = require('./db');
const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/students');
const departmentRoutes = require('./routes/departments');
const courseRoutes = require('./routes/courses');
const registrationRoutes = require('./routes/registrations');
const requireAdmin = require('./middleware/requireAdmin');

if (!process.env.JWT_SECRET || Buffer.byteLength(process.env.JWT_SECRET, 'utf8') < 32) {
  throw new Error('Set JWT_SECRET to a random secret of at least 32 bytes.');
}

const app = express();
app.use(cors());
app.use(express.json());

async function waitForDatabase(req, res, next) {
  try {
    await connectToDatabase();
  } catch {
    return res.status(503).json({ message: 'Database unavailable. Please try again.' });
  }
  next();
}

app.use('/api/auth', waitForDatabase, authRoutes);
app.use('/api/students', requireAdmin, waitForDatabase, studentRoutes);
app.use('/api/departments', requireAdmin, waitForDatabase, departmentRoutes);
app.use('/api/courses', requireAdmin, waitForDatabase, courseRoutes);
app.use('/api/registrations', requireAdmin, waitForDatabase, registrationRoutes);

app.get('/', (req, res) => res.json({ message: 'University Management API is running ✅' }));

module.exports = app;
