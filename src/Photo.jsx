const layouts = {
  products: { src: 'media/water-bottles.webp', columns: 3, rows: 2 },
  audiences: { src: 'media/water-in-use.webp', columns: 3, rows: 1 },
  editorial: { src: 'media/source-and-bottling.webp', columns: 2, rows: 1 },
};

const productTiles = {
  'still-18-9': 0,
  'still-5': 1,
  'still-1-5': 2,
  'still-1': 3,
  'still-0-5': 4,
  'still-0-33': 5,
};

export function Photo({ layout, tile, alt = '', className, loading = 'lazy' }) {
  const { src, columns, rows } = layouts[layout];
  const style = {
    '--photo-width': `${columns * 100}%`,
    '--photo-height': `${rows * 100}%`,
    '--photo-left': `${-(tile % columns) * 100}%`,
    '--photo-top': `${-Math.floor(tile / columns) * 100}%`,
  };

  return (
    <span className={`photo ${className}`} style={style}>
      <img className="photo__image" src={import.meta.env.BASE_URL + src} alt={alt} decoding="async" loading={loading} />
    </span>
  );
}

export default function ProductPhoto({ product, alt, className, loading }) {
  return <Photo layout="products" tile={productTiles[product.id]} alt={alt} className={className} loading={loading} />;
}
