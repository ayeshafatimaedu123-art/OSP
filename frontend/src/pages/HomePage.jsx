import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFeatured, fetchTopProducts, fetchCategories } from '../redux/slices/productSlice';
import ProductCard from '../components/product/ProductCard';
import Spinner from '../components/ui/Spinner';

export default function HomePage() {
  const dispatch = useDispatch();
  const { featured, top, categories, loading } = useSelector((s) => s.products);
  const featuredProducts = Array.isArray(featured) ? featured : [];
  const topProducts = Array.isArray(top) ? top : [];

  useEffect(() => { dispatch(fetchFeatured()); dispatch(fetchTopProducts()); dispatch(fetchCategories()); }, [dispatch]);

  return (
    <div className="animate-fade-in">
      <section className="relative min-h-[85vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src="https://images.pexels.com/photos/5632398/pexels-photo-5632398.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750" alt="Hero" className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-r from-dark-900 via-dark-900/80 to-transparent" />
        </div>
        <div className="relative z-10 page-container py-20">
          <div className="max-w-2xl">
            <span className="badge-primary inline-block mb-4 text-sm">New Collection 2024</span>
            <h1 className="text-5xl md:text-6xl font-display font-bold text-white leading-tight mb-6">Discover Premium<span className="block text-primary-400">Products</span></h1>
            <p className="text-dark-300 text-lg mb-8 leading-relaxed max-w-lg">Explore thousands of curated products. From electronics to fashion — find everything you need with secure payments and fast delivery.</p>
            <div className="flex flex-wrap gap-4">
              <Link to="/products" className="btn-primary px-8 py-3 text-base">Shop Now</Link>
              <Link to="/products?sort=popular" className="btn-secondary px-8 py-3 text-base">View Trending</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 border-y border-dark-800 bg-dark-800/30">
        <div className="page-container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: 'M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4', label: 'Free Shipping', sub: 'On orders over $100' },
              { icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z', label: 'Secure Payment', sub: 'Stripe encrypted' },
              { icon: 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15', label: 'Easy Returns', sub: '30-day policy' },
              { icon: 'M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z', label: '24/7 Support', sub: 'Always here for you' },
            ].map(({ icon, label, sub }) => (
              <div key={label} className="flex items-center gap-3 p-4">
                <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={icon} /></svg>
                </div>
                <div><p className="text-dark-100 font-semibold text-sm">{label}</p><p className="text-dark-400 text-xs">{sub}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="py-16 page-container">
          <div className="flex items-center justify-between mb-8">
            <h2 className="section-title">Shop by Category</h2>
            <Link to="/categories" className="text-primary-400 hover:text-primary-300 text-sm font-medium transition-colors">View all →</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {categories.slice(0, 6).map((cat) => (
              <Link key={cat._id} to={`/products?category=${cat._id}`} className="group card p-4 text-center hover:border-primary-500/50 transition-all duration-200 hover:-translate-y-1">
                <div className="w-12 h-12 rounded-xl bg-primary-500/10 flex items-center justify-center mx-auto mb-3 group-hover:bg-primary-500/20 transition-colors">
                  <svg className="w-6 h-6 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg>
                </div>
                <span className="text-dark-200 text-sm font-medium group-hover:text-primary-400 transition-colors">{cat.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="py-16 page-container">
        <div className="flex items-center justify-between mb-8">
          <h2 className="section-title">Featured Products</h2>
          <Link to="/products?sort=popular" className="text-primary-400 hover:text-primary-300 text-sm font-medium transition-colors">View all →</Link>
        </div>
        {loading ? (<div className="flex justify-center py-16"><Spinner size="lg" /></div>) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">{(featuredProducts.length ? featuredProducts : topProducts).map((p) => <ProductCard key={p._id} product={p} />)}</div>
        )}
      </section>

      <section className="py-16 page-container">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary-600 to-primary-800 p-10 text-center">
          <div className="absolute inset-0 opacity-10"><div className="absolute -top-10 -right-10 w-64 h-64 rounded-full bg-white" /><div className="absolute -bottom-20 -left-10 w-80 h-80 rounded-full bg-white" /></div>
          <div className="relative z-10">
            <h2 className="text-3xl font-display font-bold text-white mb-3">Ready to Shop?</h2>
            <p className="text-primary-100 mb-6">Thousands of products waiting for you</p>
            <Link to="/products" className="inline-block bg-white text-primary-600 font-semibold px-8 py-3 rounded-xl hover:bg-primary-50 transition-colors">Explore All Products</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
