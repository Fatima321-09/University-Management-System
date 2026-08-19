import { useState, useEffect } from 'react';
import {
  getCourses, createCourse, deleteCourse,
  getStudents, getRegistrations, createRegistration, deleteRegistration, getStudentRegistrations
} from '../services/api';

export default function CourseRegistration() {
  const [courses,       setCourses]       = useState([]);
  const [students,      setStudents]      = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [studentCourses,setStudentCourses]= useState([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [courseForm,    setCourseForm]    = useState({ courseName: '', courseCode: '', creditHours: '' });
  const [regForm,       setRegForm]       = useState({ student: '', course: '' });
  const [message,       setMessage]       = useState('');

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      const [c, s, r] = await Promise.all([getCourses(), getStudents(), getRegistrations()]);
      setCourses(c.data.data);
      setStudents(s.data.data);
      setRegistrations(r.data.data);
    } catch (err) { showMsg('Error loading data'); }
  };

  const showMsg = (msg) => { setMessage(msg); setTimeout(() => setMessage(''), 3500); };

  // Add course
  const handleAddCourse = async (e) => {
    e.preventDefault();
    try {
      await createCourse({ ...courseForm, creditHours: Number(courseForm.creditHours) });
      showMsg('✅ Course added!');
      setCourseForm({ courseName: '', courseCode: '', creditHours: '' });
      fetchAll();
    } catch (err) { showMsg('❌ ' + (err.response?.data?.message || 'Error')); }
  };

  // Register student
  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await createRegistration(regForm);
      showMsg('✅ Student registered in course!');
      setRegForm({ student: '', course: '' });
      fetchAll();
    } catch (err) { showMsg('❌ ' + (err.response?.data?.message || 'Error')); }
  };

  // View courses of a specific student
  const handleViewStudentCourses = async () => {
    if (!selectedStudent) return;
    try {
      const res = await getStudentRegistrations(selectedStudent);
      setStudentCourses(res.data.data);
    } catch (err) { showMsg('Error fetching student courses'); }
  };

  return (
    <div className="page">
      <h2>📚 Course Registration</h2>
      {message && <div className="alert">{message}</div>}

      <div className="two-col">
        {/* Add Course */}
        <div className="card">
          <h3>➕ Add Course</h3>
          <form onSubmit={handleAddCourse}>
            <div className="form-group">
              <label>Course Name *</label>
              <input value={courseForm.courseName} onChange={e => setCourseForm({...courseForm, courseName: e.target.value})} required placeholder="e.g. Data Structures" />
            </div>
            <div className="form-group">
              <label>Course Code *</label>
              <input value={courseForm.courseCode} onChange={e => setCourseForm({...courseForm, courseCode: e.target.value})} required placeholder="e.g. CS-301" />
            </div>
            <div className="form-group">
              <label>Credit Hours *</label>
              <input type="number" min="1" max="6" value={courseForm.creditHours} onChange={e => setCourseForm({...courseForm, creditHours: e.target.value})} required placeholder="e.g. 3" />
            </div>
            <button type="submit" className="btn-primary">Add Course</button>
          </form>
        </div>

        {/* Register Student in Course */}
        <div className="card">
          <h3>🔗 Register Student in Course</h3>
          <form onSubmit={handleRegister}>
            <div className="form-group">
              <label>Select Student *</label>
              <select value={regForm.student} onChange={e => setRegForm({...regForm, student: e.target.value})} required>
                <option value="">-- Choose Student --</option>
                {students.map(s => <option key={s._id} value={s._id}>{s.name} ({s.rollNumber})</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Select Course *</label>
              <select value={regForm.course} onChange={e => setRegForm({...regForm, course: e.target.value})} required>
                <option value="">-- Choose Course --</option>
                {courses.map(c => <option key={c._id} value={c._id}>{c.courseName} ({c.courseCode})</option>)}
              </select>
            </div>
            <button type="submit" className="btn-primary">Register</button>
          </form>
        </div>
      </div>

      {/* Courses Table */}
      <div className="card">
        <h3>📋 All Courses ({courses.length})</h3>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Course Name</th><th>Code</th><th>Credit Hrs</th><th>Action</th></tr></thead>
            <tbody>
              {courses.length === 0
                ? <tr><td colSpan="4" className="empty">No courses yet</td></tr>
                : courses.map(c => (
                  <tr key={c._id}>
                    <td>{c.courseName}</td>
                    <td><code>{c.courseCode}</code></td>
                    <td>{c.creditHours}</td>
                    <td><button className="btn-delete" onClick={async () => { await deleteCourse(c._id); fetchAll(); }}>Delete</button></td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* All Registrations */}
      <div className="card">
        <h3>📝 All Registrations ({registrations.length})</h3>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Student</th><th>Roll No.</th><th>Course</th><th>Code</th><th>Date</th><th>Action</th></tr></thead>
            <tbody>
              {registrations.length === 0
                ? <tr><td colSpan="6" className="empty">No registrations yet</td></tr>
                : registrations.map(r => (
                  <tr key={r._id}>
                    <td>{r.student?.name}</td>
                    <td><code>{r.student?.rollNumber}</code></td>
                    <td>{r.course?.courseName}</td>
                    <td><code>{r.course?.courseCode}</code></td>
                    <td>{new Date(r.registrationDate).toLocaleDateString()}</td>
                    <td><button className="btn-delete" onClick={async () => { await deleteRegistration(r._id); fetchAll(); }}>Remove</button></td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* View courses of a student */}
      <div className="card">
        <h3>🔍 View Registered Courses of a Student</h3>
        <div className="inline-row">
          <select value={selectedStudent} onChange={e => setSelectedStudent(e.target.value)}>
            <option value="">-- Select Student --</option>
            {students.map(s => <option key={s._id} value={s._id}>{s.name} ({s.rollNumber})</option>)}
          </select>
          <button className="btn-primary" onClick={handleViewStudentCourses}>View Courses</button>
        </div>
        {studentCourses.length > 0 && (
          <div className="table-wrap" style={{marginTop:'1rem'}}>
            <table>
              <thead><tr><th>Course</th><th>Code</th><th>Credit Hrs</th><th>Registered On</th></tr></thead>
              <tbody>
                {studentCourses.map(r => (
                  <tr key={r._id}>
                    <td>{r.course?.courseName}</td>
                    <td><code>{r.course?.courseCode}</code></td>
                    <td>{r.course?.creditHours}</td>
                    <td>{new Date(r.registrationDate).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
