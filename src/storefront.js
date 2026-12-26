export const categories = [
  { id: 'drinking-water', label: 'Drinking water' },
  { id: 'still', label: 'Still water', parent: 'drinking-water' },
  { id: 'sparkling', label: 'Sparkling water', parent: 'drinking-water' },
  { id: 'mineral-water', label: 'Mineral water' },
  { id: 'equipment', label: 'Containers & equipment' },
  { id: 'accessories', label: 'Accessories' },
  { id: 'tea', label: 'Tea' },
];

export const deliveryMinimums = [
  { litres: [18.9], quantity: 2, unit: 'bottles', label: '2 bottles of 18.9 L' },
  { litres: [0.33], quantity: 2, unit: 'packs', label: '2 packs of 0.33 L' },
  { litres: [0.5, 1, 1.5, 5], quantity: 4, unit: 'packs', label: '4 packs of 0.5 L, 1 L, 1.5 L or 5 L water' },
];

export const products = [
  { id: 'still-18-9', litres: 18.9, price: 900, pack: 1, specialOffer: true },
  { id: 'still-5', litres: 5, price: 560, pack: 2 },
  { id: 'still-1-5', litres: 1.5, price: 840, pack: 2 },
  { id: 'still-1', litres: 1, price: 720, pack: 6 },
  { id: 'still-0-5', litres: 0.5, price: 1200, pack: 12 },
  { id: 'still-0-33', litres: 0.33, price: 4800, pack: 20, packaging: 'Glass bottle' },
].map((product) => {
  const { quantity, unit } = deliveryMinimums.find(({ litres }) => litres.includes(product.litres));
  return {
    name: 'Still drinking water',
    category: 'still',
    ...product,
    volume: `${product.litres} L`,
    minimum: `${quantity} ${unit}`,
  };
});

export const volumes = [...new Set(products.map((product) => product.litres))].sort((a, b) => a - b);

const currency = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'BYN', currencyDisplay: 'code' });

export function formatPrice(minorUnits) {
  return currency.format(minorUnits / 100);
}
