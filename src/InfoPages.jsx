import { useState } from 'react';
import { Clock, MapPin } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Photo } from './Photo.jsx';
import { deliveryMinimums } from './storefront.js';

const sources = {
  delivery: 'https://vodaborovaya.by/dostavka-i-oplata.html',
  pickup: 'https://vodaborovaya.by/samovyvoz.html',
  contacts: 'https://vodaborovaya.by/kontakty.html',
  company: 'https://vodaborovaya.by/o-kompanii.html',
  water: 'https://vodaborovaya.by/o-vode.html',
};

function InfoPage({ title, children, source, sourceLabel }) {
  return (
    <article className="info-page storefront-page container">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link><span aria-current="page">{title}</span>
      </nav>
      <h1>{title}</h1>
      <div className="info-page__body">{children}</div>
      <p className="info-page__source"><a href={source}>{sourceLabel}</a></p>
    </article>
  );
}

function PhoneLink({ number }) {
  return <a href={`tel:${number.replace(/[^+\d]/g, '')}`}>{number}</a>;
}

function HouseholdDelivery() {
  return (
    <>
      <p>Borovaya offers household delivery in Minsk. The portfolio checkout uses the minimum quantities shown in the design.</p>
      <h3>Minimum order per address</h3>
      <ul className="info-page__list">{deliveryMinimums.map(({ label }) => <li key={label}>{label}</li>)}</ul>
      <p>Two 18.9 L bottles qualify the order for delivery and let you add other water from one pack. A refundable bottle deposit may apply if you have no empty bottles to exchange.</p>
    </>
  );
}

function DeliveryPayment() {
  const [params] = useSearchParams();
  const isPayment = params.get('section') === 'payment';
  const isBusiness = params.get('customer') === 'business';

  return (
    <InfoPage title="Delivery & Payment" source={sources.delivery} sourceLabel="Current delivery and payment terms on Borovaya">
      <nav className="info-nav" aria-label="Delivery and payment sections">
        <Link to="/delivery" aria-current={!isPayment ? 'page' : undefined}>Delivery</Link>
        <Link to="/delivery?section=payment" aria-current={isPayment ? 'page' : undefined}>Payment</Link>
        <Link to="/pickup">Pickup</Link>
      </nav>
      {isPayment ? (
        <section className="info-page__section" aria-labelledby="payment-heading">
          <h2 id="payment-heading">Payment options</h2>
          <p>The official store lists cash on delivery in Minsk, online card payment, and payment through ERIP. Business customers can arrange a bank transfer.</p>
          <p>The portfolio checkout creates a demo order and takes no payment.</p>
        </section>
      ) : (
        <section className="info-page__section" aria-labelledby="delivery-heading">
          <h2 id="delivery-heading">Bottled water delivery</h2>
          <nav className="info-nav" aria-label="Customer type">
            <Link to="/delivery" aria-current={!isBusiness ? 'page' : undefined}>Households</Link>
            <Link to="/delivery?customer=business" aria-current={isBusiness ? 'page' : undefined}>Businesses</Link>
          </nav>
          {isBusiness ? (
            <>
              <p>Borovaya offers delivery for businesses across Belarus. The sales team can confirm order quantities and arrange a delivery schedule.</p>
              <Link to="/contacts#business-sales">Contact business sales</Link>
            </>
          ) : <HouseholdDelivery />}
        </section>
      )}
    </InfoPage>
  );
}

const pickupLocations = {
  Minsk: [
    { address: '13 Leanida Levina Street', phone: '+375 17 270 86 64' },
    { address: '185 Independence Avenue', phone: '+375 17 270 59 37' },
    { address: '31 Novavilenskaya Street', phone: '+375 17 270 92 97' },
  ],
  Lida: [
    { address: '29 Savetskaya Street', phone: '+375 154 60 02 88' },
  ],
  Grodno: [
    { address: '10 Zamkavaya Street', phone: '+375 152 71 80 02' },
    { address: '125 Dziarzhynskaha Street', phone: '+375 152 44 21 32' },
  ],
};

function Pickup() {
  const [city, setCity] = useState('Minsk');
  const [address, setAddress] = useState(pickupLocations.Minsk[0].address);
  const [result, setResult] = useState({ city: 'Minsk', location: pickupLocations.Minsk[0] });

  function changeCity(event) {
    const nextCity = event.target.value;
    setCity(nextCity);
    setAddress(pickupLocations[nextCity][0].address);
  }

  function findPickup(event) {
    event.preventDefault();
    setResult({ city, location: pickupLocations[city].find((location) => location.address === address) });
  }

  const fullAddress = `${result.location.address}, ${result.city}, Belarus`;
  const mapUrl = `https://yandex.com/maps/?text=${encodeURIComponent(`Amatista, ${fullAddress}`)}`;

  return (
    <InfoPage title="Pickup" source={sources.pickup} sourceLabel="Full pickup directory on Borovaya">
      <p>Find an Amatista pickup location by city and address.</p>
      <form className="pickup-form" onSubmit={findPickup}>
        <div className="pickup-form__field">
          <label htmlFor="pickup-city">City</label>
          <select id="pickup-city" value={city} onChange={changeCity}>
            {Object.keys(pickupLocations).map((name) => <option key={name}>{name}</option>)}
          </select>
        </div>
        <div className="pickup-form__field">
          <label htmlFor="pickup-address">Address</label>
          <select id="pickup-address" value={address} onChange={(event) => setAddress(event.target.value)}>
            {pickupLocations[city].map((location) => <option key={location.address}>{location.address}</option>)}
          </select>
        </div>
        <button className="button" type="submit">Find pickup point</button>
      </form>
      <section className="pickup-result" aria-label="Pickup result" aria-live="polite">
        <h2>Amatista</h2>
        <address className="pickup-result__detail"><MapPin aria-hidden="true" /> {fullAddress}</address>
        <p className="pickup-result__detail"><Clock aria-hidden="true" /> 10:00–21:00</p>
        <PhoneLink number={result.location.phone} />
        <a className="button button--outline" href={mapUrl}>Open on map</a>
      </section>
    </InfoPage>
  );
}

const departments = [
  { id: 'water-delivery', title: 'Water delivery', phones: ['+375 17 270 26 70', '+375 29 289 26 70', '+375 29 389 26 70'] },
  { id: 'business-sales', title: 'Business sales', email: 'borovaya02@brt.by' },
  { id: 'marketing', title: 'Marketing', email: 'marketing08@brt.by' },
  { id: 'reception', title: 'Company reception', phones: ['+375 17 215 63 33'], email: 'brt@brt.by' },
];

function Contacts() {
  return (
    <InfoPage title="Contacts" source={sources.contacts} sourceLabel="Official Borovaya contact details">
      <div className="info-page__grid">
        {departments.map(({ id, title, phones = [], email }) => (
          <section className="info-page__card" id={id} key={id} aria-labelledby={`${id}-heading`}>
            <h2 id={`${id}-heading`}>{title}</h2>
            <ul className="info-page__contact-list">
              {phones.map((number) => <li key={number}><PhoneLink number={number} /></li>)}
              {email && <li><a href={`mailto:${email}`}>{email}</a></li>}
            </ul>
          </section>
        ))}
      </div>
      <section className="info-page__section" aria-labelledby="addresses-heading">
        <h2 id="addresses-heading">Addresses</h2>
        <div className="info-page__grid">
          <div>
            <h3>Registered office</h3>
            <address>Belarustorg, 6/3-2 Vielasipiedny Lane, Office 300, Minsk 220033, Belarus</address>
          </div>
          <div>
            <h3>Bottling site</h3>
            <address>2 Borovoye Sanatorium Street, Budachi, Dokshytsy District, Vitebsk Region 211730, Belarus</address>
          </div>
        </div>
        <Link to="/pickup">Find a pickup point</Link>
      </section>
    </InfoPage>
  );
}

function AboutUs() {
  return (
    <InfoPage title="About Us" source={sources.company} sourceLabel="About Borovaya on the official site">
      <p className="info-page__lead">Borovaya is a Belarusian bottled water brand produced by Belarustorg, a state-owned company operating since 2006.</p>
      <section className="info-page__section" aria-labelledby="production-heading">
        <h2 id="production-heading">Bottling in Belarus</h2>
        <Photo layout="editorial" tile={0} className="info-page__photo" alt="Illustration of a water bottling line" />
        <p>Belarustorg began producing Borovaya drinking and mineral water in 2012 near the Berezinsky Biosphere Reserve.</p>
      </section>
      <section className="info-page__section" aria-labelledby="service-heading">
        <h2 id="service-heading">Delivery and pickup</h2>
        <p>The brand serves households in Minsk and businesses across Belarus. Its water is also available through the Amatista pickup network.</p>
      </section>
      <div className="info-page__actions">
        <Link className="button" to="/catalog">Browse the catalog</Link>
        <Link className="button button--outline" to="/about-the-water">About the Water</Link>
      </div>
    </InfoPage>
  );
}

function AboutTheWater() {
  return (
    <InfoPage title="About the Water" source={sources.water} sourceLabel="Read about the source on Borovaya">
      <p className="info-page__lead">Borovaya water comes from wells near the Berezinsky Biosphere Reserve in Belarus.</p>
      <section className="info-page__section" aria-labelledby="source-heading">
        <h2 id="source-heading">Source and bottling</h2>
        <Photo layout="editorial" tile={1} className="info-page__photo" alt="Illustration of a spring in a pine forest" />
        <p>The wells are in a forested area near Borovoye. Belarustorg bottles drinking water and mineral water at its local production site.</p>
      </section>
      <section className="info-page__section" aria-labelledby="formats-heading">
        <h2 id="formats-heading">Bottle sizes</h2>
        <ul className="info-page__list">
          <li>0.33 L glass bottles</li>
          <li>0.5 L, 1 L, 1.5 L, and 5 L bottles</li>
          <li>18.9 L bottles for water dispensers in the portfolio catalog</li>
        </ul>
        <p>The product page for 0.33 L still water includes the mineral composition shown in the design.</p>
      </section>
      <div className="info-page__actions">
        <Link className="button" to="/catalog?category=drinking-water">Browse drinking water</Link>
        <Link className="button button--outline" to="/catalog/still-0-33?tab=composition">View water composition</Link>
      </div>
    </InfoPage>
  );
}

export const infoRoutes = [
  { path: '/delivery', title: 'Delivery & Payment', Component: DeliveryPayment },
  { path: '/pickup', title: 'Pickup', Component: Pickup },
  { path: '/contacts', title: 'Contacts', Component: Contacts },
  { path: '/about-us', title: 'About Us', Component: AboutUs },
  { path: '/about-the-water', title: 'About the Water', Component: AboutTheWater },
];
