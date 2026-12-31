import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Leaf,
  RotateCcw,
  Sparkles,
  Tag,
  Sprout,
  Heart,
} from 'lucide-react';
import {
  BASE_DELIVERY_FEE,
  CATEGORIES,
  DELIVERY_WINDOWS,
  FREE_DELIVERY_THRESHOLD,
  NEIGHBORHOODS,
  PRODUCTS,
  PROMO_CODES,
  TAX_RATE,
} from './data/catalog.js';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import BundlesSection from './components/BundlesSection.jsx';
import ProductCard from './components/ProductCard.jsx';
import ProductModal from './components/ProductModal.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import CheckoutModal from './components/CheckoutModal.jsx';
import DeliveryModal from './components/DeliveryModal.jsx';
import OrdersModal from './components/OrdersModal.jsx';

const STORAGE_KEY = 'verdant_market_state_v1';
const productMap = new Map(PRODUCTS.map((p) => [p.id, p]));

const FILTER_DEFS = [
  { id: 'sale', label: 'Weekly Deals', isSale: true },
  { id: 'organic', label: 'Organic' },
  { id: 'local', label: 'Local Farm' },
  { id: 'vegan', label: 'Vegan' },
  { id: 'under6', label: 'Under $6' },
];

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) || {};
  } catch {
    return {};
  }
}

export default function App() {
  const saved = useMemo(() => loadSavedState(), []);

  const [cart, setCart] = useState(saved.cart || { 'heirloom-tomatoes': 1, 'country-sourdough': 1 });
  const [itemNotes, setItemNotes] = useState(saved.itemNotes || {});
  const [savedIds, setSavedIds] = useState(saved.savedIds || ['blood-oranges']);
  const [orders, setOrders] = useState(saved.orders || []);
  const [deliveryAddress, setDeliveryAddress] = useState(
    saved.deliveryAddress || NEIGHBORHOODS[0]
  );
  const [windowId, setWindowId] = useState(saved.windowId || 'today-pm');
  const [promoCode, setPromoCode] = useState(saved.promoCode || '');
  const [substitution, setSubstitution] = useState('best');
  const [tip, setTip] = useState(3);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [activeFilters, setActiveFilters] = useState([]);
  const [sortBy, setSortBy] = useState('featured');
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  const [promoInput, setPromoInput] = useState(saved.promoCode || '');
  const [promoError, setPromoError] = useState('');

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isDeliveryOpen, setIsDeliveryOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const catalogRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          cart,
          itemNotes,
          savedIds,
          orders,
          deliveryAddress,
          windowId,
          promoCode,
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [cart, itemNotes, savedIds, orders, deliveryAddress, windowId, promoCode]);

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'Escape') {
        if (selectedProduct) setSelectedProduct(null);
        else if (isCheckoutOpen) setIsCheckoutOpen(false);
        else if (isDeliveryOpen) setIsDeliveryOpen(false);
        else if (isOrdersOpen) setIsOrdersOpen(false);
        else if (isCartOpen) setIsCartOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProduct, isCheckoutOpen, isDeliveryOpen, isOrdersOpen, isCartOpen]);

  function showToast(message, tone = 'default') {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, tone, id: Date.now() });
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  }

  const deliveryWindow = useMemo(
    () => DELIVERY_WINDOWS.find((w) => w.id === windowId) || DELIVERY_WINDOWS[1],
    [windowId]
  );

  const cartItems = useMemo(
    () =>
      Object.entries(cart)
        .filter(([id, qty]) => qty > 0 && productMap.has(id))
        .map(([id, qty]) => ({ product: productMap.get(id), qty })),
    [cart]
  );

  const appliedPromo = promoCode ? PROMO_CODES[promoCode] || null : null;

  const totals = useMemo(() => {
    const itemCount = cartItems.reduce((sum, i) => sum + i.qty, 0);
    const subtotal = cartItems.reduce((sum, i) => sum + i.product.price * i.qty, 0);

    let discount = 0;
    if (appliedPromo && subtotal >= appliedPromo.minSubtotal) {
      discount =
        appliedPromo.type === 'percent'
          ? (subtotal * appliedPromo.value) / 100
          : Math.min(subtotal, appliedPromo.value);
    }

    const baseFee =
      subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : BASE_DELIVERY_FEE;
    const deliveryFee = subtotal === 0 ? 0 : baseFee + deliveryWindow.fee;
    const taxable = Math.max(0, subtotal - discount);
    const tax = taxable * TAX_RATE;
    const total = subtotal === 0 ? 0 : taxable + deliveryFee + tax + tip;

    return { itemCount, subtotal, discount, deliveryFee, tax, tip, total };
  }, [cartItems, appliedPromo, deliveryWindow.fee, tip]);

  const categoryCounts = useMemo(() => {
    const counts = { all: PRODUCTS.length };
    PRODUCTS.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, []);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    const list = PRODUCTS.filter((product) => {
      if (showSavedOnly && !savedIds.includes(product.id)) return false;
      if (category !== 'all' && product.category !== category) return false;

      if (query) {
        const haystack = [
          product.name,
          product.origin,
          product.category,
          product.description,
          ...product.badges,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      for (const f of activeFilters) {
        if (f === 'sale' && !product.compareAtPrice) return false;
        if (f === 'under6' && product.price >= 6) return false;
        if ((f === 'organic' || f === 'local' || f === 'vegan') && !product.dietary.includes(f)) {
          return false;
        }
      }

      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating') sorted.sort((a, b) => b.rating - a.rating);
    else if (sortBy === 'savings') {
      sorted.sort((a, b) => {
        const sa = a.compareAtPrice ? a.compareAtPrice - a.price : 0;
        const sb = b.compareAtPrice ? b.compareAtPrice - b.price : 0;
        return sb - sa;
      });
    }
    return sorted;
  }, [search, category, activeFilters, sortBy, showSavedOnly, savedIds]);

  function addItem(productId, count = 1) {
    const product = productMap.get(productId);
    if (!product) return;
    setCart((prev) => ({ ...prev, [productId]: (prev[productId] || 0) + count }));
    showToast(count > 1 ? `Added ${count}× ${product.name}` : `Added ${product.name}`);
  }

  function decrementItem(productId) {
    setCart((prev) => {
      const nextQty = (prev[productId] || 0) - 1;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      }
      return { ...prev, [productId]: nextQty };
    });
  }

  function removeItem(productId) {
    const product = productMap.get(productId);
    setCart((prev) => {
      const copy = { ...prev };
      delete copy[productId];
      return copy;
    });
    if (product) showToast(`Removed ${product.name}`);
  }

  function clearCart() {
    setCart({});
    showToast('Basket cleared');
  }

  function addBundle(bundle) {
    setCart((prev) => {
      const next = { ...prev };
      bundle.productIds.forEach((id) => {
        next[id] = (next[id] || 0) + 1;
      });
      return next;
    });
    showToast(`Added ${bundle.title} (${bundle.productIds.length} items)`);
  }

  function toggleSave(productId) {
    const product = productMap.get(productId);
    setSavedIds((prev) => {
      const exists = prev.includes(productId);
      if (product) {
        showToast(exists ? `Removed ${product.name} from saved` : `Saved ${product.name}`);
      }
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  }

  function toggleFilter(filterId) {
    setActiveFilters((prev) =>
      prev.includes(filterId) ? prev.filter((f) => f !== filterId) : [...prev, filterId]
    );
  }

  function handleApplyPromo(rawCode) {
    const code = (rawCode || '').trim().toUpperCase();
    setPromoInput(code);
    if (!code) {
      setPromoError('Enter a code such as FRESH15 or WELCOME10.');
      return;
    }
    const found = PROMO_CODES[code];
    if (!found) {
      setPromoError(`Code "${code}" wasn't recognized. Try FRESH15 or WELCOME10.`);
      return;
    }
    if (totals.subtotal > 0 && totals.subtotal < found.minSubtotal) {
      setPromoError(`${code} requires at least $${found.minSubtotal} in your basket.`);
      return;
    }
    setPromoCode(code);
    setPromoError('');
    showToast(`Promo ${code} applied — ${found.label}!`, 'accent');
  }

  function handleRemovePromo() {
    setPromoCode('');
    setPromoInput('');
    setPromoError('');
    showToast('Promo code removed');
  }

  function handlePlaceOrder(details) {
    const newOrder = {
      id: `#VD-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      status: 'Confirmed · Preparing',
      window: deliveryWindow,
      address: details.address,
      customerName: details.customerName,
      paymentMethod: details.paymentMethod,
      items: cartItems.map(({ product, qty }) => ({
        id: product.id,
        name: product.name,
        price: product.price,
        qty,
      })),
      total: totals.total,
    };
    setOrders((prev) => [newOrder, ...prev]);
    setConfirmedOrder(newOrder);
    setCart({});
    setItemNotes({});
  }

  function handleReorder(order) {
    setCart((prev) => {
      const next = { ...prev };
      order.items.forEach((item) => {
        if (productMap.has(item.id)) {
          next[item.id] = (next[item.id] || 0) + item.qty;
        }
      });
      return next;
    });
    setIsOrdersOpen(false);
    setIsCartOpen(true);
    showToast(`Re-added items from ${order.id}`);
  }

  function scrollToCatalog() {
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function resetAllFilters() {
    setSearch('');
    setCategory('all');
    setActiveFilters([]);
    setShowSavedOnly(false);
    setSortBy('featured');
  }

  const hasActiveFilters =
    search.trim() !== '' ||
    category !== 'all' ||
    activeFilters.length > 0 ||
    showSavedOnly;

  return (
    <div>
      <Header
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          if (val.trim()) scrollToCatalog();
        }}
        cartCount={totals.itemCount}
        cartSubtotal={totals.subtotal}
        savedCount={savedIds.length}
        orderCount={orders.length}
        showSavedOnly={showSavedOnly}
        onToggleSavedOnly={() => {
          setShowSavedOnly((v) => !v);
          scrollToCatalog();
        }}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenDelivery={() => setIsDeliveryOpen(true)}
        onOpenOrders={() => setIsOrdersOpen(true)}
        onResetHome={() => {
          resetAllFilters();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onApplyPromo={(code) => {
          handleApplyPromo(code);
          setIsCartOpen(true);
        }}
        deliveryAddress={deliveryAddress}
        deliveryWindow={deliveryWindow}
      />

      <main>
        <Hero
          deliveryWindow={deliveryWindow}
          onShopProduce={() => {
            setCategory('produce');
            setShowSavedOnly(false);
            setActiveFilters([]);
            scrollToCatalog();
          }}
          onShopDeals={() => {
            setCategory('all');
            setShowSavedOnly(false);
            setActiveFilters(['sale']);
            scrollToCatalog();
          }}
        />

        <BundlesSection onAddBundle={addBundle} />

        <section
          ref={catalogRef}
          id="catalog"
          className="catalog-section"
          aria-labelledby="catalog-heading"
        >
          <div className="container">
            <div className="section-header">
              <div>
                <p className="section-kicker">
                  {showSavedOnly ? 'Your Favorites' : 'Today’s Harvest Stand'}
                </p>
                <h2 id="catalog-heading" className="section-title">
                  {showSavedOnly
                    ? 'Saved groceries'
                    : CATEGORIES.find((c) => c.id === category)?.label || 'All Groceries'}
                </h2>
              </div>
              {hasActiveFilters && (
                <button type="button" className="btn btn-ghost btn-sm" onClick={resetAllFilters}>
                  <RotateCcw size={14} aria-hidden="true" />
                  Reset filters
                </button>
              )}
            </div>

            <nav className="category-rail" aria-label="Grocery categories">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`category-pill ${category === cat.id && !showSavedOnly ? 'is-active' : ''}`}
                  onClick={() => {
                    setCategory(cat.id);
                    setShowSavedOnly(false);
                  }}
                >
                  {cat.label}
                  <span className="category-count tabular">{categoryCounts[cat.id] || 0}</span>
                </button>
              ))}
            </nav>

            <div className="filter-toolbar">
              <div className="filter-chips" role="group" aria-label="Dietary and price filters">
                {FILTER_DEFS.map((f) => {
                  const active = activeFilters.includes(f.id);
                  return (
                    <button
                      key={f.id}
                      type="button"
                      aria-pressed={active}
                      className={`filter-chip ${f.isSale ? 'filter-chip-sale' : ''} ${
                        active ? 'is-active' : ''
                      }`}
                      onClick={() => toggleFilter(f.id)}
                    >
                      {f.id === 'sale' && <Tag size={13} aria-hidden="true" />}
                      {f.id === 'organic' && <Leaf size={13} aria-hidden="true" />}
                      {f.id === 'local' && <Sprout size={13} aria-hidden="true" />}
                      {f.id === 'under6' && <Sparkles size={13} aria-hidden="true" />}
                      {f.label}
                    </button>
                  );
                })}
              </div>

              <div className="filter-right">
                <span className="result-count tabular">
                  {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'}
                </span>
                <label htmlFor="sort-products" className="sr-only">
                  Sort groceries
                </label>
                <select
                  id="sort-products"
                  className="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                  <option value="savings">Biggest Savings</option>
                </select>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="empty-state">
                {showSavedOnly ? (
                  <Heart size={32} color="var(--ink-muted)" aria-hidden="true" />
                ) : (
                  <Leaf size={32} color="var(--ink-muted)" aria-hidden="true" />
                )}
                <h3>
                  {showSavedOnly
                    ? 'No saved groceries yet'
                    : 'No items matched your search'}
                </h3>
                <p>
                  {showSavedOnly
                    ? 'Tap the heart icon on any item to keep it handy for weekly reorders.'
                    : 'Try clearing a filter or searching for another ingredient or farm name.'}
                </p>
                <button type="button" className="btn btn-primary" onClick={resetAllFilters}>
                  Browse all groceries
                </button>
              </div>
            ) : (
              <div className="product-grid">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    quantity={cart[product.id] || 0}
                    isSaved={savedIds.includes(product.id)}
                    onAdd={addItem}
                    onDecrement={decrementItem}
                    onToggleSave={toggleSave}
                    onOpenDetail={setSelectedProduct}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div className="brand-wordmark" style={{ marginBottom: '8px' }}>Alif's online groceries shopping</div>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ink-secondary)', maxWidth: '34ch', lineHeight: 1.6 }}>
                Your neighborhood farm-to-door grocer. Fresh organic harvests, warm bakery
                loaves, and pasture-raised dairy delivered cold in electric vans.
              </p>
            </div>
            <div>
              <h3 className="footer-heading">Shop</h3>
              <ul className="footer-list">
                <li>Fresh Produce</li>
                <li>Bakery &amp; Bread</li>
                <li>Dairy &amp; Eggs</li>
                <li>Breakfast &amp; Fruit</li>
              </ul>
            </div>
            <div>
              <h3 className="footer-heading">Delivery</h3>
              <ul className="footer-list">
                <li>Express 60–90 min drop</li>
                <li>Free over $45</li>
                <li>Returnable glass bottles</li>
                <li>100% freshness guarantee</li>
              </ul>
            </div>
            <div>
              <h3 className="footer-heading">Demo Promo Codes</h3>
              <ul className="footer-list">
                <li>
                  <strong>FRESH15</strong> — 15% off any order
                </li>
                <li>
                  <strong>WELCOME10</strong> — $10 off $35+
                </li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© 2026 Alif's online groceries shopping. Interactive storefront demo.</span>
            <span>No real orders or payments are processed.</span>
          </div>
        </div>
      </footer>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        itemNotes={itemNotes}
        onUpdateNote={(id, text) =>
          setItemNotes((prev) => ({ ...prev, [id]: text }))
        }
        onAdd={addItem}
        onDecrement={decrementItem}
        onRemove={removeItem}
        onClear={clearCart}
        promoInput={promoInput}
        onPromoInputChange={setPromoInput}
        appliedPromo={appliedPromo}
        promoError={promoError}
        onApplyPromo={handleApplyPromo}
        onRemovePromo={handleRemovePromo}
        substitution={substitution}
        onSubstitutionChange={setSubstitution}
        tip={tip}
        onTipChange={setTip}
        totals={totals}
        deliveryWindow={deliveryWindow}
        onCheckout={() => {
          setIsCartOpen(false);
          setConfirmedOrder(null);
          setIsCheckoutOpen(true);
        }}
      />

      <ProductModal
        product={selectedProduct}
        quantityInCart={selectedProduct ? cart[selectedProduct.id] || 0 : 0}
        isSaved={selectedProduct ? savedIds.includes(selectedProduct.id) : false}
        onClose={() => setSelectedProduct(null)}
        onAddMultiple={addItem}
        onAddSingle={addItem}
        onToggleSave={toggleSave}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => {
          setIsCheckoutOpen(false);
          setConfirmedOrder(null);
        }}
        items={cartItems}
        totals={totals}
        deliveryAddress={deliveryAddress}
        deliveryWindow={deliveryWindow}
        onDeliveryAddressChange={setDeliveryAddress}
        onDeliveryWindowChange={setWindowId}
        onPlaceOrder={handlePlaceOrder}
        confirmedOrder={confirmedOrder}
      />

      <DeliveryModal
        isOpen={isDeliveryOpen}
        onClose={() => setIsDeliveryOpen(false)}
        address={deliveryAddress}
        onAddressChange={setDeliveryAddress}
        windowId={windowId}
        onWindowChange={setWindowId}
      />

      <OrdersModal
        isOpen={isOrdersOpen}
        onClose={() => setIsOrdersOpen(false)}
        orders={orders}
        onReorder={handleReorder}
      />

      <div className="toast-region" role="status" aria-live="polite" aria-atomic="true">
        {toast && (
          <div key={toast.id} className={`toast ${toast.tone === 'accent' ? 'toast-accent' : ''}`}>
            <CheckCircle2 size={16} aria-hidden="true" />
            {toast.message}
          </div>
        )}
      </div>
    </div>
  );
}
