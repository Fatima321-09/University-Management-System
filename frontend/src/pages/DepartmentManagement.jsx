import { useState, useEffect } from 'react';
import {
  getDepartments, createDepartment, updateDepartment, deleteDepartment, getStudentsByDept
} from '../services/api';

export default function DepartmentManagement() {
  const [departments,   setDepartments]   = useState([]);
  const [deptStudents,  setDeptStudents]  = useState([]);
  const [form,          setForm]          = useState({ departmentName: '' });
  const [editId,        setEditId]        = useState(null);
  const [message,       setMessage]       = useState('');
  const [showLookup,    setShowLookup]    = useState(false);

  useEffect(() => { fetchDepartments(); }, []);

  const fetchDepartments = async () => {
    try {
      const res = await getDepartments();
      setDepartments(res.data.data);
    } catch (err) { showMsg('Error fetching departments'); }
  };

  const showMsg = (msg) => { setMessage(msg); setTimeout(() => setMessage(''), 3000); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await updateDepartment(editId, form);
        showMsg('✅ Department updated!');
      } else {
        await createDepartment(form);
        showMsg('✅ Department added!');
      }
      setForm({ departmentName: '' });
      setEditId(null);
      fetchDepartments();
    } catch (err) {
      showMsg('❌ ' + (err.response?.data?.message || 'Error'));
    }
  };

  const handleEdit = (dept) => { setEditId(dept._id); setForm({ departmentName: dept.departmentName }); };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete department?')) return;
    try { await deleteDepartment(id); showMsg('🗑️ Deleted'); fetchDepartments(); }
    catch (err) { showMsg('❌ Error'); }
  };

  // $lookup aggregation demo
  const handleLookup = async () => {
    try {
      const res = await getStudentsByDept();
      setDeptStudents(res.data.data);
      setShowLookup(true);
    } catch (err) { showMsg('❌ Error running $lookup'); }
  };

  return (
    <div className="page">
      <h2>🏛️ Department Management</h2>
      {message && <div className="alert">{message}</div>}

      <div className="card">
        <h3>{editId ? '✏️ Edit Department' : '➕ Add Department'}</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Department Name *</label>
            <input
              value={form.departmentName}
              onChange={e => setForm({ departmentName: e.target.value })}
              required
              placeholder="e.g. Computer Science"
            />
          </div>
          <div className="btn-row">
            <button type="submit" className="btn-primary">{editId ? 'Update' : 'Add Department'}</button>
            {editId && <button type="button" className="btn-secondary" onClick={() => { setEditId(null); setForm({ departmentName: '' }); }}>Cancel</button>}
          </div>
        </form>
      </div>

      <div className="card">
        <h3>📋 All Departments</h3>
        <div className="table-wrap">
          <table>
            <thead><tr><th>#</th><th>Department Name</th><th>Actions</th></tr></thead>
            <tbody>
              {departments.length === 0
                ? <tr><td colSpan="3" className="empty">No departments yet</td></tr>
                : departments.map((d, i) => (
                  <tr key={d._id}>
                    <td>{i + 1}</td>
                    <td>{d.departmentName}</td>
                    <td>
                      <button className="btn-edit"   onClick={() => handleEdit(d)}>Edit</button>
                      <button className="btn-delete" onClick={() => handleDelete(d._id)}>Delete</button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* $lookup demonstration */}
      <div className="card">
        <h3>🔗 Students by Department <span className="badge">$lookup / populate()</span></h3>
        <p className="hint">This uses MongoDB's <strong>$lookup aggregation</strong> (like SQL JOIN) to display students under their department.</p>
        <button className="btn-primary" onClick={handleLookup}>Run $lookup Query</button>

        {showLookup && deptStudents.map(dept => (
          <div key={dept._id} className="dept-block">
            <h4>🏛️ {dept.departmentName} <span className="badge">{dept.studentCount} student(s)</span></h4>
            {dept.students.length === 0
              ? <p className="hint">No students assigned yet</p>
              : <ul>
                  {dept.students.map((s, i) => (
                    <li key={i}>{s.name} — Roll: <code>{s.rollNumber}</code> — Sem {s.semester}</li>
                  ))}
                </ul>
            }
          </div>
        ))}
      </div>
    </div>
  );
}
