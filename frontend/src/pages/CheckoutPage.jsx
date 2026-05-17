import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { createOrder } from '../redux/slices/orderSlice';
import { clearCart, setShippingAddress, selectCartTotal } from '../redux/slices/cartSlice';
import { formatPrice } from '../utils/helpers';
import api from '../utils/api';
import toast from 'react-hot-toast';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || 'pk_test_placeholder');

const CARD_ELEMENT_OPTIONS = {
  style: {
    base: { color: '#f0f0f0', fontFamily: 'Inter, sans-serif', fontSize: '16px', '::placeholder': { color: '#757575' } },
    invalid: { color: '#ef4444' },
  },
};

function PaymentForm({ order, onSuccess }) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setLoading(true);
    try {
      const { data } = await api.post('/payment/create-intent', { orderId: order._id });
      const result = await stripe.confirmCardPayment(data.clientSecret, { payment_method: { card: elements.getElement(CardElement) } });
      if (result.error) { toast.error(result.error.message); }
      else if (result.paymentIntent.status === 'succeeded') { await api.post('/payment/confirm', { orderId: order._id }); onSuccess(order._id); }
    } catch (err) { toast.error(err.response?.data?.message || 'Payment failed'); }
    finally { setLoading(false); }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="bg-dark-700 border border-dark-600 rounded-lg p-4"><CardElement options={CARD_ELEMENT_OPTIONS} /></div>
      <button type="submit" disabled={!stripe || loading} className="btn-primary w-full flex items-center justify-center gap-2">
        {loading ? <><div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white" />Processing...</> : `Pay ${formatPrice(order.totalPrice)}`}
      </button>
      <p className="text-dark-500 text-xs text-center flex items-center justify-center gap-1">
        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" /></svg>
        Secured by Stripe
      </p>
    </form>
  );
}

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items } = useSelector((s) => s.cart);
  const { loading } = useSelector((s) => s.orders);
  const total = useSelector(selectCartTotal);
  const { user } = useSelector((s) => s.auth);

  const [step, setStep] = useState(1);
  const [createdOrder, setCreatedOrder] = useState(null);
  const [address, setAddress] = useState({ fullName: user?.name || '', street: '', city: '', state: '', zip: '', country: 'US', phone: user?.phone || '' });

  const shipping = total > 100 ? 0 : 10;
  const tax = parseFloat((total * 0.08).toFixed(2));

  useEffect(() => { if (items.length === 0) navigate('/cart'); }, [items]);

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    dispatch(setShippingAddress(address));
    const orderData = { items: items.map((i) => ({ product: i.product, quantity: i.quantity })), shippingAddress: address };
    const result = await dispatch(createOrder(orderData));
    if (result.payload) { setCreatedOrder(result.payload); setStep(2); }
  };

  const handlePaymentSuccess = (orderId) => { dispatch(clearCart()); navigate(`/order-success/${orderId}`); };

  return (
    <div className="page-container py-8 animate-fade-in max-w-5xl">
      <h1 className="section-title mb-8">Checkout</h1>
      <div className="flex items-center gap-3 mb-8">
        {['Shipping', 'Payment'].map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${step > i + 1 ? 'bg-success-500 text-white' : step === i + 1 ? 'bg-primary-500 text-white' : 'bg-dark-700 text-dark-400'}`}>{step > i + 1 ? '✓' : i + 1}</div>
            <span className={`text-sm font-medium ${step === i + 1 ? 'text-dark-100' : 'text-dark-500'}`}>{s}</span>
            {i < 1 && <div className={`w-12 h-px ${step > 1 ? 'bg-success-500' : 'bg-dark-700'}`} />}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {step === 1 && (
            <div className="card p-6">
              <h2 className="font-display font-bold text-dark-100 mb-5">Shipping Address</h2>
              <form onSubmit={handleAddressSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2"><label className="text-sm text-dark-400 mb-1.5 block">Full Name *</label><input className="input-field" value={address.fullName} onChange={(e) => setAddress({ ...address, fullName: e.target.value })} required /></div>
                  <div className="sm:col-span-2"><label className="text-sm text-dark-400 mb-1.5 block">Street Address *</label><input className="input-field" placeholder="123 Main St" value={address.street} onChange={(e) => setAddress({ ...address, street: e.target.value })} required /></div>
                  <div><label className="text-sm text-dark-400 mb-1.5 block">City *</label><input className="input-field" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} required /></div>
                  <div><label className="text-sm text-dark-400 mb-1.5 block">State *</label><input className="input-field" value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} required /></div>
                  <div><label className="text-sm text-dark-400 mb-1.5 block">ZIP Code *</label><input className="input-field" value={address.zip} onChange={(e) => setAddress({ ...address, zip: e.target.value })} required /></div>
                  <div><label className="text-sm text-dark-400 mb-1.5 block">Country *</label><input className="input-field" value={address.country} onChange={(e) => setAddress({ ...address, country: e.target.value })} required /></div>
                  <div className="sm:col-span-2"><label className="text-sm text-dark-400 mb-1.5 block">Phone *</label><input className="input-field" type="tel" value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} required /></div>
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">{loading ? <><div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white" />Placing Order...</> : 'Continue to Payment'}</button>
              </form>
            </div>
          )}
          {step === 2 && createdOrder && (
            <div className="card p-6">
              <h2 className="font-display font-bold text-dark-100 mb-5">Payment Details</h2>
              <Elements stripe={stripePromise}><PaymentForm order={createdOrder} onSuccess={handlePaymentSuccess} /></Elements>
            </div>
          )}
        </div>
        <div className="card p-5 h-fit space-y-4">
          <h3 className="font-bold text-dark-100">Order Summary</h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {items.map((item) => (<div key={item.product} className="flex items-center gap-3"><img src={item.image || 'https://images.pexels.com/photos/3944405/pexels-photo-3944405.jpeg?auto=compress&cs=tinysrgb&w=100'} alt="" className="w-10 h-10 rounded object-cover bg-dark-700" /><div className="flex-1 min-w-0"><p className="text-dark-200 text-sm truncate">{item.title}</p><p className="text-dark-400 text-xs">×{item.quantity}</p></div><span className="text-dark-200 text-sm font-medium">{formatPrice(item.price * item.quantity)}</span></div>))}
          </div>
          <div className="border-t border-dark-700 pt-3 space-y-2 text-sm">
            <div className="flex justify-between text-dark-400"><span>Subtotal</span><span>{formatPrice(total)}</span></div>
            <div className="flex justify-between text-dark-400"><span>Shipping</span><span>{shipping === 0 ? 'Free' : formatPrice(shipping)}</span></div>
            <div className="flex justify-between text-dark-400"><span>Tax</span><span>{formatPrice(tax)}</span></div>
            <div className="flex justify-between text-dark-100 font-bold text-base pt-1 border-t border-dark-700"><span>Total</span><span>{formatPrice(total + shipping + tax)}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
