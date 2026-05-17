export default function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.pages <= 1) return null;
  const { page, pages } = pagination;
  const range = [];
  for (let i = Math.max(1, page - 2); i <= Math.min(pages, page + 2); i++) range.push(i);

  return (
    <div className="flex items-center justify-center gap-2 mt-8">
      <button onClick={() => onPageChange(page - 1)} disabled={page === 1} className="px-3 py-2 rounded-lg bg-dark-800 border border-dark-700 text-dark-300 hover:text-white hover:border-primary-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all">‹</button>
      {range[0] > 1 && (<><button onClick={() => onPageChange(1)} className="px-3 py-2 rounded-lg bg-dark-800 border border-dark-700 text-dark-300 hover:text-white hover:border-primary-500 transition-all">1</button>{range[0] > 2 && <span className="text-dark-500">…</span>}</>)}
      {range.map((p) => (<button key={p} onClick={() => onPageChange(p)} className={`px-3 py-2 rounded-lg border transition-all ${p === page ? 'bg-primary-500 border-primary-500 text-white' : 'bg-dark-800 border-dark-700 text-dark-300 hover:text-white hover:border-primary-500'}`}>{p}</button>))}
      {range[range.length - 1] < pages && (<>{range[range.length - 1] < pages - 1 && <span className="text-dark-500">…</span>}<button onClick={() => onPageChange(pages)} className="px-3 py-2 rounded-lg bg-dark-800 border border-dark-700 text-dark-300 hover:text-white hover:border-primary-500 transition-all">{pages}</button></>)}
      <button onClick={() => onPageChange(page + 1)} disabled={page === pages} className="px-3 py-2 rounded-lg bg-dark-800 border border-dark-700 text-dark-300 hover:text-white hover:border-primary-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all">›</button>
    </div>
  );
}
