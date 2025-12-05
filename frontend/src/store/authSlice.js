import { createSlice } from '@reduxjs/toolkit';
import authService from '../services/authService';

const initialState = {
  user: authService.getCurrentUser(),
  tenant: authService.getCurrentTenant(),
  token: authService.getToken(),
  isAuthenticated: authService.isAuthenticated(),
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      const { user, tenant, token } = action.payload;
      state.user = user;
      state.tenant = tenant;
      state.token = token;
      state.isAuthenticated = true;
    },
    logout: (state) => {
      state.user = null;
      state.tenant = null;
      state.token = null;
      state.isAuthenticated = false;
      authService.logout();
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
