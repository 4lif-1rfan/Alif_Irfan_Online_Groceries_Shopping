import { X, Package, RotateCcw } from 'lucide-react';
import { formatPrice } from '../utils/format.js';

export default function OrdersModal({ isOpen, onClose, orders, onReorder }) {
  if (!isOpen) return null;

  return (
    <div
      className="overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="orders-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel modal-panel-sm">
        <div className="panel-header">
          <h2 id="orders-modal-title" className="panel-title">
            <Package size={20} aria-hidden="true" />
            Past Orders
          </h2>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close order history">
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="modal-body">
          {orders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '36px 12px' }}>
              <Package size={32} color="var(--ink-muted)" aria-hidden="true" />
              <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--brand)', margin: '10px 0 6px' }}>
                No orders yet
              </h3>
              <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem', margin: 0 }}>
                Orders placed in this demo will appear here for one-click reordering.
              </p>
            </div>
          ) : (
            orders.map((order) => (
              <article key={order.id} className="order-card">
                <div className="order-card-head">
                  <span className="order-card-id tabular">{order.id}</span>
                  <span className="order-status-pill">{order.status}</span>
                </div>
                <p style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', margin: '0 0 8px' }}>
                  {new Date(order.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}{' '}
                  · {order.window.day}, {order.window.label}
                </p>
                <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)', margin: '0 0 12px' }}>
                  {order.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong className="tabular" style={{ color: 'var(--brand)' }}>
                    {formatPrice(order.total)}
                  </strong>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onReorder(order)}
                  >
                    <RotateCcw size={14} aria-hidden="true" />
                    Reorder all
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
