import { useEffect, useState } from 'react';
import api from '../utils/api';
import { formatDate, getStatusColor } from '../utils/helpers';
import Spinner from '../components/ui/Spinner';
import Modal from '../components/ui/Modal';
import Pagination from '../components/ui/Pagination';
import toast from 'react-hot-toast';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);
  const [deleteId, setDeleteId] = useState(null);
  const [editUser, setEditUser] = useState(null);
  const [editRole, setEditRole] = useState('');

  const load = async (p = page, kw = keyword) => {
    setError('');
    setLoading(true);
    try {
      const params = { page: p, limit: 15 };
      if (kw) params.keyword = kw;
      const { data } = await api.get('/admin/users', { params });
      setUsers(data.users);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load users');
      console.error('Admin users load failed', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [page]);

  const handleSearch = (e) => { e.preventDefault(); setPage(1); load(1, keyword); };

  const handleToggleStatus = async (userId) => { try { await api.put(`/admin/users/${userId}/toggle-status`); toast.success('Status updated'); load(); } catch { toast.error('Failed'); } };

  const handleRoleUpdate = async () => {
    try { await api.put(`/admin/users/${editUser._id}`, { role: editRole, name: editUser.name, email: editUser.email, status: editUser.status }); toast.success('Role updated'); setEditUser(null); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Update failed'); }
  };

  const handleDelete = async () => {
    try { await api.delete(`/admin/users/${deleteId}`); toast.success('User deleted'); setDeleteId(null); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Delete failed'); }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between"><div><h1 className="text-xl font-display font-bold text-dark-50">Users</h1><p className="text-dark-400 text-sm">{pagination?.total || 0} registered users</p></div></div>
      <div className="card p-4"><form onSubmit={handleSearch} className="flex gap-3"><input type="text" className="input-field flex-1 text-sm" placeholder="Search by name or email..." value={keyword} onChange={(e) => setKeyword(e.target.value)} /><button type="submit" className="btn-primary text-sm px-4">Search</button><button type="button" onClick={() => { setKeyword(''); load(1, ''); }} className="btn-secondary text-sm px-4">Clear</button></form></div>
      <div className="card overflow-hidden">
        {error && (
          <div className="p-4 text-sm text-error-400 bg-dark-800 border border-error-500 rounded-b-lg">
            {error}
          </div>
        )}
        {loading ? (<div className="flex justify-center py-16"><Spinner size="lg" /></div>) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-700 bg-dark-700/30">
                  <th className="text-left text-xs text-dark-500 uppercase tracking-wider px-4 py-3">User</th>
                  <th className="text-left text-xs text-dark-500 uppercase tracking-wider px-4 py-3">Role</th>
                  <th className="text-left text-xs text-dark-500 uppercase tracking-wider px-4 py-3">Status</th>
                  <th className="text-left text-xs text-dark-500 uppercase tracking-wider px-4 py-3">Joined</th>
                  <th className="text-left text-xs text-dark-500 uppercase tracking-wider px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-800">
                {Array.isArray(users) && users.length > 0 ? (
                  users.map((u) => (
                    <tr key={u._id} className="hover:bg-dark-700/20 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-400 text-sm font-bold shrink-0">{(u.name || '').charAt(0).toUpperCase()}</div>
                          <div>
                            <p className="text-dark-200 text-sm font-medium">{u.name || '—'}</p>
                            <p className="text-dark-500 text-xs">{u.email || '—'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3"><span className={u.role === 'admin' ? 'badge-primary' : 'badge-gray'}>{u.role || 'user'}</span></td>
                      <td className="px-4 py-3"><span className={getStatusColor(u.status)}>{u.status || 'unknown'}</span></td>
                      <td className="px-4 py-3 text-dark-400 text-sm">{formatDate(u.createdAt)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <button onClick={() => { setEditUser(u); setEditRole(u.role); }} className="text-primary-400 hover:text-primary-300 text-xs transition-colors">Edit Role</button>
                          <button onClick={() => handleToggleStatus(u._id)} className={`text-xs transition-colors ${u.status === 'active' ? 'text-warning-400 hover:text-warning-300' : 'text-success-400 hover:text-success-300'}`}>{u.status === 'active' ? 'Block' : 'Unblock'}</button>
                          <button onClick={() => setDeleteId(u._id)} className="text-error-400 hover:text-error-300 text-xs transition-colors">Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-dark-500">No users found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
        <div className="p-4 border-t border-dark-800"><Pagination pagination={pagination} onPageChange={setPage} /></div>
      </div>
      <Modal open={!!editUser} onClose={() => setEditUser(null)} title="Edit User Role">
        {editUser && (<div className="space-y-4"><p className="text-dark-300 text-sm">{editUser.name} — {editUser.email}</p><div><label className="text-sm text-dark-400 mb-2 block">Role</label><select className="input-field" value={editRole} onChange={(e) => setEditRole(e.target.value)}><option value="user">User</option><option value="admin">Admin</option></select></div><div className="flex gap-3"><button onClick={handleRoleUpdate} className="btn-primary flex-1">Update Role</button><button onClick={() => setEditUser(null)} className="btn-secondary flex-1">Cancel</button></div></div>)}
      </Modal>
      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Confirm Delete">
        <p className="text-dark-300 mb-5">Delete this user? This cannot be undone.</p>
        <div className="flex gap-3"><button onClick={handleDelete} className="btn-danger flex-1">Delete</button><button onClick={() => setDeleteId(null)} className="btn-secondary flex-1">Cancel</button></div>
      </Modal>
    </div>
  );
}
