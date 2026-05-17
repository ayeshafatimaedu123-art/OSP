import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export const register = createAsyncThunk('auth/register', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/auth/register', data);
    localStorage.setItem('token', res.data.token);
    return res.data;
  } catch (err) { return rejectWithValue(err.response?.data?.message || 'Registration failed'); }
});

export const login = createAsyncThunk('auth/login', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/auth/login', data);
    localStorage.setItem('token', res.data.token);
    return res.data;
  } catch (err) { return rejectWithValue(err.response?.data?.message || 'Login failed'); }
});

export const getProfile = createAsyncThunk('auth/getProfile', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/auth/profile');
    return res.data;
  } catch (err) { return rejectWithValue(err.response?.data?.message); }
});

export const updateProfile = createAsyncThunk('auth/updateProfile', async (data, { rejectWithValue }) => {
  try {
    const res = await api.put('/auth/profile', data);
    return res.data;
  } catch (err) { return rejectWithValue(err.response?.data?.message); }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, token: localStorage.getItem('token'), loading: false, initialized: false },
  reducers: {
    logout(state) { state.user = null; state.token = null; localStorage.removeItem('token'); },
    setInitialized(state) { state.initialized = true; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(register.pending, (s) => { s.loading = true; })
      .addCase(register.fulfilled, (s, a) => { s.loading = false; s.user = a.payload.user; s.token = a.payload.token; s.initialized = true; toast.success('Welcome!'); })
      .addCase(register.rejected, (s, a) => { s.loading = false; toast.error(a.payload); })
      .addCase(login.pending, (s) => { s.loading = true; })
      .addCase(login.fulfilled, (s, a) => { s.loading = false; s.user = a.payload.user; s.token = a.payload.token; s.initialized = true; toast.success(`Welcome back, ${a.payload.user.name}!`); })
      .addCase(login.rejected, (s, a) => { s.loading = false; toast.error(a.payload); })
      .addCase(getProfile.fulfilled, (s, a) => { s.user = a.payload.user; s.initialized = true; })
      .addCase(getProfile.rejected, (s) => { s.initialized = true; s.token = null; localStorage.removeItem('token'); })
      .addCase(updateProfile.fulfilled, (s, a) => { s.user = a.payload.user; toast.success('Profile updated'); })
      .addCase(updateProfile.rejected, (s, a) => { toast.error(a.payload); });
  },
});

export const { logout, setInitialized } = authSlice.actions;
export default authSlice.reducer;
