import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../../redux/slices/cartSlice';
import { formatPrice, calcDiscountPercent } from '../../utils/helpers';
import StarRating from '../ui/StarRating';

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const discount = calcDiscountPercent(product.price, product.discountPrice);
  const finalPrice = product.discountPrice || product.price;

  return (
    <div className="card group hover:border-dark-500 transition-all duration-300 hover:shadow-xl hover:shadow-black/20 hover:-translate-y-0.5">
      <Link to={`/products/${product._id}`} className="block relative overflow-hidden aspect-square bg-dark-700">
        <img src={product.images?.[0] || 'https://images.pexels.com/photos/3944405/pexels-photo-3944405.jpeg?auto=compress&cs=tinysrgb&w=400'} alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        {discount > 0 && <span className="absolute top-3 left-3 bg-error-600 text-white text-xs font-bold px-2 py-1 rounded-full">-{discount}%</span>}
        {product.stock === 0 && <div className="absolute inset-0 bg-dark-900/70 flex items-center justify-center"><span className="text-dark-300 font-semibold text-sm">Out of Stock</span></div>}
        {product.isFeatured && <span className="absolute top-3 right-3 bg-accent-500/90 text-dark-900 text-xs font-bold px-2 py-1 rounded-full">Featured</span>}
      </Link>
      <div className="p-4 space-y-3">
        <div>
          <p className="text-xs text-primary-400 font-medium mb-1 uppercase tracking-wide">{product.category?.name}</p>
          <Link to={`/products/${product._id}`} className="text-dark-100 font-medium leading-snug hover:text-primary-400 transition-colors line-clamp-2">{product.title}</Link>
        </div>
        <div className="flex items-center gap-2">
          <StarRating rating={product.rating} />
          <span className="text-xs text-dark-400">({product.numReviews})</span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-dark-50">{formatPrice(finalPrice)}</span>
            {discount > 0 && <span className="text-sm text-dark-500 line-through">{formatPrice(product.price)}</span>}
          </div>
          <span className={`text-xs ${product.stock > 0 ? 'text-success-400' : 'text-error-400'}`}>{product.stock > 0 ? `${product.stock} left` : 'Sold out'}</span>
        </div>
        <button onClick={() => dispatch(addToCart({ product: product._id, title: product.title, image: product.images?.[0] || 'https://images.pexels.com/photos/3944405/pexels-photo-3944405.jpeg?auto=compress&cs=tinysrgb&w=400', price: finalPrice, stock: product.stock }))} disabled={product.stock === 0} className="w-full btn-primary text-sm py-2">Add to Cart</button>
      </div>
    </div>
  );
}
