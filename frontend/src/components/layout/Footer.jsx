import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-dark-900 border-t border-dark-800 mt-auto">
      <div className="page-container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
              </div>
              <span className="font-display font-bold text-xl text-white">ShopVault</span>
            </div>
            <p className="text-dark-400 text-sm leading-relaxed max-w-xs">Premium ecommerce platform for discovering and buying products you love. Secure payments, fast shipping.</p>
          </div>
          <div>
            <h4 className="text-dark-100 font-semibold mb-4 text-sm uppercase tracking-wide">Shop</h4>
            <ul className="space-y-2">{['Products', 'Categories', 'Deals', 'New Arrivals'].map((item) => (<li key={item}><Link to="/products" className="text-dark-400 hover:text-primary-400 transition-colors text-sm">{item}</Link></li>))}</ul>
          </div>
          <div>
            <h4 className="text-dark-100 font-semibold mb-4 text-sm uppercase tracking-wide">Account</h4>
            <ul className="space-y-2">{[['My Orders', '/orders'], ['Profile', '/profile'], ['Cart', '/cart']].map(([label, href]) => (<li key={href}><Link to={href} className="text-dark-400 hover:text-primary-400 transition-colors text-sm">{label}</Link></li>))}</ul>
          </div>
        </div>
        <div className="border-t border-dark-800 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-dark-500 text-sm">&copy; {new Date().getFullYear()} ShopVault. All rights reserved.</p>
          <div className="flex items-center gap-4 text-dark-500 text-sm"><span>Secure payments via</span><span className="text-dark-300 font-semibold">Stripe</span></div>
        </div>
      </div>
    </footer>
  );
}
