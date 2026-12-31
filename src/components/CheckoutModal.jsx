import { useEffect, useState } from 'react';
import {
  X,
  Check,
  CheckCircle2,
  ShieldAlert,
  CreditCard,
  Truck,
  ShoppingBasket,
  Home,
  ArrowLeft,
  ArrowRight,
  Lock,
} from 'lucide-react';
import { DELIVERY_WINDOWS } from '../data/catalog.js';
import { formatPrice } from '../utils/format.js';

const TRACK_STAGES = [
  { id: 'confirmed', label: 'Confirmed', icon: Check },
  { id: 'picking', label: 'Picking Fresh', icon: ShoppingBasket },
  { id: 'transit', label: 'Out for Drop', icon: Truck },
  { id: 'delivered', label: 'Delivered', icon: Home },
];

export default function CheckoutModal({
  isOpen,
  onClose,
  items,
  totals,
  deliveryAddress,
  deliveryWindow,
  onDeliveryAddressChange,
  onDeliveryWindowChange,
  onPlaceOrder,
  confirmedOrder,
}) {
  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState('Jordan Rivera');
  const [phone, setPhone] = useState('(555) 234-8910');
  const [address, setAddress] = useState(deliveryAddress);
  const [instructions, setInstructions] = useState('Leave on the covered porch beside the planter.');
  const [contactless, setContactless] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('09/28');
  const [cardCvc, setCardCvc] = useState('842');
  const [errors, setErrors] = useState({});
  const [trackerStep, setTrackerStep] = useState(0);

  useEffect(() => {
    setAddress(deliveryAddress);
  }, [deliveryAddress]);

  useEffect(() => {
    if (confirmedOrder) {
      setStep(3);
      setTrackerStep(0);
      const t1 = setTimeout(() => setTrackerStep(1), 2200);
      const t2 = setTimeout(() => setTrackerStep(2), 5200);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
    return undefined;
  }, [confirmedOrder]);

  useEffect(() => {
    if (!isOpen && !confirmedOrder) {
      setStep(1);
      setErrors({});
    }
  }, [isOpen, confirmedOrder]);

  if (!isOpen) return null;

  function validateStep1() {
    const next = {};
    if (!fullName.trim()) next.fullName = 'Please enter a recipient name.';
    if (!address.trim() || address.trim().length < 6) next.address = 'Please enter a delivery street address.';
    if (!phone.trim() || phone.replace(/\D/g, '').length < 7) next.phone = 'Enter a valid phone number for drop updates.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function validateStep2() {
    const next = {};
    if (paymentMethod === 'card') {
      if (cardNumber.trim().length < 12) next.cardNumber = 'Enter a valid demo card number.';
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry.trim())) next.cardExpiry = 'Use MM/YY format.';
      if (cardCvc.replace(/\D/g, '').length < 3) next.cardCvc = 'Enter 3–4 digits.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleContinue() {
    if (validateStep1()) {
      onDeliveryAddressChange(address.trim());
      setStep(2);
    }
  }

  function handleSubmitOrder(e) {
    e.preventDefault();
    if (!validateStep2()) return;
    onPlaceOrder({
      customerName: fullName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      instructions: instructions.trim(),
      contactless,
      paymentMethod: paymentMethod === 'card' ? 'Demo Card ••4242' : 'Express Wallet (Demo)',
    });
  }

  return (
    <div
      className="overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel" style={{ maxWidth: '680px' }}>
        <div className="panel-header">
          <h2 id="checkout-title" className="panel-title">
            {step === 3 ? 'Order Confirmed' : 'Checkout'}
          </h2>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close checkout">
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="checkout-steps" aria-label="Checkout progress">
          {[
            { num: 1, label: 'Delivery' },
            { num: 2, label: 'Payment' },
            { num: 3, label: 'Confirmed' },
          ].map((s) => (
            <div
              key={s.num}
              className={`step-pill ${step === s.num ? 'is-active' : ''} ${step > s.num ? 'is-done' : ''}`}
            >
              <span className="step-num">
                {step > s.num ? <Check size={12} aria-hidden="true" /> : s.num}
              </span>
              {s.label}
            </div>
          ))}
        </div>

        <div className="modal-body">
          {step === 1 && (
            <div>
              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="co-name" className="form-label">Full name</label>
                  <input
                    id="co-name"
                    className="text-input"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                  {errors.fullName && <span className="form-error">{errors.fullName}</span>}
                </div>

                <div className="form-field">
                  <label htmlFor="co-phone" className="form-label">Mobile for arrival texts</label>
                  <input
                    id="co-phone"
                    className="text-input"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                  {errors.phone && <span className="form-error">{errors.phone}</span>}
                </div>

                <div className="form-field is-full">
                  <label htmlFor="co-address" className="form-label">Delivery address</label>
                  <input
                    id="co-address"
                    className="text-input"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                  {errors.address && <span className="form-error">{errors.address}</span>}
                </div>

                <div className="form-field is-full">
                  <span className="form-label">Select delivery window</span>
                  <div className="slot-grid">
                    {DELIVERY_WINDOWS.map((slot) => (
                      <button
                        key={slot.id}
                        type="button"
                        className={`slot-option ${deliveryWindow.id === slot.id ? 'is-active' : ''}`}
                        onClick={() => onDeliveryWindowChange(slot.id)}
                      >
                        <strong>
                          {slot.day} · {slot.label}
                        </strong>
                        <span>{slot.fee > 0 ? `+${formatPrice(slot.fee)} express fee` : 'Standard chilled slot'}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-field is-full">
                  <label htmlFor="co-notes" className="form-label">Drop-off instructions (optional)</label>
                  <textarea
                    id="co-notes"
                    rows={2}
                    className="textarea-input"
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                  />
                </div>

                <div className="form-field is-full">
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.88rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={contactless}
                      onChange={(e) => setContactless(e.target.checked)}
                    />
                    Contactless doorstep drop-off (we&apos;ll send a photo when delivered)
                  </label>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '22px', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
                <div className="tabular">
                  <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', display: 'block' }}>
                    {items.reduce((s, x) => s + x.qty, 0)} items total
                  </span>
                  <strong style={{ fontSize: '1.15rem', color: 'var(--brand)' }}>
                    {formatPrice(totals.total)}
                  </strong>
                </div>
                <button type="button" className="btn btn-primary btn-lg" onClick={handleContinue}>
                  Continue to payment
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <form onSubmit={handleSubmitOrder}>
              <div className="demo-banner" role="note">
                <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: '1px' }} aria-hidden="true" />
                <span>
                  <strong>Demo checkout:</strong> No real payment is processed or transmitted. Sample card details are pre-filled so you can test the full order confirmation flow.
                </span>
              </div>

              <div className="pill-group" style={{ marginBottom: '16px' }} role="radiogroup" aria-label="Payment method">
                <button
                  type="button"
                  role="radio"
                  aria-checked={paymentMethod === 'card'}
                  className={`seg-pill ${paymentMethod === 'card' ? 'is-active' : ''}`}
                  onClick={() => setPaymentMethod('card')}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '10px' }}
                >
                  <CreditCard size={16} aria-hidden="true" />
                  Credit / Debit Card
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={paymentMethod === 'wallet'}
                  className={`seg-pill ${paymentMethod === 'wallet' ? 'is-active' : ''}`}
                  onClick={() => setPaymentMethod('wallet')}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '10px' }}
                >
                  <Lock size={15} aria-hidden="true" />
                  Express Wallet
                </button>
              </div>

              {paymentMethod === 'card' && (
                <div className="form-grid" style={{ marginBottom: '18px' }}>
                  <div className="form-field is-full">
                    <label htmlFor="co-card" className="form-label">Card number</label>
                    <input
                      id="co-card"
                      className="text-input tabular"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                    />
                    {errors.cardNumber && <span className="form-error">{errors.cardNumber}</span>}
                  </div>
                  <div className="form-field">
                    <label htmlFor="co-exp" className="form-label">Expiry (MM/YY)</label>
                    <input
                      id="co-exp"
                      className="text-input tabular"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                    />
                    {errors.cardExpiry && <span className="form-error">{errors.cardExpiry}</span>}
                  </div>
                  <div className="form-field">
                    <label htmlFor="co-cvc" className="form-label">Security code</label>
                    <input
                      id="co-cvc"
                      className="text-input tabular"
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value)}
                    />
                    {errors.cardCvc && <span className="form-error">{errors.cardCvc}</span>}
                  </div>
                </div>
              )}

              <div
                style={{
                  background: 'var(--bg)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '14px 16px',
                }}
              >
                <div className="summary-lines tabular" style={{ marginBottom: 0 }}>
                  <div className="summary-row">
                    <span>Delivering to</span>
                    <span style={{ fontWeight: 600, color: 'var(--ink)' }}>{address.split(',')[0]}</span>
                  </div>
                  <div className="summary-row">
                    <span>Window</span>
                    <span>
                      {deliveryWindow.day}, {deliveryWindow.label}
                    </span>
                  </div>
                  <div className="summary-row">
                    <span>Subtotal</span>
                    <span>{formatPrice(totals.subtotal)}</span>
                  </div>
                  {totals.discount > 0 && (
                    <div className="summary-row is-discount">
                      <span>Discount</span>
                      <span>−{formatPrice(totals.discount)}</span>
                    </div>
                  )}
                  <div className="summary-row">
                    <span>Delivery &amp; Tax{totals.tip > 0 ? ' + Tip' : ''}</span>
                    <span>{formatPrice(totals.deliveryFee + totals.tax + totals.tip)}</span>
                  </div>
                  <div className="summary-row is-total">
                    <span>Total to place</span>
                    <span>{formatPrice(totals.total)}</span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', gap: '12px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setStep(1)}>
                  <ArrowLeft size={16} aria-hidden="true" />
                  Back
                </button>
                <button type="submit" className="btn btn-primary btn-lg" style={{ flex: 1 }}>
                  Place demo order · <span className="tabular">{formatPrice(totals.total)}</span>
                </button>
              </div>
            </form>
          )}

          {step === 3 && confirmedOrder && (
            <div>
              <div className="confirm-hero">
                <div className="confirm-icon">
                  <CheckCircle2 size={32} aria-hidden="true" />
                </div>
                <h3>Thank you, {confirmedOrder.customerName.split(' ')[0]}!</h3>
                <p style={{ color: 'var(--ink-secondary)', margin: 0 }}>
                  Order <strong className="tabular">{confirmedOrder.id}</strong> is scheduled for{' '}
                  <strong>
                    {confirmedOrder.window.day}, {confirmedOrder.window.label}
                  </strong>
                  .
                </p>
              </div>

              <div className="tracker-list" aria-label="Live order status simulation">
                {TRACK_STAGES.map((st, idx) => {
                  const Icon = st.icon;
                  const state = idx < trackerStep ? 'is-done' : idx === trackerStep ? 'is-active' : '';
                  return (
                    <div key={st.id} className={`tracker-step ${state}`}>
                      <span className="tracker-dot">
                        <Icon size={15} aria-hidden="true" />
                      </span>
                      <span className="tracker-label">{st.label}</span>
                    </div>
                  );
                })}
              </div>

              <div
                style={{
                  background: 'var(--bg)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '14px 16px',
                  marginBottom: '20px',
                }}
              >
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--ink-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Order Receipt ({confirmedOrder.items.reduce((s, i) => s + i.qty, 0)} items)
                </div>
                {confirmedOrder.items.map((item) => (
                  <div
                    key={item.id}
                    className="summary-row tabular"
                    style={{ fontSize: '0.86rem', marginBottom: '4px' }}
                  >
                    <span>
                      {item.qty}× {item.name}
                    </span>
                    <span>{formatPrice(item.price * item.qty)}</span>
                  </div>
                ))}
                <div className="summary-row is-total tabular">
                  <span>Total Paid (Demo)</span>
                  <span>{formatPrice(confirmedOrder.total)}</span>
                </div>
              </div>

              <button type="button" className="btn btn-primary btn-lg btn-full" onClick={onClose}>
                Continue shopping
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
