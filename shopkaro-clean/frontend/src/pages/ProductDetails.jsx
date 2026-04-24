import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  useEffect(() => {
    api.get(`/products/${id}`).then((res) => setProduct(res.data.product));
  }, [id]);

  const addReview = async (e) => {
    e.preventDefault();
    await api.post(`/products/${id}/reviews`, { rating, comment });
    alert("Review added");
    location.reload();
  };

  if (!product) return <main className="container">Loading...</main>;

  return (
    <main className="container details">
      <div className="bigImage">{product.image}</div>
      <div>
        <h1>{product.name}</h1>
        <p>{product.description}</p>
        <h2>₹{product.price}</h2>
        <p>Category: {product.category}</p>
        <p>Stock: {product.stock}</p>
        <p>Rating: ⭐ {product.rating} ({product.numReviews} reviews)</p>

        <form onSubmit={addReview} className="form smallForm">
          <h3>Add Review</h3>
          <select value={rating} onChange={(e) => setRating(e.target.value)}>
            <option value="5">5 Star</option>
            <option value="4">4 Star</option>
            <option value="3">3 Star</option>
            <option value="2">2 Star</option>
            <option value="1">1 Star</option>
          </select>
          <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Write review" />
          <button className="btn">Submit Review</button>
        </form>
      </div>
    </main>
  );
}
