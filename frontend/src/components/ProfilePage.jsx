import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CircleUserRound,
  LoaderCircle,
  LogOut,
  PackageOpen,
  RefreshCw,
  ShoppingBag,
} from 'lucide-react';
import { apiUrl } from '../api.js';

function formatPrice(value, currency) {
  const paise = Number(value);
  if (!Number.isSafeInteger(paise) || paise < 0) {
    return 'Price unavailable';
  }

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(paise / 100);
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable';
  }

  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

function ProfilePage({ token, onHome, onSignOut, onSessionExpired }) {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [sessionExpired, setSessionExpired] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    async function loadProfile() {
      setIsLoading(true);
      setError('');
      setSessionExpired(false);

      try {
        const headers = { Authorization: `Bearer ${token}` };
        const [profileResponse, ordersResponse] = await Promise.all([
          fetch(apiUrl('/api/auth/me'), { headers }),
          fetch(apiUrl('/api/orders'), { headers }),
        ]);

        if (profileResponse.status === 401 || ordersResponse.status === 401) {
          if (isCurrent) {
            setSessionExpired(true);
            setError('Your sign-in session has expired. Sign in again to view your account.');
          }
          return;
        }

        let profileData;
        let orderData;
        try {
          [profileData, orderData] = await Promise.all([
            profileResponse.json(),
            ordersResponse.json(),
          ]);
        } catch {
          throw new Error('The server returned an unreadable profile response.');
        }

        if (!profileResponse.ok) {
          throw new Error(profileData?.error || 'Could not load your profile.');
        }
        if (!ordersResponse.ok) {
          throw new Error(orderData?.error || 'Could not load your order history.');
        }
        if (!profileData?.user || !Array.isArray(orderData?.orders)) {
          throw new Error('The server returned incomplete profile or order data.');
        }

        if (isCurrent) {
          setUser(profileData.user);
          setOrders(orderData.orders);
        }
      } catch (requestError) {
        if (isCurrent) {
          setError(
            requestError instanceof TypeError
              ? 'Could not reach the TechMantra server. Check your connection and try again.'
              : requestError instanceof Error
                ? requestError.message
                : 'Could not load your profile. Please try again.',
          );
        }
      } finally {
        if (isCurrent) {
          setIsLoading(false);
        }
      }
    }

    loadProfile();
    return () => {
      isCurrent = false;
    };
  }, [token, refreshKey]);

  const previousProducts = useMemo(() => {
    const products = new Map();
    for (const order of orders) {
      for (const item of Array.isArray(order.items) ? order.items : []) {
        const key = item.product_id || item.product_name;
        if (key && !products.has(key)) {
          products.set(key, item);
        }
      }
    }
    return [...products.values()];
  }, [orders]);

  return (
    <main className="profile-page">
      <header className="profile-topbar">
        <a className="auth-brand" href="/" onClick={(event) => { event.preventDefault(); onHome(); }}>
          <span className="brand-symbol" aria-hidden="true"><span /><span /><span /></span>
          <span className="brand-name">TechMantra</span>
        </a>
        <div className="profile-top-actions">
          <button type="button" className="profile-text-button" onClick={onHome}>
            <ArrowLeft size={15} /> Home
          </button>
          <button type="button" className="profile-text-button" onClick={onSignOut}>
            <LogOut size={15} /> Sign out
          </button>
        </div>
      </header>

      <div className="profile-content">
        <section className="profile-welcome">
          <div className="profile-avatar" aria-hidden="true">
            {user?.name ? getInitials(user.name) : <CircleUserRound size={25} />}
          </div>
          <div>
            <p className="eyebrow"><span className="eyebrow-line" /> YOUR TECHMANTRA ACCOUNT</p>
            <h1>{user ? `Hello, ${user.name.split(' ')[0]}.` : 'Your learning profile.'}</h1>
            <p className="profile-email">{user?.email || 'Loading account details…'}</p>
          </div>
        </section>

        {error && (
          <div className={`profile-alert ${sessionExpired ? 'is-expired' : ''}`} role="alert">
            <p>{error}</p>
            {sessionExpired ? (
              <button type="button" onClick={onSessionExpired}>Sign in again <ArrowRight size={14} /></button>
            ) : (
              <button type="button" onClick={() => setRefreshKey((key) => key + 1)}>
                Try again <RefreshCw size={14} />
              </button>
            )}
          </div>
        )}

        {isLoading ? (
          <div className="profile-loading" role="status">
            <LoaderCircle size={19} className="profile-spinner" />
            Loading your account and orders…
          </div>
        ) : !error && user ? (
          <>
            <section className="profile-stats" aria-label="Account overview">
              <article className="profile-stat">
                <span className="profile-stat-icon"><ShoppingBag size={17} /></span>
                <span className="profile-stat-label">ORDERS</span>
                <strong>{orders.length}</strong>
              </article>
              <article className="profile-stat">
                <span className="profile-stat-icon"><PackageOpen size={17} /></span>
                <span className="profile-stat-label">PRODUCTS IN YOUR ORDERS</span>
                <strong>{previousProducts.length}</strong>
              </article>
              <article className="profile-stat">
                <span className="profile-stat-icon"><CalendarDays size={17} /></span>
                <span className="profile-stat-label">MEMBER SINCE</span>
                <strong>{formatDate(user.created_at)}</strong>
              </article>
            </section>

            <section className="profile-history">
              <div className="profile-section-heading">
                <div>
                  <p className="eyebrow"><span className="eyebrow-line" /> YOUR LEARNING RECORD</p>
                  <h2>Previous orders</h2>
                </div>
                <span>{orders.length} {orders.length === 1 ? 'order' : 'orders'}</span>
              </div>

              {orders.length === 0 ? (
                <div className="profile-empty">
                  <PackageOpen size={25} strokeWidth={1.5} />
                  <h3>Your order history is clear.</h3>
                  <p>When you place an order, its products and status will show up here.</p>
                  <button type="button" onClick={onHome}>
                    Explore courses <ArrowRight size={15} />
                  </button>
                </div>
              ) : (
                <div className="profile-order-list">
                  {orders.map((order) => (
                    <article className="profile-order" key={order.id}>
                      <div className="profile-order-heading">
                        <div>
                          <span className="profile-order-number">ORDER {order.id.slice(0, 8).toUpperCase()}</span>
                          <span className="profile-order-date">{formatDate(order.created_at)}</span>
                        </div>
                        <span className={`order-status status-${order.status}`}>
                          {order.status}
                        </span>
                      </div>
                      <div className="profile-order-items">
                        {(Array.isArray(order.items) ? order.items : []).map((item) => (
                          <div
                            className="profile-order-item"
                            key={`${order.id}-${item.product_id || item.product_name}`}
                          >
                            <span className="order-item-marker"><PackageOpen size={16} /></span>
                            <span className="order-item-name">
                              <strong>{item.product_name}</strong>
                              <small>Quantity: {item.quantity}</small>
                            </span>
                            <span className="order-item-price">
                              {formatPrice(item.line_total_paise, order.currency)}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div className="profile-order-total">
                        <span>Total</span>
                        <strong>{formatPrice(order.total_paise, order.currency)}</strong>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {previousProducts.length > 0 && (
              <section className="profile-products">
                <div className="profile-section-heading">
                  <div>
                    <p className="eyebrow"><span className="eyebrow-line" /> FROM YOUR ORDER HISTORY</p>
                    <h2>Previous products</h2>
                  </div>
                  <span>{previousProducts.length} {previousProducts.length === 1 ? 'product' : 'products'}</span>
                </div>
                <div className="profile-product-list">
                  {previousProducts.map((product) => (
                    <article className="profile-product" key={product.product_id || product.product_name}>
                      <span className="order-item-marker"><PackageOpen size={16} /></span>
                      <strong>{product.product_name}</strong>
                      <span>{formatPrice(product.unit_price_paise, 'INR')}</span>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </>
        ) : null}
      </div>

      <footer className="profile-footer">
        <span>© {new Date().getFullYear()} TechMantra</span>
        <span>Order statuses reflect the current account record. Payments are not connected yet.</span>
      </footer>
    </main>
  );
}

export default ProfilePage;
