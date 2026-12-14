import api from './api';

export const designationService = {
  getAll: async (departmentId) => {
    const params = departmentId ? { departmentId } : {};
    const { data } = await api.get('/designations', { params });
    return data.data;
  },

  create: async (payload) => {
    const { data } = await api.post('/designations', payload);
    return data.data;
  },

  update: async (id, payload) => {
    const { data } = await api.patch(`/designations/${id}`, payload);
    return data.data;
  },

  remove: async (id) => {
    const { data } = await api.delete(`/designations/${id}`);
    return data;
  },
};
