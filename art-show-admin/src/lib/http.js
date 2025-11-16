import axios from 'axios';
import { authToken } from './authToken';

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

async function withRetry(fn, retries = 2) {
  try {
    return await fn();
  } catch (err) {
    const status = err?.response?.status;
    const retryable = !status || (status >= 500 && status < 600);
    if (!retryable || retries <= 0) throw err;
    await new Promise((r) => setTimeout(r, 300 * Math.pow(2, 2 - retries)));
    return withRetry(fn, retries - 1);
  }
}

let isRefreshing = false;
let refreshQueue = [];

function subscribeTokenRefresh(cb) {
  refreshQueue.push(cb);
}
function onRefreshed() {
  refreshQueue.forEach((cb) => cb());
  refreshQueue = [];
}

export const http = axios.create({
  baseURL: BASE_URL,
  timeout: 20000,
});

http.interceptors.request.use((config) => {
  const token = authToken.get();
  if (token && !config.headers?.Authorization) {
    config.headers = { ...config.headers, Authorization: `Bearer ${token}` };
  }
  return config;
});

http.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config || {};
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;

      if (!isRefreshing) {
        isRefreshing = true;
        try {
          // ⬇️ Replace this with your own refresh endpoint
          const resp = await axios.post(`${BASE_URL}/auth/refresh`, null, {
            withCredentials: true,
          });
          const newToken = resp.data?.accessToken;
          if (newToken) authToken.set(newToken);
          onRefreshed();
          return http(original);
        } catch (e) {
          authToken.clear();
          return Promise.reject(e);
        } finally {
          isRefreshing = false;
        }
      }

      return new Promise((resolve) => {
        subscribeTokenRefresh(() => resolve(http(original)));
      });
    }

    return Promise.reject(error);
  }
);

export async function request(config) {
  return withRetry(async () => {
    const res = await http.request(config);
    return res.data;
  });
}
