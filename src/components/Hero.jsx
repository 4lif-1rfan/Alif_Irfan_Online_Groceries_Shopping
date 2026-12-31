import { ArrowRight, Leaf, Truck, Recycle, Clock } from 'lucide-react';

export default function Hero({ onShopProduce, onShopDeals, deliveryWindow }) {
  return (
    <section className="hero-section" aria-label="Featured harvest">
      <div className="container">
        <div className="hero-card">
          <div>
            <div className="hero-eyebrow">
              <span className="hero-eyebrow-dot" aria-hidden="true" />
              Next chilled window: {deliveryWindow.day}, {deliveryWindow.label}
            </div>

            <h1 className="hero-title">
              Peak-season <em>harvests</em>, delivered in two hours.
            </h1>

            <p className="hero-subtitle">
              Hand-picked organic produce, naturally leavened sourdough, and
              pasture-raised dairy sourced directly from local farms within 65 miles —
              packed cold and plastic-free.
            </p>

            <div className="hero-cta-row">
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={onShopProduce}
              >
                Shop fresh produce
                <ArrowRight size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-lg"
                onClick={onShopDeals}
              >
                Browse weekly deals
              </button>
            </div>

            <div className="hero-metrics">
              <div className="hero-metric">
                <strong className="tabular">65 mi</strong>
                <span>Max farm radius</span>
              </div>
              <div className="hero-metric">
                <strong className="tabular">2 hrs</strong>
                <span>Express chilled drop</span>
              </div>
              <div className="hero-metric">
                <strong className="tabular">4.9 ★</strong>
                <span>2,100+ local reviews</span>
              </div>
            </div>
          </div>

          <div className="hero-mosaic" aria-hidden="true">
            <div className="mosaic-tile mosaic-tile-main">
              <img
                src="./images/tomatoes.jpg"
                alt=""
                loading="eager"
                fetchPriority="high"
                width="1152"
                height="864"
              />
              <span className="mosaic-caption">Picked this morning</span>
            </div>
            <div className="mosaic-tile">
              <img
                src="./images/croissants.jpg"
                alt=""
                loading="eager"
                width="1152"
                height="864"
              />
              <span className="mosaic-caption">Warm bakery</span>
            </div>
            <div className="mosaic-tile">
              <img
                src="./images/yogurt.jpg"
                alt=""
                loading="eager"
                width="1152"
                height="864"
              />
              <span className="mosaic-caption">Small-batch dairy</span>
            </div>
          </div>
        </div>

        <div className="perks-strip" aria-label="Service promises">
          <div className="perk-card">
            <div className="perk-icon">
              <Truck size={18} aria-hidden="true" />
            </div>
            <div>
              <p className="perk-title">Free Delivery Over $45</p>
              <p className="perk-desc">Insulated electric van drop-off</p>
            </div>
          </div>
          <div className="perk-card">
            <div className="perk-icon">
              <Leaf size={18} aria-hidden="true" />
            </div>
            <div>
              <p className="perk-title">100% Farm-Traceable</p>
              <p className="perk-desc">Named growers on every card</p>
            </div>
          </div>
          <div className="perk-card">
            <div className="perk-icon">
              <Clock size={18} aria-hidden="true" />
            </div>
            <div>
              <p className="perk-title">Freshness Guarantee</p>
              <p className="perk-desc">Instant credit if not delighted</p>
            </div>
          </div>
          <div className="perk-card">
            <div className="perk-icon">
              <Recycle size={18} aria-hidden="true" />
            </div>
            <div>
              <p className="perk-title">Zero Single-Use Plastic</p>
              <p className="perk-desc">Kraft bags &amp; returnable glass</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
