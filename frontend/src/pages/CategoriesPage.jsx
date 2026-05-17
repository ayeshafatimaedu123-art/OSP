import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCategories } from '../redux/slices/productSlice';
import Spinner from '../components/ui/Spinner';

export default function CategoriesPage() {
  const dispatch = useDispatch();
  const { categories, loading } = useSelector((s) => s.products);
  const categoryList = Array.isArray(categories) ? categories : [];

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  return (
    <div className="page-container py-8 animate-fade-in">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between mb-8">
        <div>
          <h1 className="section-title">All Categories</h1>
          <p className="text-dark-400 text-sm">Browse every category created by admin and filter products quickly.</p>
        </div>
        <Link to="/products" className="btn-secondary text-sm px-4 py-2">View all products</Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : categoryList.length === 0 ? (
        <div className="card p-10 text-center text-dark-500">No categories available yet.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categoryList.map((cat) => (
            <Link key={cat._id} to={`/products?category=${cat._id}`} className="card p-6 hover:border-primary-500/50 transition-all duration-200 hover:-translate-y-1">
              <div className="flex items-center justify-between mb-4">
                <div className="text-dark-100 text-xl font-semibold">{cat.name}</div>
                <span className={cat.isActive ? 'badge-success' : 'badge-error'}>{cat.isActive ? 'Active' : 'Inactive'}</span>
              </div>
              <p className="text-dark-400 text-sm leading-relaxed">{cat.description || 'Browse products in this category.'}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
