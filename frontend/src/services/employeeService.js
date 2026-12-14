import api from './api';

export const employeeService = {
  getAll: async (params = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
    );
    const { data } = await api.get('/employees', { params: cleanParams });
    return data.data;
  },

  getById: async (id) => {
    const { data } = await api.get(`/employees/${id}`);
    return data.data;
  },

  getMyProfile: async () => {
    const { data } = await api.get('/employees/me');
    return data.data;
  },

  updateMyProfile: async (formData) => {
    const { data } = await api.patch('/employees/me', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },

  create: async (formData) => {
    const { data } = await api.post('/employees', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },

  update: async (id, formData) => {
    const { data } = await api.patch(`/employees/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },

  toggleStatus: async (id, status) => {
    const { data } = await api.patch(`/employees/${id}/status`, { status });
    return data.data;
  },

  remove: async (id) => {
    const { data } = await api.delete(`/employees/${id}`);
    return data;
  },

  exportCsv: async (params = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
    );
    const response = await api.get('/employees/export', {
      params: cleanParams,
      responseType: 'blob',
    });
    return response.data;
  },
};
