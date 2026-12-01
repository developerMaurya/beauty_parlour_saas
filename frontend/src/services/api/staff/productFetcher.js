import client from './staffAxiosClient.js';

export const getProducts = (params) => client.get('/staff/products', { params });
export const getProduct = (id) => client.get(`/staff/products/${id}`);
export const createProduct = (data) => client.post('/staff/products', data);
export const updateProduct = (id, data) => client.patch(`/staff/products/${id}`, data);
export const deleteProduct = (id) => client.delete(`/staff/products/${id}`);

export const getPosBills = (params) => client.get('/staff/pos-bills', { params });
export const createPosBill = (data) => client.post('/staff/pos-bills', data);
export const getPosBill = (id) => client.get(`/staff/pos-bills/${id}`);

export default {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getPosBills,
  createPosBill,
  getPosBill,
};
