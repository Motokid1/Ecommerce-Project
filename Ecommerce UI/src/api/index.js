// src/api/index.js  – one import covers everything
import api from './client'

// ── Users ─────────────────────────────────────────────────────
export const usersApi = {
  list:   (params) => api.get('/users', { params }),
  get:    (id)     => api.get(`/users/${id}`),
  create: (data)   => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  remove: (id)     => api.delete(`/users/${id}`),
  login:  (data)   => api.post('/users/login', data),
}

// ── Products ──────────────────────────────────────────────────
export const productsApi = {
  list:       (params) => api.get('/products', { params }),
  get:        (id)     => api.get(`/products/${id}`),
  create:     (data)   => api.post('/products', data),
  update:     (id, data) => api.patch(`/products/${id}`, data),
  remove:     (id)     => api.delete(`/products/${id}`),
  categories: ()       => api.get('/products/categories/all'),
}

// ── Orders ────────────────────────────────────────────────────
export const ordersApi = {
  list:         (params)        => api.get('/orders', { params }),
  get:          (id)            => api.get(`/orders/${id}`),
  create:       (data)          => api.post('/orders', data),
  updateStatus: (id, status)    => api.patch(`/orders/${id}/status`, { status }),
  cancel:       (id)            => api.delete(`/orders/${id}`),
}

// ── Payments ──────────────────────────────────────────────────
export const paymentsApi = {
  list:    ()     => api.get('/payments'),
  process: (data) => api.post('/payments', data),
  refund:  (id)   => api.post(`/payments/${id}/refund`),
}
