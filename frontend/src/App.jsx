import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import StudentManagement  from './pages/StudentManagement';
import DepartmentManagement from './pages/DepartmentManagement';
import CourseRegistration from './pages/CourseRegistration';
import './App.css';

export default function App() {
  return (
    <BrowserRouter>
      <div className="app">
        {/* ── Navigation Bar ───────────────────────────────────────────── */}
        <nav className="navbar">
          <div className="nav-brand">
            🎓 <span>UniManager</span>
          </div>
          <div className="nav-links">
            <NavLink to="/"            className={({isActive}) => isActive ? 'active' : ''}>Students</NavLink>
            <NavLink to="/departments" className={({isActive}) => isActive ? 'active' : ''}>Departments</NavLink>
            <NavLink to="/courses"     className={({isActive}) => isActive ? 'active' : ''}>Courses & Registration</NavLink>
          </div>
        </nav>

        {/* ── Page Content ─────────────────────────────────────────────── */}
        <main className="main-content">
          <Routes>
            <Route path="/"            element={<StudentManagement />}   />
            <Route path="/departments" element={<DepartmentManagement />} />
            <Route path="/courses"     element={<CourseRegistration />}  />
          </Routes>
        </main>

        <footer className="footer">
          MERN Stack University Management System — MongoDB + Express + React + Node.js
        </footer>
      </div>
    </BrowserRouter>
  );
}
