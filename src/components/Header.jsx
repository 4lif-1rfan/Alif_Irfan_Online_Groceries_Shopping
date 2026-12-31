import { useEffect, useRef } from 'react';
import {
  MapPin,
  Search,
  X,
  Heart,
  Package,
  ShoppingBag,
  ChevronDown,
} from 'lucide-react';
import { formatPrice } from '../utils/format.js';

export default function Header({
  search,
  onSearchChange,
  cartCount,
  cartSubtotal,
  savedCount,
  orderCount,
  showSavedOnly,
  onToggleSavedOnly,
  onOpenCart,
  onOpenDelivery,
  onOpenOrders,
  onResetHome,
  onApplyPromo,
  deliveryAddress,
  deliveryWindow,
}) {
  const searchRef = useRef(null);

  useEffect(() => {
    function handleKeyDown(e) {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const shortAddress = deliveryAddress.split(',')[0];

  return (
    <>
      <div className="promo-strip" role="region" aria-label="Store promotion">
        <div className="container promo-strip-inner">
          <span>Free same-day chilled delivery on orders over $45 · New shopper? Take 15% off with</span>
          <button
            type="button"
            className="promo-code-chip"
            onClick={() => onApplyPromo('FRESH15')}
            title="Apply promo code FRESH15"
          >
            FRESH15
          </button>
        </div>
      </div>

      <header className="site-header">
        <div className="container header-inner">
          <button
            type="button"
            className="brand-btn"
            onClick={onResetHome}
            aria-label="Alif's online groceries shopping home"
          >
            <svg
              className="brand-mark"
              viewBox="0 0 36 36"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <rect width="36" height="36" rx="10" fill="#1A3C2D" />
              <path
                d="M10 24.5C10 16.5 15.8 10.5 26 10.5C26 20.5 20.2 26 12.2 26C11.4 26 10.7 25.9 10 25.7V24.5Z"
                fill="#D6E8CE"
              />
              <path
                d="M10.5 25.2C13.8 20.7 18.2 17.3 23.8 13.8"
                stroke="#1A3C2D"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
            </svg>
            <span>
              <span className="brand-wordmark">Alif's online groceries shopping</span>
              <span className="brand-tagline">Neighborhood Grocer</span>
            </span>
          </button>

          <button
            type="button"
            className="delivery-pill"
            onClick={onOpenDelivery}
            aria-label={`Change delivery location and time. Currently ${deliveryWindow.day}, ${deliveryWindow.label} to ${deliveryAddress}`}
          >
            <MapPin size={17} className="delivery-pill-icon" aria-hidden="true" />
            <span className="delivery-pill-text">
              <span className="delivery-pill-label">
                {deliveryWindow.day} · {deliveryWindow.label}
              </span>
              <span className="delivery-pill-value">{shortAddress}</span>
            </span>
            <ChevronDown size={15} color="#69736d" aria-hidden="true" />
          </button>

          <div className="search-wrap" role="search">
            <Search size={18} className="search-icon" aria-hidden="true" />
            <label htmlFor="grocery-search" className="sr-only">
              Search fresh groceries, farms, or categories
            </label>
            <input
              ref={searchRef}
              id="grocery-search"
              type="search"
              className="search-input"
              placeholder="Search groceries, farms…"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            {search ? (
              <button
                type="button"
                className="search-clear"
                onClick={() => {
                  onSearchChange('');
                  searchRef.current?.focus();
                }}
                aria-label="Clear search"
              >
                <X size={14} aria-hidden="true" />
              </button>
            ) : (
              <kbd className="search-kbd" aria-hidden="true">/</kbd>
            )}
          </div>

          <div className="header-actions">
            <button
              type="button"
              className={`icon-action-btn ${showSavedOnly ? 'is-active' : ''}`}
              onClick={onToggleSavedOnly}
              aria-pressed={showSavedOnly}
              aria-label={`Saved items (${savedCount})`}
            >
              <Heart
                size={17}
                fill={showSavedOnly ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
              <span className="action-label-hide-sm">Saved</span>
              {savedCount > 0 && <span className="count-dot tabular">{savedCount}</span>}
            </button>

            <button
              type="button"
              className="icon-action-btn"
              onClick={onOpenOrders}
              aria-label={`Order history (${orderCount})`}
            >
              <Package size={17} aria-hidden="true" />
              <span className="action-label-hide-sm">Orders</span>
            </button>

            <button
              type="button"
              className="cart-btn"
              onClick={onOpenCart}
              aria-label={`Open cart, ${cartCount} items, subtotal ${formatPrice(cartSubtotal)}`}
            >
              <ShoppingBag size={18} aria-hidden="true" />
              <span className="action-label-hide-sm tabular">
                {cartCount > 0 ? formatPrice(cartSubtotal) : 'Cart'}
              </span>
              <span className="cart-btn-badge tabular">{cartCount}</span>
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
