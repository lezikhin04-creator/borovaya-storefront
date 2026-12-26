import { useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import ProductPhoto from './Photo.jsx';
import { ProductDetails, ProductOrder } from './ProductCard.jsx';
import { products } from './storefront.js';

const composition = [
  ['Anions', [['Chloride', '15–40'], ['Sulfate', '4–25'], ['Bicarbonate', '50–250'], ['Fluoride', '0–1']]],
  ['Cations', [['Calcium', '20–60'], ['Magnesium', '5–20'], ['Sodium', '4–25'], ['Potassium', '0–5']]],
];

function Description({ product }) {
  const packaging = product.packaging ? ' glass' : '';
  return (
    <p>{product.name} in a {product.volume}{packaging} bottle. {product.pack === 1 ? 'Sold by the bottle.' : `Each pack contains ${product.pack} bottles.`}</p>
  );
}

function WaterComposition({ product }) {
  if (product.id !== 'still-0-33') return <p>Water composition data is currently unavailable for this product.</p>;

  return (
    <div className="composition">
      {composition.map(([group, minerals]) => (
        <table className="composition__table" key={group}>
          <caption>{group}</caption>
          <thead><tr><th scope="col">Mineral</th><th scope="col">mg/L</th></tr></thead>
          <tbody>{minerals.map(([name, value]) => <tr key={name}><th scope="row">{name}</th><td>{value}</td></tr>)}</tbody>
        </table>
      ))}
    </div>
  );
}

function Delivery({ product }) {
  return (
    <div className="product-tabs__copy">
      <p>Minimum order for delivery to one address: {product.minimum}.</p>
      <p>Home deliveries are available in Minsk.</p>
      <Link to="/delivery">See delivery and payment options</Link>
    </div>
  );
}

const tabs = [
  { id: 'description', label: 'Description', Content: Description },
  { id: 'composition', label: 'Water composition', Content: WaterComposition },
  { id: 'delivery', label: 'Delivery & payment', Content: Delivery },
];

function ProductTabs({ product, initialTab }) {
  const [active, setActive] = useState(() => Math.max(0, tabs.findIndex(({ id }) => id === initialTab)));
  const buttons = useRef([]);

  function handleKey(event, index) {
    const destinations = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    const next = destinations[event.key];
    setActive(next);
    buttons.current[next]?.focus();
  }

  return (
    <div className="product-tabs">
      <div className="product-tabs__list" role="tablist" aria-label="Product information">
        {tabs.map(({ id, label }, index) => (
          <button
            className="product-tabs__tab"
            key={id}
            id={`tab-${id}`}
            type="button"
            role="tab"
            aria-selected={active === index}
            aria-controls={`panel-${id}`}
            tabIndex={active === index ? 0 : -1}
            ref={(node) => { buttons.current[index] = node; }}
            onClick={() => setActive(index)}
            onKeyDown={(event) => handleKey(event, index)}
          >{label}</button>
        ))}
      </div>
      {tabs.map(({ id, Content }, index) => (
        <div className="product-tabs__panel" key={id} id={`panel-${id}`} role="tabpanel" aria-labelledby={`tab-${id}`} hidden={active !== index} tabIndex={0}>
          <Content product={product} />
        </div>
      ))}
    </div>
  );
}

export function StorefrontNotFound() {
  return (
    <section className="storefront-page container">
      <h1>Page not found</h1>
      <p>The page you’re looking for may have moved.</p>
      <Link to="/catalog">Back to catalog</Link>
    </section>
  );
}

export default function ProductPage({ onAdd }) {
  const { productId } = useParams();
  const [params] = useSearchParams();
  const initialTab = params.get('tab');
  const product = products.find(({ id }) => id === productId);

  if (!product) return <StorefrontNotFound />;

  return (
    <article className="product-page storefront-page container" key={product.id}>
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link><Link to="/catalog">Catalog</Link><span aria-current="page">{product.volume}</span>
      </nav>
      <h1>{product.name} {product.volume}</h1>
      <div className="product-page__overview">
        <ProductPhoto product={product} alt={`An illustrative ${product.volume} water bottle`} className="product-page__photo" loading="eager" />
        <div className="product-page__details">
          <ProductDetails product={product} />
          <section className="product-page__purchase" aria-label="Order product">
            <ProductOrder product={product} onAdd={onAdd} showSubtotal />
          </section>
        </div>
      </div>
      <ProductTabs key={initialTab ?? 'description'} product={product} initialTab={initialTab} />
    </article>
  );
}
