import api from './api';

export const departmentService = {
  getAll: async () => {
    const { data } = await api.get('/departments');
    return data.data;
  },

  create: async (payload) => {
    const { data } = await api.post('/departments', payload);
    return data.data;
  },

  update: async (id, payload) => {
    const { data } = await api.patch(`/departments/${id}`, payload);
    return data.data;
  },

  remove: async (id) => {
    const { data } = await api.delete(`/departments/${id}`);
    return data;
  },
};
