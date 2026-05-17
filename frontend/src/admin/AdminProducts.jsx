import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { formatPrice, formatDate } from '../utils/helpers';
import Spinner from '../components/ui/Spinner';
import Modal from '../components/ui/Modal';
import Pagination from '../components/ui/Pagination';
import toast from 'react-hot-toast';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);
  const [deleteId, setDeleteId] = useState(null);
  const navigate = useNavigate();

  const load = async (p = page, kw = keyword) => {
    setLoading(true);
    try { const params = { page: p, limit: 15 }; if (kw) params.keyword = kw; const { data } = await api.get('/admin/products', { params }); setProducts(data.products); setPagination(data.pagination); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [page]);

  const handleSearch = (e) => { e.preventDefault(); setPage(1); load(1, keyword); };

  const handleDelete = async () => {
    try { await api.delete(`/admin/products/${deleteId}`); toast.success('Product deleted'); setDeleteId(null); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Delete failed'); }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div><h1 className="text-xl font-display font-bold text-dark-50">Products</h1><p className="text-dark-400 text-sm">{pagination?.total || 0} total products</p></div>
        <Link to="/admin/products/new" className="btn-primary text-sm">+ New Product</Link>
      </div>
      <div className="card p-4"><form onSubmit={handleSearch} className="flex gap-3"><input type="text" className="input-field flex-1 text-sm" placeholder="Search products..." value={keyword} onChange={(e) => setKeyword(e.target.value)} /><button type="submit" className="btn-primary text-sm px-4">Search</button><button type="button" onClick={() => { setKeyword(''); load(1, ''); }} className="btn-secondary text-sm px-4">Clear</button></form></div>
      <div className="card overflow-hidden">
        {loading ? (<div className="flex justify-center py-16"><Spinner size="lg" /></div>) : (
          <div className="overflow-x-auto"><table className="w-full"><thead><tr className="border-b border-dark-700 bg-dark-700/30"><th className="text-left text-xs text-dark-500 uppercase tracking-wider px-4 py-3">Product</th><th className="text-left text-xs text-dark-500 uppercase tracking-wider px-4 py-3">Category</th><th className="text-left text-xs text-dark-500 uppercase tracking-wider px-4 py-3">Price</th><th className="text-left text-xs text-dark-500 uppercase tracking-wider px-4 py-3">Stock</th><th className="text-left text-xs text-dark-500 uppercase tracking-wider px-4 py-3">Actions</th></tr></thead><tbody className="divide-y divide-dark-800">{products.map((p) => (<tr key={p._id} className="hover:bg-dark-700/20 transition-colors"><td className="px-4 py-3"><div className="flex items-center gap-3"><img src={p.images[0] || 'https://images.pexels.com/photos/3944405/pexels-photo-3944405.jpeg?auto=compress&cs=tinysrgb&w=100'} alt={p.title} className="w-10 h-10 rounded-lg object-cover bg-dark-700" /><div className="min-w-0"><p className="text-dark-200 text-sm font-medium truncate max-w-[180px]">{p.title}</p><p className="text-dark-500 text-xs">{formatDate(p.createdAt)}</p></div></div></td><td className="px-4 py-3 text-dark-300 text-sm">{p.category?.name}</td><td className="px-4 py-3"><div><p className="text-dark-200 text-sm font-medium">{formatPrice(p.discountPrice || p.price)}</p>{p.discountPrice > 0 && <p className="text-dark-500 text-xs line-through">{formatPrice(p.price)}</p>}</div></td><td className="px-4 py-3"><span className={`text-sm font-medium ${p.stock > 10 ? 'text-success-400' : p.stock > 0 ? 'text-warning-400' : 'text-error-400'}`}>{p.stock}</span></td><td className="px-4 py-3"><div className="flex items-center gap-2"><Link to={`/admin/products/${p._id}/edit`} className="text-primary-400 hover:text-primary-300 text-sm transition-colors">Edit</Link><button onClick={() => setDeleteId(p._id)} className="text-error-400 hover:text-error-300 text-sm transition-colors">Delete</button></div></td></tr>))}{products.length === 0 && (<tr><td colSpan={5} className="px-4 py-8 text-center text-dark-500">No products found</td></tr>)}</tbody></table></div>
        )}
        <div className="p-4 border-t border-dark-800"><Pagination pagination={pagination} onPageChange={setPage} /></div>
      </div>
      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Confirm Delete">
        <p className="text-dark-300 mb-5">Are you sure you want to delete this product? This cannot be undone.</p>
        <div className="flex gap-3"><button onClick={handleDelete} className="btn-danger flex-1">Delete</button><button onClick={() => setDeleteId(null)} className="btn-secondary flex-1">Cancel</button></div>
      </Modal>
    </div>
  );
}
