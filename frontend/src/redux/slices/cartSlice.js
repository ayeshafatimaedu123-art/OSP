import { createSlice } from '@reduxjs/toolkit';
import toast from 'react-hot-toast';

const loadCart = () => { try { return JSON.parse(localStorage.getItem('cart')) || []; } catch { return []; } };
const saveCart = (items) => { localStorage.setItem('cart', JSON.stringify(items)); };

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: loadCart(), shippingAddress: null },
  reducers: {
    addToCart(state, action) {
      const item = action.payload;
      const existing = state.items.find((i) => i.product === item.product);
      if (existing) { existing.quantity = Math.min(existing.quantity + (item.quantity || 1), item.stock); toast.success('Cart updated'); }
      else { state.items.push({ ...item, quantity: item.quantity || 1 }); toast.success('Added to cart'); }
      saveCart(state.items);
    },
    removeFromCart(state, action) { state.items = state.items.filter((i) => i.product !== action.payload); saveCart(state.items); toast.success('Removed from cart'); },
    updateQuantity(state, action) {
      const { product, quantity } = action.payload;
      const item = state.items.find((i) => i.product === product);
      if (item) { if (quantity <= 0) state.items = state.items.filter((i) => i.product !== product); else item.quantity = Math.min(quantity, item.stock); saveCart(state.items); }
    },
    clearCart(state) { state.items = []; localStorage.removeItem('cart'); },
    setShippingAddress(state, action) { state.shippingAddress = action.payload; },
  },
});

export const { addToCart, removeFromCart, updateQuantity, clearCart, setShippingAddress } = cartSlice.actions;
export const selectCartTotal = (state) => state.cart.items.reduce((acc, i) => acc + i.price * i.quantity, 0);
export const selectCartCount = (state) => state.cart.items.reduce((acc, i) => acc + i.quantity, 0);
export default cartSlice.reducer;
