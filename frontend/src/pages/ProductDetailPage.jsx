import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProductById } from '../redux/slices/productSlice';
import { addToCart } from '../redux/slices/cartSlice';
import { formatPrice, calcDiscountPercent, formatDate } from '../utils/helpers';
import StarRating from '../components/ui/StarRating';
import Spinner from '../components/ui/Spinner';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function ProductDetailPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { current: product, loading } = useSelector((s) => s.products);
  const { user } = useSelector((s) => s.auth);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => { dispatch(fetchProductById(id)); setSelectedImage(0); setQuantity(1); }, [id, dispatch]);

  if (loading || !product) return <div className="flex justify-center py-32"><Spinner size="lg" /></div>;

  const discount = calcDiscountPercent(product.price, product.discountPrice);
  const finalPrice = product.discountPrice || product.price;
  const images = product.images?.length ? product.images : ['https://images.pexels.com/photos/3944405/pexels-photo-3944405.jpeg?auto=compress&cs=tinysrgb&w=800'];

  const handleAddToCart = () => { dispatch(addToCart({ product: product._id, title: product.title, image: product.images?.[0] || 'https://images.pexels.com/photos/3944405/pexels-photo-3944405.jpeg?auto=compress&cs=tinysrgb&w=400', price: finalPrice, stock: product.stock, quantity })); };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Please login to review'); return; }
    setSubmittingReview(true);
    try { await api.post(`/products/${id}/reviews`, reviewForm); toast.success('Review submitted'); dispatch(fetchProductById(id)); setReviewForm({ rating: 5, comment: '' }); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed to submit review'); }
    finally { setSubmittingReview(false); }
  };

  return (
    <div className="page-container py-8 animate-fade-in">
      <nav className="flex items-center gap-2 text-sm text-dark-400 mb-6"><Link to="/" className="hover:text-primary-400 transition-colors">Home</Link><span>/</span><Link to="/products" className="hover:text-primary-400 transition-colors">Products</Link><span>/</span><span className="text-dark-200">{product.title}</span></nav>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-4">
          <div className="card overflow-hidden aspect-square"><img src={images[selectedImage]} alt={product.title} className="w-full h-full object-cover transition-all duration-300" /></div>
          {images.length > 1 && (<div className="flex gap-3 overflow-x-auto pb-2">{images.map((img, i) => (<button key={i} onClick={() => setSelectedImage(i)} className={`shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${i === selectedImage ? 'border-primary-500' : 'border-dark-700 hover:border-dark-500'}`}><img src={img} alt="" className="w-full h-full object-cover" /></button>))}</div>)}
        </div>
        <div className="space-y-5">
          <div><Link to={`/products?category=${product.category?._id}`} className="badge-primary inline-block mb-2 text-xs">{product.category?.name}</Link><h1 className="text-2xl md:text-3xl font-display font-bold text-dark-50 leading-tight">{product.title}</h1>{product.brand && <p className="text-dark-400 text-sm mt-1">by <span className="text-dark-300">{product.brand}</span></p>}</div>
          <div className="flex items-center gap-3"><StarRating rating={product.rating} size="md" /><span className="text-dark-400 text-sm">{product.rating.toFixed(1)} ({product.numReviews} reviews)</span><span className="text-dark-600">•</span><span className="text-dark-400 text-sm">{product.sold} sold</span></div>
          <div className="flex items-baseline gap-3"><span className="text-3xl font-bold text-dark-50">{formatPrice(finalPrice)}</span>{discount > 0 && (<><span className="text-xl text-dark-500 line-through">{formatPrice(product.price)}</span><span className="badge-error">-{discount}% off</span></>)}</div>
          <div className="border-t border-dark-700 pt-5"><p className="text-dark-300 leading-relaxed">{product.description}</p></div>
          <div className="flex items-center gap-3"><span className={`text-sm font-medium ${product.stock > 0 ? 'text-success-400' : 'text-error-400'}`}>{product.stock > 0 ? `In Stock (${product.stock} available)` : 'Out of Stock'}</span></div>
          {product.stock > 0 && (<div className="flex items-center gap-4"><div className="flex items-center gap-2 bg-dark-800 border border-dark-700 rounded-lg p-1"><button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="w-8 h-8 flex items-center justify-center text-dark-300 hover:text-white hover:bg-dark-700 rounded transition-all">−</button><span className="w-8 text-center text-dark-100 font-medium">{quantity}</span><button onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))} className="w-8 h-8 flex items-center justify-center text-dark-300 hover:text-white hover:bg-dark-700 rounded transition-all">+</button></div><button onClick={handleAddToCart} className="btn-primary flex-1">Add to Cart</button></div>)}
          {product.tags?.length > 0 && (<div className="flex flex-wrap gap-2">{product.tags.map((tag) => (<span key={tag} className="badge-gray">{tag}</span>))}</div>)}
        </div>
      </div>
      <div className="mt-16 border-t border-dark-800 pt-12">
        <h2 className="section-title mb-8">Reviews ({product.numReviews})</h2>
        {user && (<div className="card p-6 mb-8"><h3 className="text-dark-100 font-semibold mb-4">Write a Review</h3><form onSubmit={handleReviewSubmit} className="space-y-4"><div><label className="text-dark-400 text-sm mb-2 block">Rating</label><div className="flex gap-2">{[1, 2, 3, 4, 5].map((star) => (<button key={star} type="button" onClick={() => setReviewForm((f) => ({ ...f, rating: star }))} className={`text-2xl transition-transform hover:scale-110 ${star <= reviewForm.rating ? 'text-accent-400' : 'text-dark-600'}`}>★</button>))}</div></div><div><label className="text-dark-400 text-sm mb-2 block">Comment</label><textarea className="input-field min-h-[100px] resize-none" placeholder="Share your experience..." value={reviewForm.comment} onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))} required /></div><button type="submit" disabled={submittingReview} className="btn-primary">{submittingReview ? 'Submitting...' : 'Submit Review'}</button></form></div>)}
        {product.reviews?.length === 0 ? (<p className="text-dark-400 text-center py-8">No reviews yet. Be the first!</p>) : (<div className="space-y-4">{product.reviews.map((review) => (<div key={review._id} className="card p-5"><div className="flex items-start justify-between mb-2"><div className="flex items-center gap-3"><div className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-400 text-sm font-bold">{review.name[0].toUpperCase()}</div><div><p className="text-dark-200 font-medium text-sm">{review.name}</p><p className="text-dark-500 text-xs">{formatDate(review.createdAt)}</p></div></div><StarRating rating={review.rating} /></div><p className="text-dark-300 text-sm leading-relaxed">{review.comment}</p></div>))}</div>)}
      </div>
    </div>
  );
}
