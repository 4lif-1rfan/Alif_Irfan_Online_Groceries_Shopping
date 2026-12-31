import { Heart, Minus, Plus, Star } from 'lucide-react';
import { formatPrice, getDiscountPercent } from '../utils/format.js';

export default function ProductCard({
  product,
  quantity,
  isSaved,
  onAdd,
  onDecrement,
  onToggleSave,
  onOpenDetail,
}) {
  const discount = getDiscountPercent(product.price, product.compareAtPrice);

  return (
    <article className="product-card">
      <div className="product-media">
        <button
          type="button"
          className="product-media-btn"
          onClick={() => onOpenDetail(product)}
          aria-label={`View details for ${product.name}`}
        >
          <img
            className="product-img"
            src={product.image}
            alt={product.name}
            loading="lazy"
            width="800"
            height="600"
          />
        </button>

        <div className="product-badges">
          {discount > 0 && <span className="badge badge-sale">-{discount}%</span>}
          {product.badges.slice(0, 2).map((badge) => (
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

        <button
          type="button"
          className={`wishlist-btn ${isSaved ? 'is-saved' : ''}`}
          onClick={() => onToggleSave(product.id)}
          aria-pressed={isSaved}
          aria-label={isSaved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
        >
          <Heart size={16} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>
      </div>

      <div className="product-body">
        <div className="product-origin">
          <span>{product.origin}</span>
          <span className="product-rating tabular" aria-label={`Rated ${product.rating} out of 5`}>
            <Star size={12} fill="#d69128" color="#d69128" aria-hidden="true" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <button
          type="button"
          className="product-title-btn"
          onClick={() => onOpenDetail(product)}
        >
          {product.name}
        </button>

        <p className="product-unit">{product.unit}</p>

        <div className="product-footer">
          <div className="price-group tabular">
            <span className="price-current">{formatPrice(product.price)}</span>
            {product.compareAtPrice && (
              <span className="price-old">{formatPrice(product.compareAtPrice)}</span>
            )}
          </div>

          {quantity > 0 ? (
            <div className="qty-stepper" role="group" aria-label={`Quantity for ${product.name}`}>
              <button
                type="button"
                className="qty-btn"
                onClick={() => onDecrement(product.id)}
                aria-label={`Remove one ${product.name}`}
              >
                <Minus size={14} aria-hidden="true" />
              </button>
              <span className="qty-value tabular" aria-live="polite">
                {quantity}
              </span>
              <button
                type="button"
                className="qty-btn"
                onClick={() => onAdd(product.id)}
                aria-label={`Add one more ${product.name}`}
              >
                <Plus size={14} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="add-btn"
              onClick={() => onAdd(product.id)}
              aria-label={`Add ${product.name} to cart`}
            >
              <Plus size={15} aria-hidden="true" />
              Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
