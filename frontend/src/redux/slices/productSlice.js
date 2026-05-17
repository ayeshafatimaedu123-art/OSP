import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

export const fetchProducts = createAsyncThunk('products/fetchAll', async (params) => {
  const res = await api.get('/products', { params });
  try { console.debug('fetchProducts', { params, data: res.data }); } catch {}
  return res.data;
});
export const fetchProductById = createAsyncThunk('products/fetchById', async (id) => { const res = await api.get(`/products/${id}`); return res.data.product; });
export const fetchFeatured = createAsyncThunk('products/fetchFeatured', async () => { const res = await api.get('/products/featured'); return res.data.products; });
export const fetchTopProducts = createAsyncThunk('products/fetchTop', async () => { const res = await api.get('/products', { params: { page: 1, limit: 8, sort: 'popular' } }); return res.data.products; });
export const fetchCategories = createAsyncThunk('products/fetchCategories', async () => { const res = await api.get('/categories'); return res.data.categories; });

const productSlice = createSlice({
  name: 'products',
  initialState: { items: [], featured: [], top: [], categories: [], current: null, pagination: null, loading: false, error: null },
  reducers: { clearCurrent(state) { state.current = null; } },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(fetchProducts.fulfilled, (s, a) => { s.loading = false; s.items = a.payload.products; s.pagination = a.payload.pagination; })
      .addCase(fetchProducts.rejected, (s, a) => { s.loading = false; s.error = a.error.message; })
      .addCase(fetchProductById.pending, (s) => { s.loading = true; })
      .addCase(fetchProductById.fulfilled, (s, a) => { s.loading = false; s.current = a.payload; })
      .addCase(fetchProductById.rejected, (s) => { s.loading = false; })
      .addCase(fetchFeatured.fulfilled, (s, a) => { s.featured = Array.isArray(a.payload) ? a.payload : []; })
      .addCase(fetchTopProducts.fulfilled, (s, a) => { s.top = Array.isArray(a.payload) ? a.payload : []; })
      .addCase(fetchCategories.fulfilled, (s, a) => { s.categories = Array.isArray(a.payload) ? a.payload : []; });
  },
});

export const { clearCurrent } = productSlice.actions;
export default productSlice.reducer;
