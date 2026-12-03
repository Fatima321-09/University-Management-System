import { useFeedback } from '../Feedback';
import { useState, useEffect } from 'react';
import {
  getDepartments, createDepartment, updateDepartment, deleteDepartment, getStudentsByDept
} from '../services/api';

export default function DepartmentManagement() {
  const [departments,   setDepartments]   = useState([]);
  const [deptStudents,  setDeptStudents]  = useState([]);
  const [form,          setForm]          = useState({ departmentName: '' });
  const [editId,        setEditId]        = useState(null);
  const { showToast, confirmAction } = useFeedback();
  const [showLookup,    setShowLookup]    = useState(false);

  useEffect(() => { fetchDepartments(); }, []);

  const fetchDepartments = async () => {
    try {
      const res = await getDepartments();
      setDepartments(res.data.data);
    } catch (err) { showToast('Error fetching departments'); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await updateDepartment(editId, form);
        showToast('Department updated!');
      } else {
        await createDepartment(form);
        showToast('Department added!');
      }
      setForm({ departmentName: '' });
      setEditId(null);
      fetchDepartments();
    } catch (err) {
      showToast(err.response?.data?.message || 'Error');
    }
  };

  const handleEdit = (dept) => { setEditId(dept._id); setForm({ departmentName: dept.departmentName }); };

  const handleDelete = async (id) => {
    try { await deleteDepartment(id); showToast('Department deleted'); fetchDepartments(); }
    catch (err) { showToast(err.response?.data?.message || 'Error deleting department'); }
  };

  // $lookup aggregation demo
  const handleLookup = async () => {
    try {
      const res = await getStudentsByDept();
      setDeptStudents(res.data.data);
      setShowLookup(true);
    } catch (err) { showToast('Error loading students by department'); }
  };

  return (
    <div className="page">
      <h1>Department Management</h1>

      <div className="card">
        <h2>{editId ? 'Edit Department' : 'Add Department'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="department-name">Department Name *</label>
            <input id="department-name"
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

      <div className="card table-card">
        <h2>All Departments</h2>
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
                      <button className="btn-delete" onClick={() => confirmAction({
                        title: 'Delete this department?', label: 'Delete department', run: () => handleDelete(d._id),
                      })}>Delete</button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* $lookup demonstration */}
      <div className="card">
        <h2>Students by Department</h2>
        <button className="btn-primary" onClick={handleLookup}>View Students by Department</button>

        {showLookup && deptStudents.map(dept => (
          <div key={dept._id} className="dept-block">
            <h3>{dept.departmentName} <span className="badge">{dept.studentCount} student(s)</span></h3>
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
