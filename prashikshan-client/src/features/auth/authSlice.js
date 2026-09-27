import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: null, // { id, name, email, role, collegeId?, companyId? }
  accessToken: localStorage.getItem('accessToken') || null,
  isAuthenticated: !!localStorage.getItem('accessToken'),
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action) {
      const payload = action.payload?.data && typeof action.payload.data === 'object'
        ? action.payload.data
        : action.payload;

      const { user, accessToken, refreshToken } = payload || {};

      if (!accessToken) {
        return;
      }

      state.user = user;
      state.accessToken = accessToken;
      state.isAuthenticated = true;
      localStorage.setItem('accessToken', accessToken);
      if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
    },
    logout(state) {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
