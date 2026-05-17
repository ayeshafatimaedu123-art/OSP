import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { removeFromCart, updateQuantity, selectCartTotal } from '../redux/slices/cartSlice';
import { formatPrice } from '../utils/helpers';

export default function CartPage() {
  const dispatch = useDispatch();
  const { items } = useSelector((s) => s.cart);
  const total = useSelector(selectCartTotal);
  const shipping = total > 100 ? 0 : 10;
  const tax = parseFloat((total * 0.08).toFixed(2));

  if (items.length === 0) {
    return (<div className="page-container py-24 text-center animate-fade-in"><div className="w-20 h-20 bg-dark-800 rounded-full flex items-center justify-center mx-auto mb-6"><svg className="w-10 h-10 text-dark-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg></div><h2 className="text-2xl font-display font-bold text-dark-100 mb-2">Your cart is empty</h2><p className="text-dark-400 mb-8">Add some products to continue shopping</p><Link to="/products" className="btn-primary">Browse Products</Link></div>);
  }

  return (
    <div className="page-container py-8 animate-fade-in">
      <h1 className="section-title mb-8">Shopping Cart ({items.length} items)</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={item.product} className="card p-5 flex gap-4 hover:border-dark-600 transition-colors">
              <img src={item.image || 'https://images.pexels.com/photos/3944405/pexels-photo-3944405.jpeg?auto=compress&cs=tinysrgb&w=200'} alt={item.title} className="w-20 h-20 rounded-lg object-cover shrink-0 bg-dark-700" />
              <div className="flex-1 min-w-0">
                <h3 className="text-dark-100 font-medium truncate mb-1">{item.title}</h3>
                <p className="text-primary-400 font-bold mb-3">{formatPrice(item.price)}</p>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 bg-dark-700 border border-dark-600 rounded-lg p-1">
                    <button onClick={() => dispatch(updateQuantity({ product: item.product, quantity: item.quantity - 1 }))} className="w-7 h-7 flex items-center justify-center text-dark-400 hover:text-white hover:bg-dark-600 rounded transition-all">−</button>
                    <span className="w-7 text-center text-dark-200 text-sm font-medium">{item.quantity}</span>
                    <button onClick={() => dispatch(updateQuantity({ product: item.product, quantity: item.quantity + 1 }))} className="w-7 h-7 flex items-center justify-center text-dark-400 hover:text-white hover:bg-dark-600 rounded transition-all">+</button>
                  </div>
                  <button onClick={() => dispatch(removeFromCart(item.product))} className="text-error-400 hover:text-error-300 transition-colors text-sm">Remove</button>
                </div>
              </div>
              <div className="text-right shrink-0"><p className="text-dark-100 font-bold">{formatPrice(item.price * item.quantity)}</p></div>
            </div>
          ))}
        </div>
        <div className="card p-6 h-fit sticky top-24 space-y-4">
          <h2 className="font-display font-bold text-dark-100 text-lg">Order Summary</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-dark-300"><span>Subtotal</span><span>{formatPrice(total)}</span></div>
            <div className="flex justify-between text-dark-300"><span>Shipping</span><span className={shipping === 0 ? 'text-success-400' : ''}>{shipping === 0 ? 'Free' : formatPrice(shipping)}</span></div>
            <div className="flex justify-between text-dark-300"><span>Tax (8%)</span><span>{formatPrice(tax)}</span></div>
            <div className="border-t border-dark-700 pt-3 flex justify-between text-dark-100 font-bold text-base"><span>Total</span><span>{formatPrice(total + shipping + tax)}</span></div>
          </div>
          {shipping > 0 && <p className="text-dark-500 text-xs">Add {formatPrice(100 - total)} more for free shipping</p>}
          <Link to="/checkout" className="btn-primary w-full text-center block">Proceed to Checkout</Link>
          <Link to="/products" className="btn-secondary w-full text-center block text-sm">Continue Shopping</Link>
        </div>
      </div>
    </div>
  );
}
