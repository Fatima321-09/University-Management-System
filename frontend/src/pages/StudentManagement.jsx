import { useState, useEffect } from 'react';
import {
  getStudents, createStudent, updateStudent, deleteStudent, getDepartments
} from '../services/api';

const EMPTY_FORM = {
  name: '', rollNumber: '', semester: '',
  address: { street: '', city: '', state: '', zipCode: '' },
  department: '',
};

export default function StudentManagement() {
  const [students,    setStudents]    = useState([]);
  const [departments, setDepartments] = useState([]);
  const [form,        setForm]        = useState(EMPTY_FORM);
  const [editId,      setEditId]      = useState(null);
  const [message,     setMessage]     = useState('');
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
    } catch (err) { showMsg('Error fetching students'); }
  };

  const fetchDepartments = async () => {
    try {
      const res = await getDepartments();
      setDepartments(res.data.data);
    } catch (err) { showMsg('Error fetching departments'); }
  };

  const showMsg = (msg) => { setMessage(msg); setTimeout(() => setMessage(''), 3000); };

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
        showMsg('✅ Student updated successfully!');
      } else {
        await createStudent(form);
        showMsg('✅ Student added successfully!');
      }
      setForm(EMPTY_FORM);
      setEditId(null);
      fetchStudents();
    } catch (err) {
      showMsg('❌ ' + (err.response?.data?.message || 'Error saving student'));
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
    if (!window.confirm('Delete this student?')) return;
    try {
      await deleteStudent(id);
      showMsg('🗑️ Student deleted');
      fetchStudents();
    } catch (err) { showMsg('❌ Error deleting student'); }
  };

  return (
    <div className="page">
      <h2>👨‍🎓 Student Management</h2>
      {message && <div className="alert">{message}</div>}

      {/* ── FORM ─────────────────────────────────────────────────────── */}
      <div className="card">
        <h3>{editId ? '✏️ Update Student' : '➕ Add New Student'}</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Full Name *</label>
              <input name="name" value={form.name} onChange={handleChange} required placeholder="e.g. Ali Hassan" />
            </div>
            <div className="form-group">
              <label>Roll Number *</label>
              <input name="rollNumber" value={form.rollNumber} onChange={handleChange} required placeholder="e.g. CS-2021-001" />
            </div>
            <div className="form-group">
              <label>Semester *</label>
              <select name="semester" value={form.semester} onChange={handleChange} required>
                <option value="">Select Semester</option>
                {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Department</label>
              <select name="department" value={form.department} onChange={handleChange}>
                <option value="">-- No Department --</option>
                {departments.map(d => <option key={d._id} value={d._id}>{d.departmentName}</option>)}
              </select>
            </div>
          </div>

          {/* Embedded Address */}
          <div className="section-label">📍 Address (Embedded in Student Document)</div>
          <div className="form-grid">
            <div className="form-group">
              <label>Street *</label>
              <input name="address.street" value={form.address.street} onChange={handleChange} required placeholder="e.g. 123 Main Street" />
            </div>
            <div className="form-group">
              <label>City *</label>
              <input name="address.city" value={form.address.city} onChange={handleChange} required placeholder="e.g. Lahore" />
            </div>
            <div className="form-group">
              <label>State *</label>
              <input name="address.state" value={form.address.state} onChange={handleChange} required placeholder="e.g. Punjab" />
            </div>
            <div className="form-group">
              <label>Zip Code *</label>
              <input name="address.zipCode" value={form.address.zipCode} onChange={handleChange} required placeholder="e.g. 54000" />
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
      <div className="card">
        <h3>📋 All Students ({students.length})</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th><th>Roll No.</th><th>Semester</th>
                <th>Department</th><th>City</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr><td colSpan="6" className="empty">No students found. Add one above!</td></tr>
              ) : students.map(s => (
                <tr key={s._id}>
                  <td>{s.name}</td>
                  <td><code>{s.rollNumber}</code></td>
                  <td>Sem {s.semester}</td>
                  <td>{s.department?.departmentName || '—'}</td>
                  <td>{s.address?.city}</td>
                  <td>
                    <button className="btn-edit"   onClick={() => handleEdit(s)}>Edit</button>
                    <button className="btn-delete" onClick={() => handleDelete(s._id)}>Delete</button>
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
