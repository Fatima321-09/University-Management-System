import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import StudentManagement from './pages/StudentManagement';
import DepartmentManagement from './pages/DepartmentManagement';
import CourseRegistration from './pages/CourseRegistration';
import Login from './pages/Login';
import DashboardIcon from './DashboardIcon';
import FeedbackProvider from './Feedback';
import { authChangeEvent, getToken, setToken } from './services/api';
import './App.css';

const navigation = [
  { path: '/', label: 'Students', icon: 'students' },
  { path: '/departments', label: 'Departments', icon: 'departments' },
  { path: '/courses', label: 'Courses & Registration', icon: 'courses' },
];

function Dashboard() {
  const [courseCount, setCourseCount] = useState(null);

  return (
      <div className="app">
        <aside className="sidebar">
          <div className="nav-brand">
            <span className="brand-icon"><DashboardIcon name="brand" /></span>
            UniManager
          </div>
          <nav className="nav-links" aria-label="Main navigation">
            {navigation.map(({ path, label, icon }) => (
              <NavLink key={path} to={path} end={path === '/'}>
                <DashboardIcon name={icon} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
          <button type="button" className="btn-secondary sidebar-logout" onClick={() => setToken(null)}>
            Logout
          </button>
        </aside>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<StudentManagement courseCount={courseCount} />} />
            <Route path="/departments" element={<DepartmentManagement />} />
            <Route path="/courses" element={<CourseRegistration onCourseCount={setCourseCount} />} />
          </Routes>
        </main>
      </div>
  );
}

export default function App() {
  const [token, updateToken] = useState(getToken);

  useEffect(() => {
    const syncToken = () => updateToken(getToken());
    window.addEventListener(authChangeEvent, syncToken);
    window.addEventListener('storage', syncToken);
    syncToken();
    return () => {
      window.removeEventListener(authChangeEvent, syncToken);
      window.removeEventListener('storage', syncToken);
    };
  }, []);

  return (
    <BrowserRouter>
      <FeedbackProvider key={token}>
        <Routes>
          <Route path="/login" element={token ? <Navigate to="/" replace /> : <Login />} />
          <Route path="/*" element={token ? <Dashboard /> : <Navigate to="/login" replace />} />
        </Routes>
      </FeedbackProvider>
    </BrowserRouter>
  );
}
