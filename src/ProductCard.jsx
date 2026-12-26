import { useState } from 'react';
import { Link } from 'react-router-dom';
import Quantity from './Quantity.jsx';
import ProductPhoto from './Photo.jsx';
import { formatPrice } from './storefront.js';

export function ProductOrder({ product, onAdd, showSubtotal = false }) {
  const [quantity, setQuantity] = useState(1);
  const unit = product.pack === 1 ? 'bottle' : 'pack';

  return (
    <div className="product-order">
      <p className="product-order__price">
        {formatPrice(product.price)} <span className="product-order__unit">/ {unit}</span>
      </p>
      <div className="product-order__actions">
        <Quantity value={quantity} label={`Quantity for ${product.volume}`} onStep={(delta) => setQuantity((current) => Math.max(1, current + delta))} />
        <button className="button button--outline" type="button" onClick={() => onAdd(product.id, quantity)}>Add to cart</button>
      </div>
      {showSubtotal && <p>Subtotal <output className="product-order__subtotal">{formatPrice(product.price * quantity)}</output></p>}
    </div>
  );
}

export function ProductDetails({ product }) {
  return (
    <dl className="product-details">
      <div><dt>Bottles per pack</dt><dd>{product.pack}</dd></div>
      {product.packaging && <div><dt>Packaging</dt><dd>{product.packaging}</dd></div>}
      <div><dt>Minimum order</dt><dd>{product.minimum}</dd></div>
    </dl>
  );
}

export default function ProductCard({ product, onAdd }) {
  return (
    <article className="product-card">
      <h3 className="product-card__name">
        <Link to={`/catalog/${product.id}`}>
          <ProductPhoto product={product} className="product-card__photo" />
          {product.name} <span className="product-card__volume">{product.volume}</span>
        </Link>
      </h3>
      <ProductDetails product={product} />
      <ProductOrder product={product} onAdd={onAdd} />
    </article>
  );
}
