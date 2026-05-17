import { useEffect, useState, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts, fetchCategories } from '../redux/slices/productSlice';
import ProductCard from '../components/product/ProductCard';
import Pagination from '../components/ui/Pagination';
import Spinner from '../components/ui/Spinner';

const SORTS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'popular', label: 'Most Popular' },
];

export default function ProductsPage() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { items, categories, loading, pagination } = useSelector((s) => s.products);

  const [filters, setFilters] = useState({
    keyword: searchParams.get('keyword') || '',
    category: searchParams.get('category') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    sort: searchParams.get('sort') || 'newest',
    page: Number(searchParams.get('page')) || 1,
  });
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => { dispatch(fetchCategories()); }, [dispatch]);

  const load = useCallback(() => {
    const params = {};
    if (filters.keyword) params.keyword = filters.keyword;
    if (filters.category) params.category = filters.category;
    if (filters.minPrice) params.minPrice = filters.minPrice;
    if (filters.maxPrice) params.maxPrice = filters.maxPrice;
    if (filters.sort) params.sort = filters.sort;
    params.page = filters.page;
    dispatch(fetchProducts(params));
    setSearchParams(params);
  }, [filters, dispatch]);

  useEffect(() => { load(); }, [filters.page, filters.sort, filters.category, filters.keyword]);

  // Keep filters in sync when URL search params change (e.g., search from navbar)
  useEffect(() => {
    const k = searchParams.get('keyword') || '';
    const c = searchParams.get('category') || '';
    if (k !== filters.keyword || c !== filters.category) {
      setFilters((f) => ({ ...f, keyword: k, category: c, page: 1 }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const applyFilters = (e) => { e.preventDefault(); setFilters((f) => ({ ...f, page: 1 })); load(); };
  const resetFilters = () => { setFilters({ keyword: '', category: '', minPrice: '', maxPrice: '', sort: 'newest', page: 1 }); };

  return (
    <div className="page-container py-8 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="section-title">Products</h1>{pagination && <p className="text-dark-400 text-sm mt-1">{pagination.total} products found</p>}</div>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden btn-secondary py-2 px-4 text-sm">Filters</button>
      </div>
      <div className="flex gap-6">
        <aside className={`${sidebarOpen ? 'block' : 'hidden'} lg:block w-64 shrink-0`}>
          <div className="card p-5 sticky top-24 space-y-6">
            <h3 className="font-semibold text-dark-100 text-sm uppercase tracking-wide">Filters</h3>
            <form onSubmit={applyFilters} className="space-y-5">
              <div><label className="text-xs text-dark-400 uppercase tracking-wide mb-2 block">Search</label><input type="text" className="input-field text-sm" placeholder="Search..." value={filters.keyword} onChange={(e) => setFilters((f) => ({ ...f, keyword: e.target.value }))} /></div>
              <div><label className="text-xs text-dark-400 uppercase tracking-wide mb-2 block">Category</label><select className="input-field text-sm" value={filters.category} onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value, page: 1 }))}><option value="">All Categories</option>{categories.map((c) => (<option key={c._id} value={c._id}>{c.name}</option>))}</select></div>
              <div><label className="text-xs text-dark-400 uppercase tracking-wide mb-2 block">Price Range</label><div className="flex gap-2"><input type="number" placeholder="Min" className="input-field text-sm w-1/2" value={filters.minPrice} onChange={(e) => setFilters((f) => ({ ...f, minPrice: e.target.value }))} /><input type="number" placeholder="Max" className="input-field text-sm w-1/2" value={filters.maxPrice} onChange={(e) => setFilters((f) => ({ ...f, maxPrice: e.target.value }))} /></div></div>
              <button type="submit" className="btn-primary w-full text-sm py-2">Apply Filters</button>
              <button type="button" onClick={resetFilters} className="btn-secondary w-full text-sm py-2">Reset</button>
            </form>
          </div>
        </aside>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-5 bg-dark-800 border border-dark-700 rounded-xl px-4 py-3">
            <p className="text-dark-400 text-sm">{pagination?.total || 0} results</p>
            <div className="flex items-center gap-2"><label className="text-dark-400 text-sm">Sort by:</label><select className="bg-dark-700 border border-dark-600 text-dark-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500" value={filters.sort} onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value, page: 1 }))}>{SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select></div>
          </div>
          {loading ? (<div className="flex justify-center py-24"><Spinner size="lg" /></div>) : items.length === 0 ? (
            <div className="text-center py-24"><div className="w-16 h-16 bg-dark-800 rounded-full flex items-center justify-center mx-auto mb-4"><svg className="w-8 h-8 text-dark-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg></div><p className="text-dark-400 text-lg">No products found</p><button onClick={resetFilters} className="btn-primary mt-4 text-sm">Clear Filters</button></div>
          ) : (<div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">{items.map((p) => <ProductCard key={p._id} product={p} />)}</div>)}
          <Pagination pagination={pagination} onPageChange={(p) => setFilters((f) => ({ ...f, page: p }))} />
        </div>
      </div>
    </div>
  );
}
