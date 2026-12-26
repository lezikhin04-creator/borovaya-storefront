import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ProductCard from './ProductCard.jsx';
import { categories, products, volumes } from './storefront.js';

function CatalogFilters({ initialVolumes, initialOffers, onApply, onReset }) {
  const [selectedVolumes, setSelectedVolumes] = useState(initialVolumes);
  const [offersOnly, setOffersOnly] = useState(initialOffers);

  function toggleVolume(volume) {
    setSelectedVolumes((current) => current.includes(volume)
      ? current.filter((item) => item !== volume)
      : [...current, volume]);
  }

  return (
    <form className="catalog-filters" onSubmit={(event) => { event.preventDefault(); onApply({ volumes: selectedVolumes, offersOnly }); }}>
      <h2>Filters</h2>
      <fieldset className="catalog-filters__group">
        <legend>Volume</legend>
        {volumes.map((volume) => (
          <label className="catalog-filters__option" key={volume}>
            <input type="checkbox" checked={selectedVolumes.includes(volume)} onChange={() => toggleVolume(volume)} />
            {volume} L
          </label>
        ))}
      </fieldset>
      <label className="catalog-filters__option">
        <input type="checkbox" checked={offersOnly} onChange={(event) => setOffersOnly(event.target.checked)} />
        Special offers
      </label>
      <div className="catalog-filters__actions">
        <button className="button" type="submit">Apply filters</button>
        <button className="button button--outline" type="button" onClick={() => { setSelectedVolumes([]); setOffersOnly(false); onReset(); }}>Reset</button>
      </div>
    </form>
  );
}

function CatalogCategories({ activeCategory, onSelect }) {
  return (
    <nav className="catalog-categories" aria-label="Product categories">
      <h2>Categories</h2>
      <ul className="catalog-categories__list">
        {[{ id: '', label: 'All products' }, ...categories].map(({ id, label, parent }) => (
          <li key={id} className={parent ? 'catalog-categories__item catalog-categories__item--nested' : 'catalog-categories__item'}>
            <Link to={onSelect(id)} aria-current={id === activeCategory ? 'page' : undefined}>{label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function Catalog({ onAdd }) {
  const [params, setParams] = useSearchParams();
  const category = categories.find(({ id }) => id === params.get('category'))?.id ?? '';
  const activeVolumes = volumes.filter((volume) => params.getAll('volume').includes(String(volume)));
  const activeOffers = params.get('offers') === '1';
  const matchingProducts = products.filter((product) => {
    const parent = categories.find(({ id }) => id === product.category)?.parent;
    return (!category || product.category === category || parent === category)
      && (!activeVolumes.length || activeVolumes.includes(product.litres))
      && (!activeOffers || product.specialOffer);
  });

  function categoryLocation(id) {
    const next = new URLSearchParams(params);
    if (id) next.set('category', id);
    else next.delete('category');
    return { pathname: '/catalog', search: next.toString() };
  }

  function applyFilters({ volumes: selectedVolumes, offersOnly }) {
    const next = new URLSearchParams(params);
    next.delete('volume');
    next.delete('offers');
    selectedVolumes.forEach((volume) => next.append('volume', volume));
    if (offersOnly) next.set('offers', '1');
    if (next.toString() !== params.toString()) setParams(next);
  }

  function resetFilters() {
    applyFilters({ volumes: [], offersOnly: false });
  }

  return (
    <div className="catalog storefront-page container">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span aria-current="page">Catalog</span></nav>
      <h1>Catalog</h1>
      <div className="catalog__layout">
        <aside className="catalog__sidebar" aria-label="Browse products">
          <CatalogCategories activeCategory={category} onSelect={categoryLocation} />
          <CatalogFilters key={params.toString()} initialVolumes={activeVolumes} initialOffers={activeOffers} onApply={applyFilters} onReset={resetFilters} />
        </aside>
        <section className="catalog__results" aria-label="Catalog results">
          <p className="catalog__count" role="status">{matchingProducts.length} {matchingProducts.length === 1 ? 'product' : 'products'}</p>
          <div className="catalog__grid">
            {matchingProducts.map((product) => <ProductCard key={product.id} product={product} onAdd={onAdd} />)}
          </div>
          {!matchingProducts.length && (
            <div className="catalog__empty">
              <h2>No products found</h2>
              <p>Choose another category or clear your filters.</p>
              <Link to="/catalog">View all products</Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
