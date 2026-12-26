import { useEffect, useState } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { ArrowRight, Building, Droplet, GraduationCap, House, ShoppingCart } from 'lucide-react';
import Cart from './Cart.jsx';
import Catalog from './Catalog.jsx';
import { infoRoutes } from './InfoPages.jsx';
import Checkout, { OrderConfirmation } from './Checkout.jsx';
import { getCartSummary, readCart, readReceipt, saveCart, saveReceipt } from './cart.js';
import ProductCard from './ProductCard.jsx';
import { Photo } from './Photo.jsx';
import ProductPage, { StorefrontNotFound } from './ProductPage.jsx';
import { products } from './storefront.js';

const links = [
  ['Promotions', '/#promotions'],
  ['Catalog', '/catalog'],
  ['Find your water', '/#audiences'],
  ['About our water', '/#about'],
  ['Customer reviews', '/#reviews'],
  ...infoRoutes.slice(0, 3).map(({ path, title }) => [title, path]),
];

const audiences = [
  { title: 'Schools and nurseries', icon: GraduationCap, tile: 0 },
  { title: 'Homes', icon: House, tile: 1 },
  { title: 'Offices', icon: Building, tile: 2 },
];

function Header({ cartCount }) {
  return (
    <header className="site-header" id="top">
      <div className="site-header__bar container">
        <Link className="brand" to="/"><Droplet aria-hidden="true" /> Borovaya</Link>
        <Link className="site-header__cart" to="/cart">
          <ShoppingCart aria-hidden="true" /> <span aria-live="polite">Cart ({cartCount})</span>
        </Link>
      </div>
      <nav className="site-header__nav" aria-label="Main navigation">
        <ul className="site-header__links container">
          {links.map(([label, href]) => <li key={href}><Link to={href}>{label}</Link></li>)}
        </ul>
      </nav>
    </header>
  );
}

function Promotions() {
  return (
    <section className="promotions container" id="promotions" aria-labelledby="promotions-title">
      <div className="promotions__main">
        <img className="promotions__hero" src={import.meta.env.BASE_URL + 'media/forest-spring-hero.webp'} alt="" fetchPriority="high" />
        <h1 id="promotions-title">Discover Borovaya water</h1>
        <p>Bottled drinking water for your home, workplace, or school.</p>
        <Link className="button" to="/catalog">Shop water <ArrowRight aria-hidden="true" /></Link>
      </div>
      <div className="promotions__secondary">
        <article className="promotions__tile">
          <Photo layout="audiences" tile={1} className="promotions__photo" loading="eager" />
          <h2>Water for your home</h2>
          <Link to="/catalog?category=drinking-water">Browse drinking water <ArrowRight aria-hidden="true" /></Link>
        </article>
        <article className="promotions__tile">
          <Photo layout="audiences" tile={0} className="promotions__photo" loading="eager" />
          <h2>Water for schools</h2>
          <a href="#audiences">Explore options <ArrowRight aria-hidden="true" /></a>
        </article>
      </div>
    </section>
  );
}

function AudienceSection() {
  return (
    <section className="audiences container" id="audiences" aria-labelledby="audiences-title">
      <h2 id="audiences-title">Water for everyone</h2>
      <ul className="audiences__list">
        {audiences.map(({ title, icon: Icon, tile }) => (
          <li key={title}>
            <Link className="audiences__card" to="/catalog">
              <Photo layout="audiences" tile={tile} className="audiences__photo" />
              <span className="audiences__label"><Icon aria-hidden="true" />{title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function PopularProducts({ onAdd }) {
  return (
    <section className="popular container" id="popular" aria-labelledby="popular-title">
      <h2 id="popular-title">Popular products</h2>
      <div className="popular__grid">
        {products.slice(0, 4).map((product) => <ProductCard key={product.id} product={product} onAdd={onAdd} />)}
      </div>
    </section>
  );
}

function AboutWater() {
  return (
    <section className="about-water container" id="about" aria-labelledby="about-title">
      <h2 id="about-title">Why choose Borovaya?</h2>
      <ul className="about-water__list">
        <li>Still drinking water in a range of bottle sizes</li>
        <li>Large bottles for water dispensers</li>
        <li>Pack options for homes and workplaces</li>
      </ul>
      <Link className="about-water__link" to="/about-the-water">About the Water</Link>
    </section>
  );
}

function Reviews() {
  return (
    <section className="reviews" id="reviews" aria-labelledby="reviews-title">
      <div className="container">
        <h2 id="reviews-title">Customer reviews</h2>
        <p>Customer testimonials will appear here once the original materials are available.</p>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner container">
        <Link className="brand" to="/"><Droplet aria-hidden="true" /> Borovaya</Link>
        <nav className="site-footer__links" aria-label="Footer navigation">
          <Link to="/catalog">Catalog</Link>
          {infoRoutes.map(({ title, path }) => <Link key={path} to={path}>{title}</Link>)}
        </nav>
      </div>
    </footer>
  );
}

function Home({ onAdd }) {
  return (
    <>
      <Promotions />
      <AudienceSection />
      <PopularProducts onAdd={onAdd} />
      <AboutWater />
      <Reviews />
    </>
  );
}

function PageNavigation() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const product = products.find(({ id }) => pathname === `/catalog/${id}`);
    const info = infoRoutes.find(({ path }) => path === pathname);
    const title = product ? `${product.name} ${product.volume}` : info?.title ?? { '/': 'Bottled Drinking Water', '/catalog': 'Catalog', '/cart': 'Cart', '/checkout': 'Checkout', '/checkout/confirmation': 'Order confirmation' }[pathname] ?? 'Page not found';
    document.title = `Borovaya | ${title}`;

    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
}

export default function App() {
  const [cart, setCart] = useState(readCart);
  const [receipt, setReceipt] = useState(readReceipt);
  const summary = getCartSummary(cart);

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  function addToCart(id, quantity) {
    setCart((current) => ({ ...current, [id]: (current[id] ?? 0) + quantity }));
  }

  function stepCartQuantity(id, delta) {
    setCart((current) => ({ ...current, [id]: Math.max(1, current[id] + delta) }));
  }

  function removeFromCart(id) {
    setCart((current) => {
      const { [id]: removed, ...remaining } = current;
      return remaining;
    });
  }

  function completeDemoOrder() {
    if (!summary.meetsMinimum) return false;

    const confirmed = {
      reference: `DEMO-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      itemCount: summary.itemCount,
      total: summary.total,
    };
    saveReceipt(confirmed);
    saveCart({});
    setReceipt(confirmed);
    setCart({});
    return true;
  }

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Header cartCount={summary.itemCount} />
      <PageNavigation />
      <main id="main-content">
        <Routes>
          <Route path="/" element={<Home onAdd={addToCart} />} />
          <Route path="/catalog" element={<Catalog onAdd={addToCart} />} />
          <Route path="/catalog/:productId" element={<ProductPage onAdd={addToCart} />} />
          <Route path="/cart" element={<Cart summary={summary} onStep={stepCartQuantity} onRemove={removeFromCart} />} />
          <Route path="/checkout" element={<Checkout summary={summary} onComplete={completeDemoOrder} />} />
          <Route path="/checkout/confirmation" element={<OrderConfirmation receipt={receipt} />} />
          {infoRoutes.map(({ path, Component }) => <Route key={path} path={path} element={<Component />} />)}
          <Route path="*" element={<StorefrontNotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
