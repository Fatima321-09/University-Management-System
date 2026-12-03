import { useFeedback } from '../Feedback';
import { useState, useEffect } from 'react';
import {
  getCourses, createCourse, deleteCourse,
  getStudents, getRegistrations, createRegistration, deleteRegistration, getStudentRegistrations
} from '../services/api';

export default function CourseRegistration({ onCourseCount }) {
  const [courses,       setCourses]       = useState([]);
  const [students,      setStudents]      = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [studentCourses,setStudentCourses]= useState([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [courseForm,    setCourseForm]    = useState({ courseName: '', courseCode: '', creditHours: '' });
  const [regForm,       setRegForm]       = useState({ student: '', course: '' });
  const { showToast, confirmAction } = useFeedback();

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      const [c, s, r] = await Promise.all([getCourses(), getStudents(), getRegistrations()]);
      setCourses(c.data.data);
      onCourseCount(c.data.data.length);
      setStudents(s.data.data);
      setRegistrations(r.data.data);
    } catch (err) { showToast('Error loading data'); }
  };

  // Add course
  const handleAddCourse = async (e) => {
    e.preventDefault();
    try {
      await createCourse({ ...courseForm, creditHours: Number(courseForm.creditHours) });
      showToast('Course added!');
      setCourseForm({ courseName: '', courseCode: '', creditHours: '' });
      fetchAll();
    } catch (err) { showToast(err.response?.data?.message || 'Error'); }
  };

  // Register student
  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await createRegistration(regForm);
      showToast('Student registered in course!');
      setRegForm({ student: '', course: '' });
      fetchAll();
    } catch (err) { showToast(err.response?.data?.message || 'Error'); }
  };

  const handleRemove = async (remove, successMessage) => {
    try {
      await remove();
      showToast(successMessage);
      fetchAll();
    } catch (error) {
      showToast(error.response?.data?.message || 'Unable to remove this record');
    }
  };

  // View courses of a specific student
  const handleViewStudentCourses = async () => {
    if (!selectedStudent) return;
    try {
      const res = await getStudentRegistrations(selectedStudent);
      setStudentCourses(res.data.data);
    } catch (err) { showToast('Error fetching student courses'); }
  };

  return (
    <div className="page">
      <h1>Course Registration</h1>

      <div className="two-col">
        {/* Add Course */}
        <div className="card">
          <h2>Add Course</h2>
          <form onSubmit={handleAddCourse}>
            <div className="form-group">
              <label htmlFor="course-name">Course Name *</label>
              <input id="course-name" value={courseForm.courseName} onChange={e => setCourseForm({...courseForm, courseName: e.target.value})} required placeholder="e.g. Data Structures" />
            </div>
            <div className="form-group">
              <label htmlFor="course-code">Course Code *</label>
              <input id="course-code" value={courseForm.courseCode} onChange={e => setCourseForm({...courseForm, courseCode: e.target.value})} required placeholder="e.g. CS-301" />
            </div>
            <div className="form-group">
              <label htmlFor="credit-hours">Credit Hours *</label>
              <input id="credit-hours" type="number" min="1" max="6" value={courseForm.creditHours} onChange={e => setCourseForm({...courseForm, creditHours: e.target.value})} required placeholder="e.g. 3" />
            </div>
            <button type="submit" className="btn-primary">Add Course</button>
          </form>
        </div>

        {/* Register Student in Course */}
        <div className="card">
          <h2>Register Student in Course</h2>
          <form onSubmit={handleRegister}>
            <div className="form-group">
              <label htmlFor="select-student">Select Student *</label>
              <select id="select-student" value={regForm.student} onChange={e => setRegForm({...regForm, student: e.target.value})} required>
                <option value="">-- Choose Student --</option>
                {students.map(s => <option key={s._id} value={s._id}>{s.name} ({s.rollNumber})</option>)}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="select-course">Select Course *</label>
              <select id="select-course" value={regForm.course} onChange={e => setRegForm({...regForm, course: e.target.value})} required>
                <option value="">-- Choose Course --</option>
                {courses.map(c => <option key={c._id} value={c._id}>{c.courseName} ({c.courseCode})</option>)}
              </select>
            </div>
            <button type="submit" className="btn-primary">Register</button>
          </form>
        </div>
      </div>

      {/* Courses Table */}
      <div className="card table-card">
        <h2>All Courses ({courses.length})</h2>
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
                    <td><button className="btn-delete" onClick={() => confirmAction({
                      title: 'Delete this course?', label: 'Delete course',
                      run: () => handleRemove(() => deleteCourse(c._id), 'Course deleted'),
                    })}>Delete</button></td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* All Registrations */}
      <div className="card table-card">
        <h2>All Registrations ({registrations.length})</h2>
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
                    <td><button className="btn-delete" onClick={() => confirmAction({
                      title: 'Remove this registration?', label: 'Remove registration',
                      run: () => handleRemove(() => deleteRegistration(r._id), 'Registration removed'),
                    })}>Remove</button></td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* View courses of a student */}
      <div className="card">
        <h2>View Registered Courses of a Student</h2>
        <div className="inline-row">
          <select aria-label="Student" value={selectedStudent} onChange={e => setSelectedStudent(e.target.value)}>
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
