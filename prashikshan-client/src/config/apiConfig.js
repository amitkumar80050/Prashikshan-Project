const rawBase =
  import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || '/api/v1';

export const API_BASE_URL = rawBase.replace(/\/+$/, '');

export const SOCKET_BASE_URL = API_BASE_URL.startsWith('http')
  ? API_BASE_URL.replace(/\/api\/v1$/, '')
  : '/';

export function apiUrl(path = '') {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${clean}`;
}
