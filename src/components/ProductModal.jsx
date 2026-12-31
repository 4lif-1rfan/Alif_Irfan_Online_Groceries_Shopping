import { useState } from 'react';
import { X, Star, Heart, Plus, Minus, Leaf, Info } from 'lucide-react';
import { PRODUCTS } from '../data/catalog.js';
import { formatPrice, getDiscountPercent } from '../utils/format.js';

const productMap = new Map(PRODUCTS.map((p) => [p.id, p]));

export default function ProductModal({
  product,
  quantityInCart,
  isSaved,
  onClose,
  onAddMultiple,
  onToggleSave,
  onAddSingle,
}) {
  const [qty, setQty] = useState(1);

  if (!product) return null;

  const discount = getDiscountPercent(product.price, product.compareAtPrice);
  const pairings = (product.pairings || []).map((id) => productMap.get(id)).filter(Boolean);

  return (
    <div
      className="overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="panel-header">
          <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
            {product.origin}
          </span>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close product details">
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="detail-grid">
          <div className="detail-image-wrap">
            <img src={product.image} alt={product.name} />
          </div>

          <div>
            <div className="detail-badges">
              {discount > 0 && <span className="badge badge-sale">Save {discount}%</span>}
              {product.badges.map((badge) => (
                <span
                  key={badge}
                  className={`badge ${
                    badge === 'Organic'
                      ? 'badge-organic'
                      : badge === 'Local'
                      ? 'badge-local'
                      : 'badge-new'
                  }`}
                >
                  {badge}
                </span>
              ))}
            </div>

            <h2 id="product-modal-title" className="detail-title">
              {product.name}
            </h2>

            <div className="detail-meta">
              <span>{product.unit}</span>
              <span>·</span>
              <span className="product-rating tabular">
                <Star size={14} fill="#d69128" color="#d69128" aria-hidden="true" />
                {product.rating.toFixed(1)} ({product.reviews} reviews)
              </span>
            </div>

            <div className="detail-price-row tabular">
              <span className="detail-price">{formatPrice(product.price)}</span>
              {product.compareAtPrice && (
                <span className="price-old" style={{ fontSize: '1rem' }}>
                  {formatPrice(product.compareAtPrice)}
                </span>
              )}
              {quantityInCart > 0 && (
                <span className="badge badge-local">{quantityInCart} in basket</span>
              )}
            </div>

            <p className="detail-desc">{product.description}</p>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '16px' }}>
              <div className="qty-stepper qty-stepper-light" style={{ height: '42px', padding: '4px' }}>
                <button
                  type="button"
                  className="qty-btn"
                  style={{ width: '32px', height: '32px' }}
                  onClick={() => setQty((n) => Math.max(1, n - 1))}
                  aria-label="Decrease quantity"
                >
                  <Minus size={15} aria-hidden="true" />
                </button>
                <span className="qty-value tabular" style={{ minWidth: '28px' }}>
                  {qty}
                </span>
                <button
                  type="button"
                  className="qty-btn"
                  style={{ width: '32px', height: '32px' }}
                  onClick={() => setQty((n) => Math.min(20, n + 1))}
                  aria-label="Increase quantity"
                >
                  <Plus size={15} aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1, height: '42px' }}
                onClick={() => {
                  onAddMultiple(product.id, qty);
                  onClose();
                }}
              >
                Add to basket · <span className="tabular">{formatPrice(product.price * qty)}</span>
              </button>

              <button
                type="button"
                className={`close-btn ${isSaved ? 'wishlist-btn is-saved' : ''}`}
                style={{ position: 'static', width: '42px', height: '42px' }}
                onClick={() => onToggleSave(product.id)}
                aria-pressed={isSaved}
                aria-label={isSaved ? 'Remove from saved' : 'Save item'}
              >
                <Heart size={18} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
              </button>
            </div>

            <div className="nutrition-grid" aria-label="Nutrition highlights per serving">
              {product.nutrition.map((n) => (
                <div key={n.label} className="nutrition-cell">
                  <strong className="tabular">{n.value}</strong>
                  <span>{n.label}</span>
                </div>
              ))}
            </div>

            <p
              style={{
                display: 'flex',
                gap: '8px',
                alignItems: 'flex-start',
                fontSize: '0.82rem',
                color: 'var(--ink-secondary)',
                margin: 0,
              }}
            >
              <Info size={15} style={{ flexShrink: 0, marginTop: '2px', color: 'var(--brand-mid)' }} aria-hidden="true" />
              <span>
                <strong>Storage tip:</strong> {product.storage}
              </span>
            </p>
          </div>
        </div>

        {pairings.length > 0 && (
          <div className="detail-pairings">
            <h3 style={{ margin: 0, fontSize: '0.92rem', color: 'var(--brand)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Leaf size={15} aria-hidden="true" />
              Pairs wonderfully with
            </h3>
            <div className="pairings-row">
              {pairings.map((item) => (
                <div key={item.id} className="pairing-card">
                  <img src={item.image} alt={item.name} />
                  <div className="pairing-info">
                    <div className="pairing-name">{item.name}</div>
                    <div className="pairing-price tabular">{formatPrice(item.price)}</div>
                  </div>
                  <button
                    type="button"
                    className="close-btn"
                    style={{ width: '30px', height: '30px' }}
                    onClick={() => onAddSingle(item.id)}
                    aria-label={`Add ${item.name} to cart`}
                  >
                    <Plus size={14} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
