import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShoppingBag,
  Menu,
  X,
  User,
  LogOut,
  Search,
  Home as HomeIcon,
  LayoutGrid,
  Sparkles,
  FileText,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { detectAndLoadCompany } from '../lib/domainDetection';

function BrandMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2L14.3 9.7L22 12L14.3 14.3L12 22L9.7 14.3L2 12L9.7 9.7L12 2Z"
        stroke="#612C25"
        strokeWidth="1.5"
        fill="rgba(97, 44, 37, 0.08)"
      />
    </svg>
  );
}

export default function Navbar() {
  const { user, profile, logout } = useAuth();
  const { itemCount, openCart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [company, setCompany] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    detectAndLoadCompany().then(({ company: loaded }) => {
      if (loaded) setCompany(loaded);
    });
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
      setMobileMenuOpen(false);
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/products', label: 'Products' },
    { to: '/products?view=new-arrivals', label: 'New Arrivals' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
  ];

  const isActive = (path) => {
    if (path.includes('?')) {
      return location.pathname + location.search === path;
    }
    return location.pathname === path && location.search === '';
  };

  const companyName = company?.name || 'Poonam Stainless Steel';

  return (
    <>
      <header
        style={{
          background: 'rgba(255, 255, 255, 0.94)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderBottom: '1px solid var(--line)',
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1000,
        }}
      >
        <div
          style={{
            maxWidth: '1320px',
            margin: '0 auto',
            padding: '0 clamp(1rem, 3vw, 2rem)',
            height: '66px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          {/* Left: Mobile Menu + Brand */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0 }}>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="mobile-menu-btn"
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--ink)',
                cursor: 'pointer',
                padding: '0.4rem',
                display: 'none',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '4px',
              }}
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            <Link
              to="/"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.55rem',
                textDecoration: 'none',
                color: 'var(--ink)',
                minWidth: 0,
              }}
            >
              <BrandMark />
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 600,
                  fontSize: 'clamp(1.2rem, 2.2vw, 1.45rem)',
                  letterSpacing: '-0.01em',
                  color: 'var(--ink)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {companyName}
              </span>
            </Link>

            <span
              className="desktop-only"
              style={{
                fontSize: '0.62rem',
                fontWeight: 600,
                letterSpacing: '0.16em',
                color: 'rgba(40, 23, 19, 0.56)',
                textTransform: 'uppercase',
                borderLeft: '1px solid var(--line)',
                paddingLeft: '0.75rem',
                marginLeft: '0.25rem',
                whiteSpace: 'nowrap',
              }}
            >
              Wholesale Distributor
            </span>
          </div>

          {/* Center: Desktop Navigation */}
          <nav
            className="desktop-nav"
            aria-label="Main navigation"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '2rem',
            }}
          >
            {navLinks.map((link) => {
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  style={{
                    color: active ? 'var(--ink)' : 'rgba(40, 23, 19, 0.65)',
                    textDecoration: 'none',
                    fontWeight: active ? 600 : 500,
                    fontSize: '0.875rem',
                    padding: '0.35rem 0',
                    borderBottom: active ? '1.5px solid var(--oxblood)' : '1.5px solid transparent',
                    transition: 'color 0.2s var(--ease-editorial), border-color 0.2s var(--ease-editorial)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button
              onClick={() => navigate('/products')}
              aria-label="Search products"
              className="desktop-only"
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--ink)',
                cursor: 'pointer',
                width: '38px',
                height: '38px',
                borderRadius: '4px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Search size={18} strokeWidth={1.75} />
            </button>

            <button
              onClick={openCart}
              aria-label={`Open shopping cart with ${itemCount} items`}
              style={{
                background: 'transparent',
                border: '1px solid transparent',
                borderRadius: '4px',
                padding: '0.45rem 0.6rem',
                color: 'var(--ink)',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: '0.875rem',
                fontWeight: 500,
                position: 'relative',
                minHeight: '40px',
              }}
            >
              <ShoppingBag size={19} strokeWidth={1.75} />
              {itemCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: '2px',
                    right: '0px',
                    background: 'var(--oxblood)',
                    color: '#FFFFFF',
                    borderRadius: '999px',
                    padding: '1px 5px',
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    minWidth: '18px',
                    lineHeight: '15px',
                    textAlign: 'center',
                  }}
                >
                  {itemCount}
                </span>
              )}
            </button>

            {/* Desktop Account */}
            <div className="desktop-nav" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {user ? (
                <>
                  <Link
                    to="/orders"
                    style={{
                      color: 'rgba(40, 23, 19, 0.72)',
                      fontSize: '0.85rem',
                      fontWeight: 500,
                      padding: '0.4rem 0.6rem',
                    }}
                  >
                    Orders
                  </Link>
                  <Link
                    to="/profile"
                    aria-label="My profile"
                    style={{
                      color: 'var(--ink)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      padding: '0.4rem 0.7rem',
                      border: '1px solid var(--line)',
                      borderRadius: '4px',
                      background: 'var(--bg-card-well)',
                    }}
                  >
                    <User size={15} />
                    <span>{profile?.name?.split(' ')[0] || 'Account'}</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    aria-label="Sign out"
                    style={{
                      background: 'transparent',
                      border: 'none',
                      padding: '0.45rem',
                      color: 'rgba(40, 23, 19, 0.65)',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                    }}
                  >
                    <LogOut size={17} />
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  aria-label="Sign in"
                  style={{
                    color: 'var(--ink)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    padding: '0.45rem 0.9rem',
                    border: '1px solid var(--line)',
                    borderRadius: '4px',
                    background: '#FFFFFF',
                  }}
                >
                  <User size={15} />
                  <span>Login</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div
          className="mobile-menu"
          style={{
            position: 'fixed',
            top: '66px',
            left: 0,
            right: 0,
            bottom: '64px',
            background: '#FFFFFF',
            zIndex: 999,
            padding: '1.5rem',
            overflowY: 'auto',
            borderTop: '1px solid var(--line)',
          }}
        >
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  color: isActive(link.to) ? 'var(--oxblood)' : 'var(--ink)',
                  fontFamily: 'var(--font-display)',
                  fontWeight: isActive(link.to) ? 600 : 500,
                  fontSize: '1.5rem',
                  padding: '0.85rem 0',
                  borderBottom: '1px solid var(--line)',
                }}
              >
                {link.label}
              </Link>
            ))}

            {user ? (
              <>
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    color: 'var(--ink)',
                    fontWeight: 500,
                    fontSize: '1rem',
                    padding: '0.9rem 0',
                    borderBottom: '1px solid var(--line)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <User size={18} />
                  {profile?.name || 'Profile'}
                </Link>
                <Link
                  to="/orders"
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    color: 'var(--ink)',
                    fontWeight: 500,
                    fontSize: '1rem',
                    padding: '0.9rem 0',
                    borderBottom: '1px solid var(--line)',
                  }}
                >
                  My Orders
                </Link>
                <button
                  onClick={handleLogout}
                  style={{
                    background: 'var(--oxblood)',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '0.9rem',
                    color: 'white',
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontSize: '0.95rem',
                    marginTop: '1.25rem',
                  }}
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  background: 'var(--oxblood)',
                  borderRadius: '4px',
                  padding: '0.9rem',
                  color: 'white',
                  fontWeight: 600,
                  textAlign: 'center',
                  fontSize: '0.95rem',
                  display: 'block',
                  marginTop: '1.25rem',
                }}
              >
                Login / Register
              </Link>
            )}
          </nav>
        </div>
      )}

      {/* Mobile Sticky Bottom Navigation */}
      <nav
        aria-label="Mobile quick navigation"
        className="mobile-bottom-nav"
        style={{
          display: 'none',
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          height: '64px',
          background: '#FFFFFF',
          borderTop: '1px solid var(--line)',
          zIndex: 998,
          padding: '0 0.25rem',
          alignItems: 'center',
          justifyContent: 'space-around',
        }}
      >
        {[
          { to: '/', label: 'Home', icon: HomeIcon },
          { to: '/products', label: 'Products', icon: LayoutGrid },
          { to: '/products?view=new-arrivals', label: 'New', icon: Sparkles },
          { to: '/orders', label: 'Orders', icon: FileText },
          { to: user ? '/profile' : '/login', label: 'Account', icon: User },
        ].map((item) => {
          const Icon = item.icon;
          const active = isActive(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => window.scrollTo(0, 0)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '2px',
                color: active ? 'var(--oxblood)' : 'rgba(40, 23, 19, 0.58)',
                fontSize: '0.68rem',
                fontWeight: active ? 700 : 500,
                minWidth: '52px',
                minHeight: '44px',
              }}
            >
              <Icon size={19} strokeWidth={active ? 2.2 : 1.75} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav {
            display: none !important;
          }
          .mobile-menu-btn {
            display: inline-flex !important;
          }
          .desktop-only {
            display: none !important;
          }
          .mobile-bottom-nav {
            display: flex !important;
          }
        }
        @media (min-width: 769px) {
          .mobile-menu,
          .mobile-bottom-nav {
            display: none !important;
          }
        }
      `}</style>
    </>
  );
}
