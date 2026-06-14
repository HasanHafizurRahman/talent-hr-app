import apiClient from './apiClient';

export const loginApi = async (username, password) => {
  const { data } = await apiClient.post('/auth/login', { username, password });
  return data; // returns { success: boolean, message: string (token), ... }
};

export const logoutApi = async () => {
  await apiClient.post('/api/system/logout');
};
