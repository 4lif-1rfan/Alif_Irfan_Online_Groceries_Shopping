import { Plus } from 'lucide-react';
import { CURATED_BUNDLES, PRODUCTS } from '../data/catalog.js';
import { formatPrice } from '../utils/format.js';

const productMap = new Map(PRODUCTS.map((p) => [p.id, p]));

export default function BundlesSection({ onAddBundle }) {
  return (
    <section className="section-block" aria-labelledby="bundles-heading">
      <div className="container">
        <div className="section-header">
          <div>
            <p className="section-kicker">One-Click Kitchen Kits</p>
            <h2 id="bundles-heading" className="section-title">
              Shop by meal &amp; weekend ritual
            </h2>
          </div>
          <span className="section-meta">Adds all paired ingredients right to your basket</span>
        </div>

        <div className="bundles-grid">
          {CURATED_BUNDLES.map((bundle) => {
            const items = bundle.productIds.map((id) => productMap.get(id)).filter(Boolean);
            const total = items.reduce((sum, item) => sum + item.price, 0);
            const compareTotal = items.reduce(
              (sum, item) => sum + (item.compareAtPrice || item.price),
              0
            );

            return (
              <article key={bundle.id} className="bundle-card">
                <div className="bundle-thumb">
                  <img src={bundle.image} alt={bundle.title} loading="lazy" />
                </div>
                <div>
                  <span className="bundle-tag">
                    {bundle.tag} · {bundle.savingsLabel}
                  </span>
                  <h3 className="bundle-title">{bundle.title}</h3>
                  <p className="bundle-items">{bundle.summary}</p>
                  <div className="bundle-footer">
                    <span className="bundle-price tabular">
                      {formatPrice(total)}
                      {compareTotal > total && <s>{formatPrice(compareTotal)}</s>}
                    </span>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => onAddBundle(bundle)}
                      aria-label={`Add ${bundle.title} bundle to cart`}
                    >
                      <Plus size={14} aria-hidden="true" />
                      Add kit
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
