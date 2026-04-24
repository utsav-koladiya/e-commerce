import { Link } from "react-router-dom";

export default function ProductCard({ product }) {
  const addToCart = () => {
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    const exists = cart.find((item) => item._id === product._id);
    const nextCart = exists
      ? cart.map((item) => item._id === product._id ? { ...item, qty: item.qty + 1 } : item)
      : [...cart, { ...product, qty: 1 }];
    localStorage.setItem("cart", JSON.stringify(nextCart));
    alert("Product added to cart");
  };

  return (
    <div className="card">
      <div className="image">{product.image || "🛍️"}</div>
      {product.badge && <span className="badge">{product.badge}</span>}
      <h3>{product.name}</h3>
      <p>{product.description}</p>
      <div className="row">
        <strong>₹{product.price}</strong>
        <span>⭐ {product.rating || 0}</span>
      </div>
      <div className="actions">
        <Link to={`/product/${product._id}`} className="btn ghost">View</Link>
        <button onClick={addToCart} className="btn">Add Cart</button>
      </div>
    </div>
  );
}
