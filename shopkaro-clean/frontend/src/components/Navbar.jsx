import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar">
      <Link to="/" className="logo">🛍️ ShopKaro</Link>
      <div className="navlinks">
        <NavLink to="/">Products</NavLink>
        <NavLink to="/cart">Cart</NavLink>
        {user && <NavLink to="/orders">My Orders</NavLink>}
        {!user ? (
          <>
            <NavLink to="/login">Login</NavLink>
            <NavLink to="/register" className="btn small">Register</NavLink>
          </>
        ) : (
          <button onClick={logout} className="btn small">Logout</button>
        )}
      </div>
    </nav>
  );
}
