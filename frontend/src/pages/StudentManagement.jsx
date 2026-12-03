import { useFeedback } from '../Feedback';
import { Link } from 'react-router-dom';
import DashboardIcon from '../DashboardIcon';
import { useState, useEffect } from 'react';
import {
  getStudents, createStudent, updateStudent, deleteStudent, getDepartments
} from '../services/api';

const EMPTY_FORM = {
  name: '', rollNumber: '', semester: '',
  address: { street: '', city: '', state: '', zipCode: '' },
  department: '',
};

export default function StudentManagement({ courseCount }) {
  const [students,    setStudents]    = useState([]);
  const [departments, setDepartments] = useState([]);
  const [form,        setForm]        = useState(EMPTY_FORM);
  const [editId,      setEditId]      = useState(null);
  const { showToast, confirmAction } = useFeedback();
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('');
  const [loading,     setLoading]     = useState(false);

  // ── Fetch data on mount ───────────────────────────────────────────────────
  useEffect(() => {
    fetchStudents();
    fetchDepartments();
  }, []);

  const fetchStudents = async () => {
    try {
      const res = await getStudents();
      setStudents(res.data.data);
    } catch (err) { showToast('Error fetching students'); }
  };

  const fetchDepartments = async () => {
    try {
      const res = await getDepartments();
      setDepartments(res.data.data);
    } catch (err) { showToast('Error fetching departments'); }
  };

  // ── Handle nested form fields (address.city etc.) ─────────────────────────
  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('address.')) {
      const field = name.split('.')[1];
      setForm(prev => ({ ...prev, address: { ...prev.address, [field]: value } }));
    } else {
      setForm(prev => ({ ...prev, [name]: value }));
    }
  };

  // ── Submit (Create or Update) ─────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editId) {
        await updateStudent(editId, form);
        showToast('Student updated successfully!');
      } else {
        await createStudent(form);
        showToast('Student added successfully!');
      }
      setForm(EMPTY_FORM);
      setEditId(null);
      fetchStudents();
    } catch (err) {
      showToast(err.response?.data?.message || 'Error saving student');
    }
    setLoading(false);
  };

  // ── Load student into form for editing ────────────────────────────────────
  const handleEdit = (student) => {
    setEditId(student._id);
    setForm({
      name:       student.name,
      rollNumber: student.rollNumber,
      semester:   student.semester,
      address:    student.address,
      department: student.department?._id || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ── Delete ────────────────────────────────────────────────────────────────
  const handleDelete = async (id) => {
    try {
      await deleteStudent(id);
      showToast('Student deleted');
      fetchStudents();
    } catch (err) { showToast('Error deleting student'); }
  };

  const query = search.trim().toLowerCase();
  const visibleStudents = students.filter(student =>
    (student.name.toLowerCase().includes(query) || student.rollNumber.toLowerCase().includes(query)) &&
    (!departmentFilter || student.department?._id === departmentFilter) &&
    (!semesterFilter || String(student.semester) === semesterFilter)
  );

  return (
    <div className="page">
      <h1>Student Management</h1>
      <dl className="stats-row" aria-label="University totals">
        {[
          { label: 'Total Students', icon: 'students', count: students.length },
          { label: 'Total Departments', icon: 'departments', count: departments.length },
          { label: 'Total Courses', icon: 'courses', count: courseCount },
        ].map(({ label, icon, count }) => (
          <div className="stat-card" key={icon}>
            <span className="stat-icon"><DashboardIcon name={icon} /></span>
            <div className="stat-text">
              <dt>{label}</dt>
              <dd>{count ?? <Link to="/courses">View courses</Link>}</dd>
            </div>
          </div>
        ))}
      </dl>

      {/* ── FORM ─────────────────────────────────────────────────────── */}
      <div className="card">
        <h2>{editId ? 'Update Student' : 'Add New Student'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="full-name">Full Name *</label>
              <input id="full-name" name="name" value={form.name} onChange={handleChange} required placeholder="e.g. Ali Hassan" />
            </div>
            <div className="form-group">
              <label htmlFor="roll-number">Roll Number *</label>
              <input id="roll-number" name="rollNumber" value={form.rollNumber} onChange={handleChange} required placeholder="e.g. CS-2021-001" />
            </div>
            <div className="form-group">
              <label htmlFor="semester">Semester *</label>
              <select id="semester" name="semester" value={form.semester} onChange={handleChange} required>
                <option value="">Select Semester</option>
                {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="department">Department</label>
              <select id="department" name="department" value={form.department} onChange={handleChange}>
                <option value="">-- No Department --</option>
                {departments.map(d => <option key={d._id} value={d._id}>{d.departmentName}</option>)}
              </select>
            </div>
          </div>

          {/* Embedded Address */}
          <div className="section-label">Address</div>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="street">Street *</label>
              <input id="street" name="address.street" value={form.address.street} onChange={handleChange} required placeholder="e.g. 123 Main Street" />
            </div>
            <div className="form-group">
              <label htmlFor="city">City *</label>
              <input id="city" name="address.city" value={form.address.city} onChange={handleChange} required placeholder="e.g. Lahore" />
            </div>
            <div className="form-group">
              <label htmlFor="state">State *</label>
              <input id="state" name="address.state" value={form.address.state} onChange={handleChange} required placeholder="e.g. Punjab" />
            </div>
            <div className="form-group">
              <label htmlFor="zip-code">Zip Code *</label>
              <input id="zip-code" name="address.zipCode" value={form.address.zipCode} onChange={handleChange} required placeholder="e.g. 54000" />
            </div>
          </div>

          <div className="btn-row">
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Saving...' : editId ? 'Update Student' : 'Add Student'}
            </button>
            {editId && (
              <button type="button" className="btn-secondary" onClick={() => { setEditId(null); setForm(EMPTY_FORM); }}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* ── TABLE ────────────────────────────────────────────────────── */}
      <div className="card table-card">
        <h2>All Students ({visibleStudents.length})</h2>
        <div className="form-grid student-filters">
          <div className="form-group">
            <label htmlFor="student-search">Search students</label>
            <input id="student-search" type="search" placeholder="Name or roll number"
              value={search} onChange={event => setSearch(event.target.value)} />
          </div>
          <div className="form-group">
            <label htmlFor="department-filter">Department</label>
            <select id="department-filter" value={departmentFilter} onChange={event => setDepartmentFilter(event.target.value)}>
              <option value="">All departments</option>
              {departments.map(department => (
                <option key={department._id} value={department._id}>{department.departmentName}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="semester-filter">Semester</label>
            <select id="semester-filter" value={semesterFilter} onChange={event => setSemesterFilter(event.target.value)}>
              <option value="">All semesters</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map(semester => (
                <option key={semester} value={semester}>Semester {semester}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th><th>Roll No.</th><th>Semester</th>
                <th>Department</th><th>City</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleStudents.length === 0 ? (
                <tr><td colSpan="6" className="empty">{students.length ? 'No students match these filters.' : 'No students found. Add one above!'}</td></tr>
              ) : visibleStudents.map(s => (
                <tr key={s._id}>
                  <td>{s.name}</td>
                  <td><code>{s.rollNumber}</code></td>
                  <td>Sem {s.semester}</td>
                  <td>{s.department?.departmentName || '—'}</td>
                  <td>{s.address?.city}</td>
                  <td>
                    <button className="btn-edit"   onClick={() => handleEdit(s)}>Edit</button>
                    <button className="btn-delete" onClick={() => confirmAction({
                      title: 'Delete this student?', label: 'Delete student', run: () => handleDelete(s._id),
                    })}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
