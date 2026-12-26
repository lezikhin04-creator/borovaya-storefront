import { Link, useNavigate } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import Quantity from './Quantity.jsx';
import ProductPhoto from './Photo.jsx';
import { deliveryMinimums, formatPrice } from './storefront.js';

export function EmptyCart() {
  return (
    <div className="cart-page__empty">
      <p>Your cart is empty.</p>
      <Link className="button" to="/catalog">Browse products</Link>
    </div>
  );
}

function DeliveryMinimum({ meetsMinimum }) {
  return (
    <aside className="cart-minimum" aria-labelledby="minimum-heading">
      <h2 id="minimum-heading">Minimum order for one address</h2>
      <ul className="cart-minimum__options">
        {deliveryMinimums.map(({ label }) => <li key={label}>{label}</li>)}
      </ul>
      <p className={`cart-minimum__status cart-minimum__status--${meetsMinimum ? 'met' : 'unmet'}`} role="status">
        {meetsMinimum ? 'Minimum order met' : 'Minimum order not met'}
      </p>
      <p>With two 18.9 L bottles, you can add any other water from one pack.</p>
      <p>A refundable bottle deposit may apply if you do not have empty bottles to return.</p>
    </aside>
  );
}

export function OrderTotals({ itemCount, total }) {
  return (
    <dl className="order-totals">
      <div><dt>Items</dt><dd>{itemCount}</dd></div>
      <div><dt>Order total</dt><dd>{formatPrice(total)}</dd></div>
    </dl>
  );
}

function CartLine({ line, onStep, onRemove }) {
  const { product, quantity, subtotal } = line;
  const name = `${product.name} ${product.volume}`;

  return (
    <li className="cart-items__row">
      <Link className="cart-items__product" to={`/catalog/${product.id}`}>
        <ProductPhoto product={product} className="cart-items__photo" />
        <span>{name}</span>
      </Link>
      <span className="cart-items__price">{formatPrice(product.price)}</span>
      <Quantity value={quantity} label={`Quantity for ${product.volume}`} onStep={(delta) => onStep(product.id, delta)} />
      <strong className="cart-items__subtotal">{formatPrice(subtotal)}</strong>
      <button className="cart-items__remove" type="button" aria-label={`Remove ${name}`} onClick={() => onRemove(product.id)}>
        <Trash2 aria-hidden="true" />
      </button>
    </li>
  );
}

export default function Cart({ summary, onStep, onRemove }) {
  const navigate = useNavigate();

  return (
    <div className="cart-page storefront-page container">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span aria-current="page">Cart</span></nav>
      <h1>Cart</h1>
      {summary.lines.length ? (
        <div className="cart-page__layout">
          <section className="cart-items" aria-label="Cart items">
            <div className="cart-items__columns" aria-hidden="true">
              <span>Product</span><span>Unit price</span><span>Quantity</span><span>Subtotal</span>
            </div>
            <ul>
              {summary.lines.map((line) => <CartLine key={line.product.id} line={line} onStep={onStep} onRemove={onRemove} />)}
            </ul>
          </section>
          <DeliveryMinimum meetsMinimum={summary.meetsMinimum} />
          <section className="cart-page__totals" aria-label="Cart total"><OrderTotals {...summary} /></section>
          <button className="cart-page__continue button" type="button" disabled={!summary.meetsMinimum} onClick={() => navigate('/checkout')}>
            Continue to checkout
          </button>
        </div>
      ) : <EmptyCart />}
    </div>
  );
}
