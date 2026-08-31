import { createSlice } from '@reduxjs/toolkit';
import * as SecureStore from 'expo-secure-store';
import { parseJwt } from '../utils/jwt';

const initialState = {
  user: null,
  token: null,
  isLoading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    login(state, action) {
      const token = action.payload.token;
      state.token = token;
      state.user = action.payload.user || parseJwt(token);
    },
    logout(state) {
      state.token = null;
      state.user = null;
      // Perform async side effect for token removal
      SecureStore.deleteItemAsync('authToken').catch((err) =>
        console.error('Failed to delete token on logout', err)
      );
    },
    setAuth(state, action) {
      const { token } = action.payload;
      state.token = token;
      state.user = action.payload.user || parseJwt(token);
      // Perform async side effect for token storage
      SecureStore.setItemAsync('authToken', token).catch((err) =>
        console.error('Failed to save token on setAuth', err)
      );
    },
    setLoading(state, action) {
      state.isLoading = action.payload;
    },
    setError(state, action) {
      state.error = action.payload;
    },
  },
});

export const { login, logout, setAuth, setLoading, setError } = authSlice.actions;
export default authSlice.reducer;
