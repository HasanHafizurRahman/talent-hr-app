import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://118.179.144.13:8003/hrm-service/';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach the bearer token to outgoing requests
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await SecureStore.getItemAsync('authToken');
      if (token && !config.url?.includes('/auth/login')) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      console.error('Failed to retrieve authToken from SecureStore', e);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle token expiration and 403 Forbidden scenarios
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 403) {
      try {
        await SecureStore.deleteItemAsync('authToken');
        // If the store is imported, we can dispatch logout to reset the state
        const { store } = require('../store/store');
        const { logout } = require('../store/authSlice');
        if (store && logout) {
          store.dispatch(logout());
        }
      } catch (e) {
        console.error('Failed to handle 403 token clearance', e);
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
