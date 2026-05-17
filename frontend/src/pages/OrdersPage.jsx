import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyOrders } from '../redux/slices/orderSlice';
import { formatDate, formatPrice, getStatusColor } from '../utils/helpers';
import Spinner from '../components/ui/Spinner';

export default function OrdersPage() {
  const dispatch = useDispatch();
  const { items: orders, loading } = useSelector((s) => s.orders);

  useEffect(() => { dispatch(fetchMyOrders()); }, [dispatch]);

  if (loading) return <div className="flex justify-center py-24"><Spinner size="lg" /></div>;

  return (
    <div className="page-container py-8 animate-fade-in">
      <h1 className="section-title mb-8">My Orders</h1>
      {orders.length === 0 ? (
        <div className="text-center py-24"><div className="w-16 h-16 bg-dark-800 rounded-full flex items-center justify-center mx-auto mb-4"><svg className="w-8 h-8 text-dark-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg></div><p className="text-dark-400 text-lg mb-4">No orders yet</p><Link to="/products" className="btn-primary">Start Shopping</Link></div>
      ) : (
        <div className="space-y-4">{orders.map((order) => (<Link key={order._id} to={`/orders/${order._id}`} className="card p-5 block hover:border-dark-500 transition-all hover:-translate-y-0.5"><div className="flex flex-wrap items-start justify-between gap-4 mb-4"><div><p className="text-dark-400 text-xs mb-1">Order ID</p><p className="text-dark-200 font-mono text-sm">{order._id}</p></div><div className="text-right"><p className="text-dark-400 text-xs mb-1">{formatDate(order.createdAt)}</p><p className="text-dark-100 font-bold text-lg">{formatPrice(order.totalPrice)}</p></div></div><div className="flex items-center justify-between"><div className="flex items-center gap-3"><span className={getStatusColor(order.orderStatus)}>{order.orderStatus}</span><span className={getStatusColor(order.paymentStatus)}>{order.paymentStatus}</span></div><span className="text-dark-400 text-sm">{order.items.length} item{order.items.length !== 1 ? 's' : ''}</span></div></Link>))}</div>
      )}
    </div>
  );
}
