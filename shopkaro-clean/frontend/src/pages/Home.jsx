import { useEffect, useState } from "react";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("newest");

  const loadProducts = async () => {
    const res = await api.get("/products", { params: { search, category, sort } });
    setProducts(res.data.products);
  };

  useEffect(() => {
    loadProducts();
  }, [category, sort]);

  return (
    <main className="container">
      <section className="hero">
        <div>
          <h1>Shop latest products with ShopKaro</h1>
          <p>MERN stack e-commerce frontend connected with your Node.js APIs.</p>
        </div>
      </section>

      <div className="filters">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search product..." />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option>All</option>
          <option>Clothing</option>
          <option>Footwear</option>
          <option>Bags</option>
          <option>Accessories</option>
          <option>Electronics</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Newest</option>
          <option value="price-asc">Price Low to High</option>
          <option value="price-desc">Price High to Low</option>
          <option value="rating">Rating</option>
        </select>
        <button onClick={loadProducts} className="btn">Search</button>
      </div>

      <div className="grid">
        {products.map((product) => <ProductCard key={product._id} product={product} />)}
      </div>
    </main>
  );
}
