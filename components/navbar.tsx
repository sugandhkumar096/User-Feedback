'use client'

import React from 'react';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { Button } from '../components/ui/button';
import { User } from 'next-auth';
import './nav.css';

function Navbar() {
  const { data: session } = useSession();
  const user: User = session?.user;

  return (
    <nav className="navbar">
      <div className="nav-row">
        {/* 🔮 Logo */}
        <Link href="/" className="logo">
          🔮 True Feedback
        </Link>

        {/* 🔐 Right Side (Login / Logout) */}
        <div className="auth-section">
          {session ? (
            <div className="user-info">
              <div className="user-avatar">
                <span className="avatar-text">
                  {(user.username || user.email)?.charAt(0).toUpperCase()}
                </span>
              </div>
              <span className="user-name">
                Welcome, {user.username || user.email}
              </span>
              <Button
                onClick={() => signOut()}
                className="logout-btn"
              >
                🚪 Logout
              </Button>
            </div>
          ) : (
            <Link href="/signin">
              <Button className="login-button">
                🔐 Login
              </Button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
