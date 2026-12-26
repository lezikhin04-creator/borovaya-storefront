import { useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { EmptyCart, OrderTotals } from './Cart.jsx';
import { formatPrice } from './storefront.js';

const fields = [
  { name: 'name', label: 'Full name', autoComplete: 'name' },
  { name: 'email', label: 'Email address', type: 'email', autoComplete: 'email' },
  { name: 'phone', label: 'Phone number', type: 'tel', autoComplete: 'tel' },
  { name: 'address', label: 'Delivery address in Minsk', autoComplete: 'street-address' },
];

function validate(form) {
  const values = new FormData(form);
  const errors = {};
  if (!values.get('name').trim()) errors.name = 'Enter your full name.';
  if (!values.get('email').trim() || form.elements.email.validity.typeMismatch) {
    errors.email = 'Enter a valid email address.';
  }

  const phone = values.get('phone').trim();
  const digits = phone.replace(/\D/g, '');
  if (!/^\+?[\d ().-]+$/.test(phone) || digits.length < 7 || digits.length > 15) {
    errors.phone = 'Enter a valid phone number with 7 to 15 digits.';
  }
  if (!values.get('address').trim()) errors.address = 'Enter your delivery address in Minsk.';
  return errors;
}

function CheckoutForm({ onPlaceOrder }) {
  const [errors, setErrors] = useState({});
  const submitted = useRef(false);

  function handleSubmit(event) {
    event.preventDefault();
    if (submitted.current) return;

    const form = event.currentTarget;
    const nextErrors = validate(form);
    setErrors(nextErrors);
    const firstInvalidField = Object.keys(nextErrors)[0];
    if (firstInvalidField) {
      form.elements.namedItem(firstInvalidField)?.focus();
      return;
    }

    submitted.current = onPlaceOrder();
  }

  return (
    <form className="checkout-form" noValidate onSubmit={handleSubmit}>
      <h2>Delivery details</h2>
      {Object.keys(errors).length > 0 && <p className="checkout-form__error" role="alert">Check the highlighted fields.</p>}
      {fields.map(({ name, label, type = 'text', autoComplete }) => (
        <div className="checkout-form__field" key={name}>
          <label htmlFor={`checkout-${name}`}>{label}</label>
          <input
            id={`checkout-${name}`}
            name={name}
            type={type}
            autoComplete={autoComplete}
            required
            aria-invalid={errors[name] ? true : undefined}
            aria-describedby={errors[name] ? `checkout-${name}-error` : undefined}
          />
          {errors[name] && <p className="checkout-form__error" id={`checkout-${name}-error`}>{errors[name]}</p>}
        </div>
      ))}
      <div className="checkout-form__field">
        <label htmlFor="checkout-notes">Delivery notes (optional)</label>
        <textarea id="checkout-notes" name="notes" rows="3" />
      </div>
      <button className="button" type="submit">Place demo order</button>
      <p className="checkout-form__hint">This is a demo. Your details will stay on this page.</p>
    </form>
  );
}

export default function Checkout({ summary, onComplete }) {
  const navigate = useNavigate();

  function placeOrder() {
    if (!onComplete()) return false;
    navigate('/checkout/confirmation', { replace: true });
    return true;
  }

  return (
    <div className="checkout-page storefront-page container">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link><Link to="/cart">Cart</Link><span aria-current="page">Checkout</span>
      </nav>
      <h1>Checkout</h1>
      {!summary.itemCount && <EmptyCart />}
      {summary.itemCount > 0 && !summary.meetsMinimum && (
        <div className="cart-page__empty">
          <p>Minimum order not met. Update your cart to continue.</p>
          <Link className="button" to="/cart">Back to cart</Link>
        </div>
      )}
      {summary.meetsMinimum && (
        <div className="checkout-page__layout">
          <CheckoutForm onPlaceOrder={placeOrder} />
          <aside className="checkout-summary" aria-labelledby="summary-heading">
            <h2 id="summary-heading">Order summary</h2>
            <ul className="checkout-summary__list">
              {summary.lines.map(({ product, quantity, subtotal }) => (
                <li className="checkout-summary__item" key={product.id}>
                  <span>{product.name} {product.volume} × {quantity}</span>
                  <strong>{formatPrice(subtotal)}</strong>
                </li>
              ))}
            </ul>
            <OrderTotals {...summary} />
          </aside>
        </div>
      )}
    </div>
  );
}

export function OrderConfirmation({ receipt }) {
  return (
    <div className="order-confirmation storefront-page container">
      {receipt ? (
        <section className="order-confirmation__card" aria-labelledby="receipt-heading">
          <CheckCircle2 aria-hidden="true" />
          <h1 id="receipt-heading">Demo order confirmed</h1>
          <p>Reference <strong>{receipt.reference}</strong></p>
          <OrderTotals {...receipt} />
          <p>No payment was taken.</p>
          <Link className="button" to="/catalog">Back to catalog</Link>
        </section>
      ) : (
        <section className="order-confirmation__card" aria-labelledby="receipt-heading">
          <h1 id="receipt-heading">No demo order found</h1>
          <Link className="button" to="/cart">Back to cart</Link>
        </section>
      )}
    </div>
  );
}
