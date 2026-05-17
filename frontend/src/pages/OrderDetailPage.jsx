import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrderById, cancelOrder } from '../redux/slices/orderSlice';
import { formatDate, formatPrice, getStatusColor } from '../utils/helpers';
import Spinner from '../components/ui/Spinner';

export default function OrderDetailPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { current: order, loading } = useSelector((s) => s.orders);

  useEffect(() => { dispatch(fetchOrderById(id)); }, [id, dispatch]);

  if (loading || !order) return <div className="flex justify-center py-24"><Spinner size="lg" /></div>;

  const canCancel = ['pending', 'processing'].includes(order.orderStatus);
  const steps = ['pending', 'processing', 'shipped', 'delivered'];
  const currentStep = steps.indexOf(order.orderStatus);

  return (
    <div className="page-container py-8 animate-fade-in max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="section-title">Order Details</h1><p className="text-dark-400 text-sm mt-1 font-mono">{order._id}</p></div>
        <div className="flex items-center gap-3"><span className={getStatusColor(order.orderStatus)}>{order.orderStatus}</span>{canCancel && <button onClick={() => dispatch(cancelOrder(id))} className="btn-danger text-sm py-2">Cancel Order</button>}</div>
      </div>
      {order.orderStatus !== 'cancelled' && (
        <div className="card p-6 mb-6">
          <div className="flex items-center justify-between">
            {steps.map((step, i) => (
              <div key={step} className="flex items-center flex-1">
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${i <= currentStep ? 'bg-primary-500 border-primary-500 text-white' : 'border-dark-600 text-dark-500'}`}>{i < currentStep ? '✓' : i + 1}</div>
                  <span className={`text-xs mt-2 capitalize ${i <= currentStep ? 'text-primary-400' : 'text-dark-500'}`}>{step}</span>
                </div>
                {i < steps.length - 1 && <div className={`flex-1 h-0.5 mx-2 mb-6 transition-all ${i < currentStep ? 'bg-primary-500' : 'bg-dark-700'}`} />}
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card p-5 md:col-span-2">
          <h2 className="font-semibold text-dark-100 mb-4">Items Ordered</h2>
          <div className="space-y-3">
            {order.items.map((item, i) => (<div key={i} className="flex items-center gap-3 pb-3 border-b border-dark-700 last:border-0 last:pb-0"><img src={item.image || 'https://images.pexels.com/photos/3944405/pexels-photo-3944405.jpeg?auto=compress&cs=tinysrgb&w=100'} alt={item.title} className="w-12 h-12 rounded-lg object-cover bg-dark-700" /><div className="flex-1"><p className="text-dark-200 font-medium text-sm">{item.title}</p><p className="text-dark-400 text-xs">×{item.quantity} @ {formatPrice(item.price)}</p></div><span className="text-dark-100 font-semibold">{formatPrice(item.price * item.quantity)}</span></div>))}
          </div>
          <div className="mt-4 pt-4 border-t border-dark-700 space-y-2 text-sm">
            <div className="flex justify-between text-dark-400"><span>Subtotal</span><span>{formatPrice(order.itemsPrice)}</span></div>
            <div className="flex justify-between text-dark-400"><span>Shipping</span><span>{order.shippingPrice === 0 ? 'Free' : formatPrice(order.shippingPrice)}</span></div>
            <div className="flex justify-between text-dark-400"><span>Tax</span><span>{formatPrice(order.taxPrice)}</span></div>
            <div className="flex justify-between text-dark-100 font-bold text-base pt-2 border-t border-dark-700"><span>Total</span><span>{formatPrice(order.totalPrice)}</span></div>
          </div>
        </div>
        <div className="card p-5"><h2 className="font-semibold text-dark-100 mb-4">Shipping Address</h2><div className="text-dark-300 text-sm space-y-1"><p className="font-medium text-dark-200">{order.shippingAddress.fullName}</p><p>{order.shippingAddress.street}</p><p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zip}</p><p>{order.shippingAddress.country}</p><p className="text-dark-400">{order.shippingAddress.phone}</p></div></div>
        <div className="card p-5"><h2 className="font-semibold text-dark-100 mb-4">Payment Info</h2><div className="text-dark-300 text-sm space-y-2"><div className="flex justify-between"><span className="text-dark-400">Method</span><span className="capitalize">{order.paymentMethod}</span></div><div className="flex justify-between"><span className="text-dark-400">Status</span><span className={getStatusColor(order.paymentStatus)}>{order.paymentStatus}</span></div><div className="flex justify-between"><span className="text-dark-400">Date</span><span>{formatDate(order.createdAt)}</span></div>{order.paidAt && <div className="flex justify-between"><span className="text-dark-400">Paid at</span><span>{formatDate(order.paidAt)}</span></div>}</div></div>
      </div>
      <div className="mt-6 flex gap-3"><Link to="/orders" className="btn-secondary text-sm">Back to Orders</Link></div>
    </div>
  );
}
