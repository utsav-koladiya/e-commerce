import { useState } from "react";
import api from "../api/axios";

export default function Cart() {
  const [cart, setCart] = useState(JSON.parse(localStorage.getItem("cart") || "[]"));
  const [shipping, setShipping] = useState({ name: "", phone: "", address: "", city: "", state: "", pin: "" });

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const updateQty = (id, qty) => {
    const next = cart.map((item) => item._id === id ? { ...item, qty: Number(qty) } : item);
    setCart(next);
    localStorage.setItem("cart", JSON.stringify(next));
  };

  const removeItem = (id) => {
    const next = cart.filter((item) => item._id !== id);
    setCart(next);
    localStorage.setItem("cart", JSON.stringify(next));
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    const items = cart.map((item) => ({ product: item._id, name: item.name, price: item.price, qty: item.qty, image: item.image }));
    await api.post("/orders", { items, shipping, totalAmount });
    localStorage.removeItem("cart");
    setCart([]);
    alert("Order placed successfully");
  };

  return (
    <main className="container">
      <h1>Shopping Cart</h1>
      {cart.length === 0 ? <p>Your cart is empty.</p> : cart.map((item) => (
        <div className="cartItem" key={item._id}>
          <span className="miniImage">{item.image}</span>
          <strong>{item.name}</strong>
          <span>₹{item.price}</span>
          <input type="number" min="1" value={item.qty} onChange={(e) => updateQty(item._id, e.target.value)} />
          <button onClick={() => removeItem(item._id)} className="danger">Remove</button>
        </div>
      ))}
      <h2>Total: ₹{totalAmount}</h2>

      {cart.length > 0 && (
        <form onSubmit={placeOrder} className="form">
          <h2>Shipping Details</h2>
          {Object.keys(shipping).map((key) => (
            <input key={key} placeholder={key} value={shipping[key]} onChange={(e) => setShipping({ ...shipping, [key]: e.target.value })} required={key !== "state"} />
          ))}
          <button className="btn">Place Order</button>
        </form>
      )}
    </main>
  );
}
