import { useEffect, useState } from "react";
import api from "../api/axios";

export default function Orders() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get("/orders/my").then((res) => setOrders(res.data.orders));
  }, []);

  return (
    <main className="container">
      <h1>My Orders</h1>
      {orders.length === 0 && <p>No orders found.</p>}
      {orders.map((order) => (
        <div className="orderBox" key={order._id}>
          <div className="row">
            <strong>Order #{order._id}</strong>
            <span>{order.status}</span>
          </div>
          <p>Total: ₹{order.totalAmount}</p>
          <p>Items: {order.items.map((item) => `${item.name} x ${item.qty}`).join(", ")}</p>
        </div>
      ))}
    </main>
  );
}
