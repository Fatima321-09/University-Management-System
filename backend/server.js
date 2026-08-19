const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ─── Routes ───────────────────────────────────────────────────────────────────
const studentRoutes     = require('./routes/students');
const departmentRoutes  = require('./routes/departments');
const courseRoutes      = require('./routes/courses');
const registrationRoutes = require('./routes/registrations');

app.use('/api/students',      studentRoutes);
app.use('/api/departments',   departmentRoutes);
app.use('/api/courses',       courseRoutes);
app.use('/api/registrations', registrationRoutes);

// Root check
app.get('/', (req, res) => res.json({ message: 'University Management API is running ✅' }));

// ─── DB + Server ──────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected successfully');
    app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
  })
  .catch((err) => console.error('❌ MongoDB connection error:', err));
