import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';
import Spinner from '../components/ui/Spinner';

export default function AdminProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEdit);
  const [images, setImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', price: '', discountPrice: '', category: '', stock: '', brand: '', tags: '', isFeatured: false, isActive: true });

  useEffect(() => {
    api.get('/admin/categories').then((res) => setCategories(res.data.categories));
    if (isEdit) { api.get(`/products/${id}`).then((res) => { const p = res.data.product; setForm({ title: p.title, description: p.description, price: p.price, discountPrice: p.discountPrice || '', category: p.category?._id || '', stock: p.stock, brand: p.brand || '', tags: p.tags?.join(', ') || '', isFeatured: p.isFeatured, isActive: p.isActive }); setExistingImages(p.images || []); setFetchLoading(false); }); }
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (form.tags) fd.set('tags', JSON.stringify(form.tags.split(',').map((t) => t.trim()).filter(Boolean)));
      images.forEach((img) => fd.append('images', img));
      if (isEdit) { await api.put(`/admin/products/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }); toast.success('Product updated'); }
      else { await api.post('/admin/products', fd, { headers: { 'Content-Type': 'multipart/form-data' } }); toast.success('Product created'); }
      navigate('/admin/products');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save product'); }
    finally { setLoading(false); }
  };

  if (fetchLoading) return <div className="flex justify-center py-24"><Spinner size="lg" /></div>;

  return (
    <div className="max-w-3xl animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/admin/products')} className="text-dark-400 hover:text-white transition-colors"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg></button>
        <h1 className="text-xl font-display font-bold text-dark-50">{isEdit ? 'Edit Product' : 'New Product'}</h1>
      </div>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="card p-5 space-y-4">
          <h2 className="font-semibold text-dark-200 text-sm uppercase tracking-wide">Basic Info</h2>
          <div><label className="text-sm text-dark-400 mb-1.5 block">Title *</label><input className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
          <div><label className="text-sm text-dark-400 mb-1.5 block">Description *</label><textarea className="input-field min-h-[120px] resize-y" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-sm text-dark-400 mb-1.5 block">Category *</label><select className="input-field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required><option value="">Select category</option>{categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select></div>
            <div><label className="text-sm text-dark-400 mb-1.5 block">Brand</label><input className="input-field" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} /></div>
          </div>
        </div>
        <div className="card p-5 space-y-4">
          <h2 className="font-semibold text-dark-200 text-sm uppercase tracking-wide">Pricing & Inventory</h2>
          <div className="grid grid-cols-3 gap-4">
            <div><label className="text-sm text-dark-400 mb-1.5 block">Price ($) *</label><input type="number" step="0.01" className="input-field" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required min="0" /></div>
            <div><label className="text-sm text-dark-400 mb-1.5 block">Discount Price ($)</label><input type="number" step="0.01" className="input-field" value={form.discountPrice} onChange={(e) => setForm({ ...form, discountPrice: e.target.value })} min="0" /></div>
            <div><label className="text-sm text-dark-400 mb-1.5 block">Stock *</label><input type="number" className="input-field" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required min="0" /></div>
          </div>
        </div>
        <div className="card p-5 space-y-4">
          <h2 className="font-semibold text-dark-200 text-sm uppercase tracking-wide">Images</h2>
          {existingImages.length > 0 && <div><p className="text-dark-400 text-xs mb-2">Existing Images</p><div className="flex gap-3 flex-wrap">{existingImages.map((img, i) => <img key={i} src={img} alt="" className="w-16 h-16 rounded-lg object-cover border border-dark-600" />)}</div></div>}
          <div><label className="text-sm text-dark-400 mb-1.5 block">Upload Images (max 5)</label><input type="file" multiple accept="image/*" onChange={(e) => setImages(Array.from(e.target.files).slice(0, 5))} className="block w-full text-dark-400 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:bg-dark-700 file:text-dark-200 hover:file:bg-dark-600 cursor-pointer" /></div>
          {images.length > 0 && <div className="flex gap-3 flex-wrap">{images.map((f, i) => <img key={i} src={URL.createObjectURL(f)} alt="" className="w-16 h-16 rounded-lg object-cover border border-primary-500/50" />)}</div>}
        </div>
        <div className="card p-5 space-y-4">
          <h2 className="font-semibold text-dark-200 text-sm uppercase tracking-wide">Additional</h2>
          <div><label className="text-sm text-dark-400 mb-1.5 block">Tags (comma-separated)</label><input className="input-field" placeholder="electronics, sale, new" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} /></div>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} className="w-4 h-4 rounded border-dark-600 bg-dark-700 text-primary-500 focus:ring-primary-500" /><span className="text-dark-300 text-sm">Featured Product</span></label>
            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="w-4 h-4 rounded border-dark-600 bg-dark-700 text-primary-500 focus:ring-primary-500" /><span className="text-dark-300 text-sm">Active</span></label>
          </div>
        </div>
        <div className="flex gap-3">
          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">{loading ? <><div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white" />Saving...</> : isEdit ? 'Update Product' : 'Create Product'}</button>
          <button type="button" onClick={() => navigate('/admin/products')} className="btn-secondary">Cancel</button>
        </div>
      </form>
    </div>
  );
}
