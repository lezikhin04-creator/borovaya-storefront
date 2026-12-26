import { deliveryMinimums, products } from './storefront.js';

const cartKey = 'borovaya.cart.v1';
const receiptKey = 'borovaya.demo-receipt.v1';

function readStorage(storage, key) {
  try {
    return JSON.parse(window[storage].getItem(key));
  } catch {
    return null;
  }
}

function writeStorage(storage, key, value) {
  try {
    window[storage].setItem(key, JSON.stringify(value));
  } catch {
    // The current tab remains usable when browser storage is unavailable.
  }
}

export function readCart() {
  const saved = readStorage('localStorage', cartKey);
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return {};

  return Object.fromEntries(products.flatMap(({ id }) => {
    const quantity = saved[id];
    return Number.isSafeInteger(quantity) && quantity > 0 ? [[id, quantity]] : [];
  }));
}

export function saveCart(cart) {
  writeStorage('localStorage', cartKey, cart);
}

export function getCartSummary(cart) {
  const lines = products.filter(({ id }) => cart[id] > 0).map((product) => ({
    product,
    quantity: cart[product.id],
    subtotal: product.price * cart[product.id],
  }));
  const itemCount = lines.reduce((sum, { quantity }) => sum + quantity, 0);
  const total = lines.reduce((sum, { subtotal }) => sum + subtotal, 0);
  const meetsMinimum = deliveryMinimums.some(({ litres, quantity: required }) => {
    const matchingQuantity = lines.reduce((sum, { product, quantity }) => (
      litres.includes(product.litres) ? sum + quantity : sum
    ), 0);
    return matchingQuantity >= required;
  });

  return { lines, itemCount, total, meetsMinimum };
}

export function readReceipt() {
  const receipt = readStorage('sessionStorage', receiptKey);
  if (!receipt || typeof receipt.reference !== 'string') return null;
  if (!Number.isSafeInteger(receipt.total) || receipt.total <= 0) return null;
  if (!Number.isSafeInteger(receipt.itemCount) || receipt.itemCount <= 0) return null;
  return receipt;
}

export function saveReceipt(receipt) {
  writeStorage('sessionStorage', receiptKey, receipt);
}
