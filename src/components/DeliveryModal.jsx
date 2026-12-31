import { X, MapPin, Check } from 'lucide-react';
import { DELIVERY_WINDOWS, NEIGHBORHOODS } from '../data/catalog.js';
import { formatPrice } from '../utils/format.js';

export default function DeliveryModal({
  isOpen,
  onClose,
  address,
  onAddressChange,
  windowId,
  onWindowChange,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delivery-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel modal-panel-sm">
        <div className="panel-header">
          <h2 id="delivery-modal-title" className="panel-title">
            <MapPin size={19} aria-hidden="true" />
            Delivery Location &amp; Time
          </h2>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close delivery settings">
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="modal-body">
          <div className="form-field" style={{ marginBottom: '16px' }}>
            <label htmlFor="custom-address" className="form-label">
              Enter your street address
            </label>
            <input
              id="custom-address"
              className="text-input"
              value={address}
              onChange={(e) => onAddressChange(e.target.value)}
              placeholder="Street, apartment, or neighborhood…"
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <span className="mini-label">Saved local addresses</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {NEIGHBORHOODS.map((addr) => {
                const selected = addr === address;
                return (
                  <button
                    key={addr}
                    type="button"
                    className={`slot-option ${selected ? 'is-active' : ''}`}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
                    onClick={() => onAddressChange(addr)}
                  >
                    <strong style={{ fontWeight: 600 }}>{addr}</strong>
                    {selected && <Check size={16} color="var(--brand)" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <span className="mini-label">Choose a chilled delivery window</span>
            <div className="slot-grid">
              {DELIVERY_WINDOWS.map((slot) => (
                <button
                  key={slot.id}
                  type="button"
                  className={`slot-option ${slot.id === windowId ? 'is-active' : ''}`}
                  onClick={() => onWindowChange(slot.id)}
                >
                  <strong>
                    {slot.day} · {slot.label}
                  </strong>
                  <span>{slot.fee > 0 ? `+${formatPrice(slot.fee)} express` : 'Free over $45'}</span>
                </button>
              ))}
            </div>
          </div>

          <button type="button" className="btn btn-primary btn-full btn-lg" onClick={onClose}>
            Save delivery preferences
          </button>
        </div>
      </div>
    </div>
  );
}
