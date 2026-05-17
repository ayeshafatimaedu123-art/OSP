import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import api from '../utils/api';
import { formatPrice, formatDate, getStatusColor } from '../utils/helpers';
import Spinner from '../components/ui/Spinner';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const COLORS = ['#0057e6', '#22c55e', '#eab308', '#ef4444', '#64748b'];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.get('/admin/dashboard').then((res) => { setData(res.data); setLoading(false); }).catch(() => setLoading(false)); }, []);

  if (loading) return <div className="flex justify-center py-24"><Spinner size="lg" /></div>;
  if (!data) return null;

  const { stats, orderStatusStats, monthlySales, recentOrders } = data;
  const chartData = monthlySales.map((m) => ({ name: MONTHS[m._id.month - 1], revenue: m.revenue, orders: m.orders }));
  const pieData = orderStatusStats.map((s) => ({ name: s._id, value: s.count }));

  const statCards = [
    { label: 'Total Revenue', value: formatPrice(stats.totalRevenue), icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z', color: 'text-success-400', bg: 'bg-success-500/10' },
    { label: 'Total Orders', value: stats.totalOrders.toLocaleString(), icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2', color: 'text-primary-400', bg: 'bg-primary-500/10' },
    { label: 'Total Products', value: stats.totalProducts.toLocaleString(), icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4', color: 'text-accent-400', bg: 'bg-accent-500/10' },
    { label: 'Total Users', value: stats.totalUsers.toLocaleString(), icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z', color: 'text-error-400', bg: 'bg-error-500/10' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div><h1 className="text-xl font-display font-bold text-dark-50">Dashboard</h1><p className="text-dark-400 text-sm mt-1">Welcome back! Here's what's happening.</p></div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {statCards.map(({ label, value, icon, color, bg }) => (
          <div key={label} className="card p-5 hover:border-dark-600 transition-colors">
            <div className="flex items-center justify-between mb-4"><span className="text-dark-400 text-sm">{label}</span><div className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center`}><svg className={`w-5 h-5 ${color}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={icon} /></svg></div></div>
            <p className="text-2xl font-display font-bold text-dark-50">{value}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="card p-5 xl:col-span-2">
          <h2 className="text-dark-200 font-semibold mb-5">Revenue & Orders</h2>
          {chartData.length > 0 ? (<ResponsiveContainer width="100%" height={240}><AreaChart data={chartData}><defs><linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#0057e6" stopOpacity={0.3} /><stop offset="95%" stopColor="#0057e6" stopOpacity={0} /></linearGradient></defs><CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" /><XAxis dataKey="name" stroke="#757575" tick={{ fontSize: 12 }} /><YAxis stroke="#757575" tick={{ fontSize: 12 }} /><Tooltip contentStyle={{ background: '#141414', border: '1px solid #333', borderRadius: 8, color: '#f0f0f0' }} /><Area type="monotone" dataKey="revenue" stroke="#0057e6" fill="url(#revenueGrad)" strokeWidth={2} name="Revenue ($)" /></AreaChart></ResponsiveContainer>) : (<div className="h-60 flex items-center justify-center text-dark-500">No data yet</div>)}
        </div>
        <div className="card p-5">
          <h2 className="text-dark-200 font-semibold mb-5">Order Status</h2>
          {pieData.length > 0 ? (<ResponsiveContainer width="100%" height={240}><PieChart><Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value">{pieData.map((_, i) => (<Cell key={i} fill={COLORS[i % COLORS.length]} />))}</Pie><Tooltip contentStyle={{ background: '#141414', border: '1px solid #333', borderRadius: 8, color: '#f0f0f0' }} /><Legend formatter={(v) => <span className="text-dark-300 text-xs capitalize">{v}</span>} /></PieChart></ResponsiveContainer>) : (<div className="h-60 flex items-center justify-center text-dark-500">No orders yet</div>)}
        </div>
      </div>
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-dark-700 flex items-center justify-between"><h2 className="text-dark-200 font-semibold">Recent Orders</h2><Link to="/admin/orders" className="text-primary-400 text-sm hover:text-primary-300 transition-colors">View all →</Link></div>
        <div className="overflow-x-auto">
          <table className="w-full"><thead><tr className="border-b border-dark-700"><th className="text-left text-xs text-dark-500 uppercase tracking-wider px-5 py-3">Order ID</th><th className="text-left text-xs text-dark-500 uppercase tracking-wider px-5 py-3">Customer</th><th className="text-left text-xs text-dark-500 uppercase tracking-wider px-5 py-3">Date</th><th className="text-left text-xs text-dark-500 uppercase tracking-wider px-5 py-3">Total</th><th className="text-left text-xs text-dark-500 uppercase tracking-wider px-5 py-3">Status</th></tr></thead><tbody className="divide-y divide-dark-800">{recentOrders.map((order) => (<tr key={order._id} className="hover:bg-dark-700/30 transition-colors"><td className="px-5 py-3 text-dark-400 font-mono text-xs">{order._id.slice(-8)}</td><td className="px-5 py-3 text-dark-200 text-sm">{order.user?.name}</td><td className="px-5 py-3 text-dark-400 text-sm">{formatDate(order.createdAt)}</td><td className="px-5 py-3 text-dark-200 font-medium text-sm">{formatPrice(order.totalPrice)}</td><td className="px-5 py-3"><span className={getStatusColor(order.orderStatus)}>{order.orderStatus}</span></td></tr>))}{recentOrders.length === 0 && (<tr><td colSpan={5} className="px-5 py-8 text-center text-dark-500">No orders yet</td></tr>)}</tbody></table>
        </div>
      </div>
    </div>
  );
}
