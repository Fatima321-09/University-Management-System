import axios from 'axios';

// All API calls go to our Express backend
const API = axios.create({ baseURL: 'http://localhost:5000/api' });

// ── Students ──────────────────────────────────────────────────────────────────
export const getStudents     = ()         => API.get('/students');
export const getStudent      = (id)       => API.get(`/students/${id}`);
export const createStudent   = (data)     => API.post('/students', data);
export const updateStudent   = (id, data) => API.put(`/students/${id}`, data);
export const deleteStudent   = (id)       => API.delete(`/students/${id}`);

// ── Departments ───────────────────────────────────────────────────────────────
export const getDepartments       = ()         => API.get('/departments');
export const createDepartment     = (data)     => API.post('/departments', data);
export const updateDepartment     = (id, data) => API.put(`/departments/${id}`, data);
export const deleteDepartment     = (id)       => API.delete(`/departments/${id}`);
export const getStudentsByDept    = ()         => API.get('/departments/students-by-dept');

// ── Courses ───────────────────────────────────────────────────────────────────
export const getCourses    = ()         => API.get('/courses');
export const createCourse  = (data)     => API.post('/courses', data);
export const updateCourse  = (id, data) => API.put(`/courses/${id}`, data);
export const deleteCourse  = (id)       => API.delete(`/courses/${id}`);

// ── Registrations ─────────────────────────────────────────────────────────────
export const getRegistrations        = ()           => API.get('/registrations');
export const createRegistration      = (data)       => API.post('/registrations', data);
export const getStudentRegistrations = (studentId)  => API.get(`/registrations/student/${studentId}`);
export const deleteRegistration      = (id)         => API.delete(`/registrations/${id}`);
