export const formatPrice = (price) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price);

export const formatDate = (date) =>
  new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(date));

export const truncate = (str, n) => (str?.length > n ? str.slice(0, n) + '...' : str);

export const getStatusColor = (status) => {
  const map = {
    pending: 'badge-warning', processing: 'badge-primary', shipped: 'badge-primary',
    delivered: 'badge-success', cancelled: 'badge-error', paid: 'badge-success',
    failed: 'badge-error', active: 'badge-success', blocked: 'badge-error',
  };
  return map[status] || 'badge-gray';
};

export const calcDiscountPercent = (price, discountPrice) =>
  discountPrice ? Math.round(((price - discountPrice) / price) * 100) : 0;
