import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  return (
    <header className="navbar">
      <Link to="/" className="brand">
        📋 ProjectFlow
      </Link>
      <div className="nav-right">
        {user ? (
          <>
            <span className="user-chip" style={{ background: user.avatarColor }}>
              {user.name.charAt(0).toUpperCase()}
            </span>
            <span className="user-name">{user.name}</span>
            <button className="btn-ghost" onClick={logout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </header>
  );
}
