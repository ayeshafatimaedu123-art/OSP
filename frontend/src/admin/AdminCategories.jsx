import { useEffect, useState } from 'react';
import api from '../utils/api';
import { formatDate } from '../utils/helpers';
import Spinner from '../components/ui/Spinner';
import Modal from '../components/ui/Modal';
import toast from 'react-hot-toast';
import { useDispatch } from 'react-redux';
import { fetchCategories } from '../redux/slices/productSlice';

export default function AdminCategories() {
  const dispatch = useDispatch();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editCat, setEditCat] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const [saving, setSaving] = useState(false);

  const load = async () => { setLoading(true); try { const { data } = await api.get('/admin/categories'); setCategories(data.categories); } finally { setLoading(false); } };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditCat(null); setForm({ name: '', description: '' }); setModalOpen(true); };
  const openEdit = (cat) => { setEditCat(cat); setForm({ name: cat.name, description: cat.description || '' }); setModalOpen(true); };

  const handleSave = async () => {
    if (!form.name.trim()) { toast.error('Name is required'); return; }
    setSaving(true);
    try {
      if (editCat) { await api.put(`/admin/categories/${editCat._id}`, form); toast.success('Category updated'); }
      else { await api.post('/admin/categories', form); toast.success('Category created'); }
      setModalOpen(false);
      await load();
      dispatch(fetchCategories());
    }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/admin/categories/${deleteId}`);
      toast.success('Category deleted');
      setDeleteId(null);
      await load();
      dispatch(fetchCategories());
    }
    catch (err) { toast.error(err.response?.data?.message || 'Delete failed'); }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between"><div><h1 className="text-xl font-display font-bold text-dark-50">Categories</h1><p className="text-dark-400 text-sm">{categories.length} categories</p></div><button onClick={openCreate} className="btn-primary text-sm">+ New Category</button></div>
      {loading ? (<div className="flex justify-center py-16"><Spinner size="lg" /></div>) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <div key={cat._id} className="card p-5 hover:border-dark-600 transition-all">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center"><svg className="w-5 h-5 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg></div>
                <div className="flex gap-2"><button onClick={() => openEdit(cat)} className="text-primary-400 hover:text-primary-300 text-sm transition-colors">Edit</button><button onClick={() => setDeleteId(cat._id)} className="text-error-400 hover:text-error-300 text-sm transition-colors">Delete</button></div>
              </div>
              <h3 className="text-dark-100 font-semibold mb-1">{cat.name}</h3>
              <p className="text-dark-400 text-xs mb-2 font-mono">/{cat.slug}</p>
              {cat.description && <p className="text-dark-400 text-sm line-clamp-2">{cat.description}</p>}
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-dark-700"><span className={cat.isActive ? 'badge-success' : 'badge-error'}>{cat.isActive ? 'Active' : 'Inactive'}</span><span className="text-dark-500 text-xs">{formatDate(cat.createdAt)}</span></div>
            </div>
          ))}
          {categories.length === 0 && <div className="col-span-3 text-center py-16 text-dark-500">No categories yet</div>}
        </div>
      )}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editCat ? 'Edit Category' : 'New Category'}>
        <div className="space-y-4">
          <div><label className="text-sm text-dark-400 mb-2 block">Name *</label><input className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
          <div><label className="text-sm text-dark-400 mb-2 block">Description</label><textarea className="input-field min-h-[80px] resize-none" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="flex gap-3"><button onClick={handleSave} disabled={saving} className="btn-primary flex-1">{saving ? 'Saving...' : editCat ? 'Update' : 'Create'}</button><button onClick={() => setModalOpen(false)} className="btn-secondary flex-1">Cancel</button></div>
        </div>
      </Modal>
      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Confirm Delete">
        <p className="text-dark-300 mb-5">Delete this category? Products in it may be affected.</p>
        <div className="flex gap-3"><button onClick={handleDelete} className="btn-danger flex-1">Delete</button><button onClick={() => setDeleteId(null)} className="btn-secondary flex-1">Cancel</button></div>
      </Modal>
    </div>
  );
}
