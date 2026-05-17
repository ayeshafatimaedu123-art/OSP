import { Link, useParams } from 'react-router-dom';

export default function OrderSuccessPage() {
  const { id } = useParams();
  return (
    <div className="page-container py-24 text-center animate-fade-in">
      <div className="max-w-md mx-auto">
        <div className="w-20 h-20 bg-success-500/15 rounded-full flex items-center justify-center mx-auto mb-6 border-2 border-success-500/30">
          <svg className="w-10 h-10 text-success-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
        </div>
        <h1 className="text-3xl font-display font-bold text-dark-50 mb-3">Order Placed!</h1>
        <p className="text-dark-400 mb-2">Thank you for your purchase. Your order has been confirmed.</p>
        <p className="text-dark-500 text-sm mb-8">Order ID: <span className="text-dark-300 font-mono">{id}</span></p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to={`/orders/${id}`} className="btn-primary">View Order Details</Link>
          <Link to="/products" className="btn-secondary">Continue Shopping</Link>
        </div>
      </div>
    </div>
  );
}
