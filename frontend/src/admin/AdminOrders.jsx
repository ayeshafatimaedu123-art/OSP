import { useEffect, useState } from 'react';
import api from '../utils/api';
import { formatDate, formatPrice, getStatusColor } from '../utils/helpers';
import Spinner from '../components/ui/Spinner';
import Modal from '../components/ui/Modal';
import Pagination from '../components/ui/Pagination';
import toast from 'react-hot-toast';

const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [updating, setUpdating] = useState(false);

  const load = async (p = page, status = statusFilter) => {
    setLoading(true);
    try { const params = { page: p, limit: 15 }; if (status) params.status = status; const { data } = await api.get('/admin/orders', { params }); setOrders(data.orders); setPagination(data.pagination); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [page]);

  const openUpdate = (order) => { setSelectedOrder(order); setNewStatus(order.orderStatus); };

  const handleUpdateStatus = async () => {
    setUpdating(true);
    try { await api.put(`/admin/orders/${selectedOrder._id}`, { orderStatus: newStatus }); toast.success('Order status updated'); setSelectedOrder(null); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Update failed'); }
    finally { setUpdating(false); }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between"><div><h1 className="text-xl font-display font-bold text-dark-50">Orders</h1><p className="text-dark-400 text-sm">{pagination?.total || 0} total orders</p></div></div>
      <div className="card p-4 flex flex-wrap gap-2">{['', ...ORDER_STATUSES].map((s) => (<button key={s || 'all'} onClick={() => { setStatusFilter(s); setPage(1); load(1, s); }} className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${statusFilter === s ? 'bg-primary-500 text-white' : 'bg-dark-700 text-dark-300 hover:text-white hover:bg-dark-600'}`}>{s ? s.charAt(0).toUpperCase() + s.slice(1) : 'All'}</button>))}</div>
      <div className="card overflow-hidden">
        {loading ? (<div className="flex justify-center py-16"><Spinner size="lg" /></div>) : (
          <div className="overflow-x-auto"><table className="w-full"><thead><tr className="border-b border-dark-700 bg-dark-700/30"><th className="text-left text-xs text-dark-500 uppercase tracking-wider px-4 py-3">Order ID</th><th className="text-left text-xs text-dark-500 uppercase tracking-wider px-4 py-3">Customer</th><th className="text-left text-xs text-dark-500 uppercase tracking-wider px-4 py-3">Date</th><th className="text-left text-xs text-dark-500 uppercase tracking-wider px-4 py-3">Total</th><th className="text-left text-xs text-dark-500 uppercase tracking-wider px-4 py-3">Payment</th><th className="text-left text-xs text-dark-500 uppercase tracking-wider px-4 py-3">Status</th><th className="text-left text-xs text-dark-500 uppercase tracking-wider px-4 py-3">Actions</th></tr></thead><tbody className="divide-y divide-dark-800">{orders.map((o) => (<tr key={o._id} className="hover:bg-dark-700/20 transition-colors"><td className="px-4 py-3 text-dark-400 font-mono text-xs">{o._id.slice(-8)}</td><td className="px-4 py-3"><p className="text-dark-200 text-sm">{o.user?.name}</p><p className="text-dark-500 text-xs">{o.user?.email}</p></td><td className="px-4 py-3 text-dark-400 text-sm">{formatDate(o.createdAt)}</td><td className="px-4 py-3 text-dark-200 font-medium text-sm">{formatPrice(o.totalPrice)}</td><td className="px-4 py-3"><span className={getStatusColor(o.paymentStatus)}>{o.paymentStatus}</span></td><td className="px-4 py-3"><span className={getStatusColor(o.orderStatus)}>{o.orderStatus}</span></td><td className="px-4 py-3"><button onClick={() => openUpdate(o)} className="text-primary-400 hover:text-primary-300 text-sm transition-colors">Update</button></td></tr>))}{orders.length === 0 && (<tr><td colSpan={7} className="px-4 py-8 text-center text-dark-500">No orders found</td></tr>)}</tbody></table></div>
        )}
        <div className="p-4 border-t border-dark-800"><Pagination pagination={pagination} onPageChange={setPage} /></div>
      </div>
      <Modal open={!!selectedOrder} onClose={() => setSelectedOrder(null)} title="Update Order Status">
        {selectedOrder && (<div className="space-y-4"><div className="bg-dark-700 rounded-lg p-3 space-y-1 text-sm"><p className="text-dark-200 font-mono">{selectedOrder._id}</p><p className="text-dark-400">{selectedOrder.user?.name} — {formatPrice(selectedOrder.totalPrice)}</p></div><div><label className="text-sm text-dark-400 mb-2 block">New Status</label><select className="input-field" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>{ORDER_STATUSES.map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}</select></div><div className="flex gap-3"><button onClick={handleUpdateStatus} disabled={updating} className="btn-primary flex-1">{updating ? 'Updating...' : 'Update Status'}</button><button onClick={() => setSelectedOrder(null)} className="btn-secondary flex-1">Cancel</button></div></div>)}
      </Modal>
    </div>
  );
}
