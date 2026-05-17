import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateProfile } from '../redux/slices/authSlice';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const dispatch = useDispatch();
  const { user, loading } = useSelector((s) => s.auth);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '', phone: user?.phone || '',
    address: { street: user?.address?.street || '', city: user?.address?.city || '', state: user?.address?.state || '', zip: user?.address?.zip || '', country: user?.address?.country || '' },
  });

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwLoading, setPwLoading] = useState(false);

  const handleProfileSubmit = (e) => { e.preventDefault(); dispatch(updateProfile(profileForm)); };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirm) { toast.error('Passwords do not match'); return; }
    setPwLoading(true);
    try { await api.put('/auth/change-password', { currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword }); toast.success('Password changed successfully'); setPwForm({ currentPassword: '', newPassword: '', confirm: '' }); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed to change password'); }
    finally { setPwLoading(false); }
  };

  return (
    <div className="page-container py-8 animate-fade-in max-w-3xl">
      <h1 className="section-title mb-8">My Profile</h1>
      <div className="space-y-6">
        <div className="card p-6 flex items-center gap-5">
          <div className="w-16 h-16 rounded-full bg-primary-500/20 border-2 border-primary-500/40 flex items-center justify-center text-primary-400 text-2xl font-bold">{user?.name[0].toUpperCase()}</div>
          <div><h2 className="text-dark-100 font-bold text-xl">{user?.name}</h2><p className="text-dark-400 text-sm">{user?.email}</p><span className={`mt-1 inline-block text-xs px-2 py-0.5 rounded-full ${user?.role === 'admin' ? 'bg-primary-500/20 text-primary-400' : 'bg-dark-700 text-dark-400'}`}>{user?.role}</span></div>
        </div>
        <div className="card p-6">
          <h2 className="font-display font-bold text-dark-100 mb-5">Personal Information</h2>
          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2"><label className="text-sm text-dark-400 mb-1.5 block">Full Name</label><input className="input-field" value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} required /></div>
              <div><label className="text-sm text-dark-400 mb-1.5 block">Email</label><input className="input-field opacity-60 cursor-not-allowed" value={user?.email} disabled /></div>
              <div><label className="text-sm text-dark-400 mb-1.5 block">Phone</label><input className="input-field" type="tel" value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} /></div>
              <div><label className="text-sm text-dark-400 mb-1.5 block">Street</label><input className="input-field" value={profileForm.address.street} onChange={(e) => setProfileForm({ ...profileForm, address: { ...profileForm.address, street: e.target.value } })} /></div>
              <div><label className="text-sm text-dark-400 mb-1.5 block">City</label><input className="input-field" value={profileForm.address.city} onChange={(e) => setProfileForm({ ...profileForm, address: { ...profileForm.address, city: e.target.value } })} /></div>
              <div><label className="text-sm text-dark-400 mb-1.5 block">State</label><input className="input-field" value={profileForm.address.state} onChange={(e) => setProfileForm({ ...profileForm, address: { ...profileForm.address, state: e.target.value } })} /></div>
              <div><label className="text-sm text-dark-400 mb-1.5 block">Country</label><input className="input-field" value={profileForm.address.country} onChange={(e) => setProfileForm({ ...profileForm, address: { ...profileForm.address, country: e.target.value } })} /></div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Saving...' : 'Save Changes'}</button>
          </form>
        </div>
        <div className="card p-6">
          <h2 className="font-display font-bold text-dark-100 mb-5">Change Password</h2>
          <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-sm">
            <div><label className="text-sm text-dark-400 mb-1.5 block">Current Password</label><input type="password" className="input-field" value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} required /></div>
            <div><label className="text-sm text-dark-400 mb-1.5 block">New Password</label><input type="password" className="input-field" value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} required minLength={6} /></div>
            <div><label className="text-sm text-dark-400 mb-1.5 block">Confirm New Password</label><input type="password" className="input-field" value={pwForm.confirm} onChange={(e) => setPwForm({ ...pwForm, confirm: e.target.value })} required /></div>
            <button type="submit" disabled={pwLoading} className="btn-primary">{pwLoading ? 'Updating...' : 'Update Password'}</button>
          </form>
        </div>
      </div>
    </div>
  );
}
