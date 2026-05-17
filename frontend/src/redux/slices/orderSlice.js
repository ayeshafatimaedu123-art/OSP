import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export const createOrder = createAsyncThunk('orders/create', async (data, { rejectWithValue }) => {
  try { const res = await api.post('/orders', data); return res.data.order; }
  catch (err) { return rejectWithValue(err.response?.data?.message || 'Order failed'); }
});

export const fetchMyOrders = createAsyncThunk('orders/fetchMy', async () => { const res = await api.get('/orders/my'); return res.data.orders; });
export const fetchOrderById = createAsyncThunk('orders/fetchById', async (id) => { const res = await api.get(`/orders/${id}`); return res.data.order; });

export const cancelOrder = createAsyncThunk('orders/cancel', async (id, { rejectWithValue }) => {
  try { const res = await api.put(`/orders/${id}/cancel`); return res.data.order; }
  catch (err) { return rejectWithValue(err.response?.data?.message); }
});

const orderSlice = createSlice({
  name: 'orders',
  initialState: { items: [], current: null, loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.pending, (s) => { s.loading = true; })
      .addCase(createOrder.fulfilled, (s, a) => { s.loading = false; s.current = a.payload; })
      .addCase(createOrder.rejected, (s, a) => { s.loading = false; toast.error(a.payload); })
      .addCase(fetchMyOrders.fulfilled, (s, a) => { s.items = a.payload; })
      .addCase(fetchOrderById.fulfilled, (s, a) => { s.current = a.payload; })
      .addCase(cancelOrder.fulfilled, (s, a) => {
        toast.success('Order cancelled');
        const idx = s.items.findIndex((o) => o._id === a.payload._id);
        if (idx !== -1) s.items[idx] = a.payload;
        if (s.current?._id === a.payload._id) s.current = a.payload;
      })
      .addCase(cancelOrder.rejected, (s, a) => { toast.error(a.payload); });
  },
});

export default orderSlice.reducer;
