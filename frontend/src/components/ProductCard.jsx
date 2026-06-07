export default function ProductCard({ product }) {
  return (
    <div className="product-card">
      <div className="product-image">🛍️</div>
      <h3 className="product-title">{product.name}</h3>
      <div className="price-block">
        <span className="current-price">
          {product.price?.toLocaleString()} ₽
        </span>
      </div>
      <button className="add-to-cart">В корзину</button>
    </div>
  );
}
