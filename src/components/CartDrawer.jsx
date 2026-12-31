import { useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  Tag,
  Truck,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { FREE_DELIVERY_THRESHOLD } from '../data/catalog.js';
import { formatPrice } from '../utils/format.js';

const TIP_OPTIONS = [0, 3, 5, 8];
const SUB_OPTIONS = [
  { id: 'best', label: 'Best match' },
  { id: 'contact', label: 'Text me first' },
  { id: 'refund', label: 'Refund item' },
];

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  itemNotes,
  onUpdateNote,
  onAdd,
  onDecrement,
  onRemove,
  onClear,
  promoInput,
  onPromoInputChange,
  appliedPromo,
  promoError,
  onApplyPromo,
  onRemovePromo,
  substitution,
  onSubstitutionChange,
  tip,
  onTipChange,
  totals,
  deliveryWindow,
  onCheckout,
}) {
  const [showNoteFor, setShowNoteFor] = useState({});

  if (!isOpen) return null;

  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - totals.subtotal);
  const progressPct = Math.min(100, (totals.subtotal / FREE_DELIVERY_THRESHOLD) * 100);

  return (
    <div
      className="overlay overlay-drawer"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="drawer-panel">
        <div className="panel-header">
          <h2 id="cart-drawer-title" className="panel-title">
            <ShoppingBag size={20} aria-hidden="true" />
            Your Basket
            <span style={{ fontSize: '0.88rem', fontWeight: 500, color: 'var(--ink-muted)' }}>
              ({totals.itemCount})
            </span>
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {items.length > 0 && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={onClear}>
                Clear
              </button>
            )}
            <button type="button" className="close-btn" onClick={onClose} aria-label="Close basket">
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="delivery-progress">
          <div className={`delivery-progress-text ${remainingForFree === 0 ? 'is-unlocked' : ''}`}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              {remainingForFree === 0 ? (
                <>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  Free same-day delivery unlocked!
                </>
              ) : (
                <>
                  <Truck size={15} aria-hidden="true" />
                  Add <strong className="tabular">{formatPrice(remainingForFree)}</strong> for free delivery
                </>
              )}
            </span>
            <span className="tabular">{Math.round(progressPct)}%</span>
          </div>
          <div className="progress-track" aria-hidden="true">
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        <div className="drawer-body">
          {items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '64px 20px' }}>
              <div
                style={{
                  width: '58px',
                  height: '58px',
                  borderRadius: '50%',
                  background: 'var(--bg-subtle)',
                  display: 'inline-grid',
                  placeItems: 'center',
                  color: 'var(--ink-muted)',
                  marginBottom: '14px',
                }}
              >
                <ShoppingBag size={26} aria-hidden="true" />
              </div>
              <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--brand)', margin: '0 0 6px' }}>
                Your basket is empty
              </h3>
              <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem', margin: '0 0 18px' }}>
                Explore morning-picked produce, warm bakery loaves, and farm dairy.
              </p>
              <button type="button" className="btn btn-primary" onClick={onClose}>
                Start shopping
              </button>
            </div>
          ) : (
            <>
              {items.map(({ product, qty }) => (
                <div key={product.id} className="cart-item">
                  <img src={product.image} alt={product.name} className="cart-item-img" />
                  <div>
                    <div className="cart-item-top">
                      <p className="cart-item-name">{product.name}</p>
                      <button
                        type="button"
                        className="cart-remove-btn"
                        onClick={() => onRemove(product.id)}
                        aria-label={`Remove ${product.name} from basket`}
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    </div>
                    <p className="cart-item-unit">{product.unit}</p>
                    <div className="cart-item-bottom">
                      <div className="qty-stepper qty-stepper-light">
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() => onDecrement(product.id)}
                          aria-label={`Decrease quantity of ${product.name}`}
                        >
                          <Minus size={13} aria-hidden="true" />
                        </button>
                        <span className="qty-value tabular">{qty}</span>
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() => onAdd(product.id)}
                          aria-label={`Increase quantity of ${product.name}`}
                        >
                          <Plus size={13} aria-hidden="true" />
                        </button>
                      </div>
                      <span className="cart-item-price tabular">
                        {formatPrice(product.price * qty)}
                      </span>
                    </div>

                    {showNoteFor[product.id] || itemNotes[product.id] ? (
                      <input
                        type="text"
                        className="cart-note-input"
                        placeholder="Add shopper note (e.g. firm & green, extra ripe)…"
                        value={itemNotes[product.id] || ''}
                        onChange={(e) => onUpdateNote(product.id, e.target.value)}
                        aria-label={`Shopper note for ${product.name}`}
                      />
                    ) : (
                      <button
                        type="button"
                        style={{
                          background: 'transparent',
                          border: 'none',
                          padding: '4px 0 0',
                          fontSize: '0.75rem',
                          color: 'var(--brand-mid)',
                          fontWeight: 600,
                        }}
                        onClick={() =>
                          setShowNoteFor((prev) => ({ ...prev, [product.id]: true }))
                        }
                      >
                        + Add shopper note
                      </button>
                    )}
                  </div>
                </div>
              ))}

              <div className="drawer-extras">
                <div>
                  <span className="mini-label">Promo code</span>
                  <form
                    className="promo-row"
                    onSubmit={(e) => {
                      e.preventDefault();
                      onApplyPromo(promoInput);
                    }}
                  >
                    <input
                      type="text"
                      className="text-input"
                      placeholder="Try FRESH15 or WELCOME10"
                      value={promoInput}
                      onChange={(e) => onPromoInputChange(e.target.value.toUpperCase())}
                      aria-label="Promo code"
                    />
                    <button type="submit" className="btn btn-secondary btn-sm">
                      Apply
                    </button>
                  </form>
                  {appliedPromo && (
                    <div className="promo-feedback is-ok">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        <Tag size={13} aria-hidden="true" />
                        {appliedPromo.code}: {appliedPromo.label}
                      </span>
                      <button
                        type="button"
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: 'var(--ink-muted)',
                          textDecoration: 'underline',
                          fontSize: '0.76rem',
                        }}
                        onClick={onRemovePromo}
                      >
                        Remove
                      </button>
                    </div>
                  )}
                  {promoError && <div className="promo-feedback is-err">{promoError}</div>}
                </div>

                <div>
                  <span className="mini-label">If an item is out of stock</span>
                  <div className="pill-group" role="radiogroup" aria-label="Substitution preference">
                    {SUB_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={substitution === opt.id}
                        className={`seg-pill ${substitution === opt.id ? 'is-active' : ''}`}
                        onClick={() => onSubstitutionChange(opt.id)}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="mini-label">Shopper &amp; courier tip (100% goes to them)</span>
                  <div className="pill-group" role="radiogroup" aria-label="Driver tip">
                    {TIP_OPTIONS.map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        role="radio"
                        aria-checked={tip === amt}
                        className={`seg-pill tabular ${tip === amt ? 'is-active' : ''}`}
                        onClick={() => onTipChange(amt)}
                      >
                        {amt === 0 ? 'None' : formatPrice(amt)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="drawer-footer">
            <div className="summary-lines tabular">
              <div className="summary-row">
                <span>Subtotal</span>
                <span>{formatPrice(totals.subtotal)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="summary-row is-discount">
                  <span>Promo ({appliedPromo?.code})</span>
                  <span>−{formatPrice(totals.discount)}</span>
                </div>
              )}
              <div className="summary-row">
                <span>Delivery ({deliveryWindow.day})</span>
                <span>{totals.deliveryFee === 0 ? 'FREE' : formatPrice(totals.deliveryFee)}</span>
              </div>
              {tip > 0 && (
                <div className="summary-row">
                  <span>Courier tip</span>
                  <span>{formatPrice(tip)}</span>
                </div>
              )}
              <div className="summary-row">
                <span>Estimated tax</span>
                <span>{formatPrice(totals.tax)}</span>
              </div>
              <div className="summary-row is-total">
                <span>Estimated total</span>
                <span>{formatPrice(totals.total)}</span>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-lg btn-full"
              onClick={onCheckout}
            >
              Proceed to Checkout
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
