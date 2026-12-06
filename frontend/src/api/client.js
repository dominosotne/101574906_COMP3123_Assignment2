import axios from 'axios';

export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');
const TOKEN_KEY = 'ems_token';
const USER_KEY = 'ems_user';

export const session = {
  token: () => localStorage.getItem(TOKEN_KEY),
  user: () => {
    try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; }
  },
  save: (token, user) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  clear: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
};

const api = axios.create({baseURL: `${API_URL}/api/v1`, timeout: 15000});

// Attach the JWT as a Bearer token on every request.
api.interceptors.request.use(config => {
  const token = session.token();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let unauthorizedHandler = () => {};
export const setUnauthorizedHandler = handler => { unauthorizedHandler = handler; };

// An expired or invalid token anywhere ends the session and sends the user to /login.
api.interceptors.response.use(
  response => response,
  error => {
    const isAuthCall = error.config?.url?.startsWith('/user/');
    if (error.response?.status === 401 && !isAuthCall && session.token()) {
      session.clear();
      unauthorizedHandler();
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: ({identifier, password}) => {
    const key = identifier.includes('@') ? 'email' : 'username';
    return api.post('/user/login', {[key]: identifier.trim(), password}).then(r => r.data.data);
  },
  signup: body => api.post('/user/signup', body).then(r => r.data.data)
};

export const employeeApi = {
  list: () => api.get('/emp/employees').then(r => r.data.data),
  search: params => api.get('/emp/employees/search', {params}).then(r => r.data.data),
  get: id => api.get(`/emp/employees/${encodeURIComponent(id)}`).then(r => r.data.data),
  create: formData => api.post('/emp/employees', formData).then(r => r.data.data),
  update: (id, formData) => api.put(`/emp/employees/${encodeURIComponent(id)}`, formData).then(r => r.data.data),
  remove: id => api.delete('/emp/employees', {params: {eid: id}})
};

export const pictureUrl = path => (path ? (/^https?:\/\//.test(path) ? path : `${API_URL}${path}`) : null);

export default api;
