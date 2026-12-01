import client from './staffAxiosClient.js';

export const getStudents = (params) => client.get('/staff/students', { params });
export const getStudent = (id) => client.get(`/staff/students/${id}`);
export const createStudent = (data) => client.post('/staff/students', data);
export const updateStudent = (id, data) => client.patch(`/staff/students/${id}`, data);
export const deleteStudent = (id) => client.delete(`/staff/students/${id}`);

export const getAvailablePlans = () => client.get('/staff/plans');
export const assignPlanToStudent = (id, data) => client.post(`/staff/students/${id}/assign-plan`, data);
export const updateStudentServiceLimits = (id, data) => client.patch(`/staff/students/${id}/service-limits`, data);
export const assignProductToStudent = (id, data) => client.post(`/staff/students/${id}/assign-product`, data);
export const removeAssignedProduct = (id, assignmentId) => client.delete(`/staff/students/${id}/assign-product/${assignmentId}`);
export const recordLiveClass = (id, data) => client.post(`/staff/students/${id}/live-class`, data);

export default {
  getStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
  getAvailablePlans,
  assignPlanToStudent,
  updateStudentServiceLimits,
  assignProductToStudent,
  removeAssignedProduct,
  recordLiveClass,
};
