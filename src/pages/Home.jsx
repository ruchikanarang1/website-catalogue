import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Shield,
  Truck,
  Layers,
  Zap,
  Phone,
  Mail,
  MapPin,
  Clock,
  Package,
  Sparkles,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { detectCompanyFromDomain } from '../lib/domainDetection';
import ProductCard from '../components/ProductCard';
import ProductModal from '../components/ProductModal';
import ScrollHero from '../components/ScrollHero';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';

const trustPillars = [
  { icon: Shield, title: 'Certified Quality' },
  { icon: Truck, title: 'Reliable Supply' },
  { icon: Layers, title: 'Bulk Ordering' },
  { icon: Zap, title: 'Quick Reorders' },
];

const stats = [
  { value: '20+', label: 'Years Experience' },
  { value: '1000+', label: 'Clients Served' },
  { value: '500+', label: 'Products' },
  { value: '99%', label: 'On-Time Delivery' },
];

export default function Home({ onOpenAI }) {
  const companyId = detectCompanyFromDomain();
  const { addItem } = useCart();
  const { profile } = useAuth();

  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [company, setCompany] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showRepeatToast, setShowRepeatToast] = useState(false);

  useEffect(() => {
    if (!companyId) return;
    const load = async () => {
      const [{ data: fConfig }, { data: na }, { data: comp }] = await Promise.all([
        supabase
          .from('configs')
          .select('value')
          .eq('company_id', companyId)
          .eq('key', 'featured_products')
          .maybeSingle(),
        supabase
          .from('products')
          .select('*')
          .eq('company_id', companyId)
          .eq('is_new_arrival', true)
          .neq('show_on_website', false)
          .limit(10),
        supabase.from('companies').select('*').eq('id', companyId).single(),
      ]);

      const customFeaturedIds = fConfig?.value?.ids;
      if (Array.isArray(customFeaturedIds) && customFeaturedIds.length > 0) {
        const { data: products } = await supabase
          .from('products')
          .select('*')
          .eq('company_id', companyId)
          .in('id', customFeaturedIds)
          .neq('show_on_website', false);

        const productMap = new Map((products || []).map((p) => [p.id, p]));
        setFeaturedProducts(customFeaturedIds.map((id) => productMap.get(id)).filter(Boolean));
      } else {
        setFeaturedProducts([]);
      }

      setNewArrivals(na || []);
      setCompany(comp);
    };
    load();
  }, [companyId]);

  useEffect(() => {
    if (profile?.email) {
      const checkOrders = async () => {
        try {
          const { count } = await supabase
            .from('orders')
            .select('*', { count: 'exact', head: true })
            .eq('customer_email', profile.email);
          if (count > 0) {
            setShowRepeatToast(true);
          }
        } catch (err) {
          console.error(err);
        }
      };
      checkOrders();
    }
  }, [profile]);

  // Dynamically derive categories from the company's actual products (deduped case-insensitively)
  const categories = useMemo(() => {
    const map = new Map();
    for (const prod of featuredProducts) {
      const rawCat = prod.category?.trim();
      if (!rawCat || rawCat.toLowerCase() === 'uncategorized') continue;
      const key = rawCat.toLowerCase();
      const img =
        prod.image_url ||
        (Array.isArray(prod.images) && prod.images.length > 0 ? prod.images[0] : null);
      if (!map.has(key)) {
        map.set(key, { name: rawCat, image: img, count: 1 });
      } else {
        const existing = map.get(key);
        existing.count += 1;
        if (!existing.image && img) {
          existing.image = img;
        }
      }
    }
    const all = Array.from(map.values());
    const withImages = all.filter((c) => Boolean(c.image));
    const list = withImages.length > 0 ? withImages : all;
    return list.slice(0, 8);
  }, [featuredProducts]);

  const companyName = company?.name || 'Poonam Stainless Steel';
  const companyPhone = company?.phone || '';
  const companyEmail = company?.email || '';
  const companyCity = company?.city || '';
  const heroFallbackImg = featuredProducts.find((p) => p.image_url)?.image_url || null;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--paper)', color: 'var(--ink)', display: 'flex', flexDirection: 'column' }}>
      {/* Seamless Editorial Hero */}
      <ScrollHero companyName={companyName} heroImage={heroFallbackImg} />

      {/* AI Smart Order Rounded Bar (Directly below Hero) */}
      <section
        style={{
          background: '#FFFFFF',
          borderBottom: '1px solid var(--line)',
          padding: '0.85rem clamp(1rem, 3vw, 2rem)',
        }}
      >
        <div style={{ maxWidth: '1320px', margin: '0 auto' }}>
          <button
            type="button"
            onClick={onOpenAI}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.85rem',
              background: '#FAF7F2',
              border: '1px solid var(--line)',
              borderRadius: '999px',
              padding: '0.55rem 0.65rem 0.55rem 1rem',
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'border-color 0.2s var(--ease-editorial), background 0.2s var(--ease-editorial)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'var(--oxblood)';
              e.currentTarget.style.background = '#F4EFE7';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--line)';
              e.currentTarget.style.background = '#FAF7F2';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0 }}>
              <span
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'var(--oxblood)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Sparkles size={15} />
              </span>
              <div style={{ minWidth: 0 }}>
                <span style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--ink)' }}>
                  AI Smart Order
                </span>
                <span
                  className="ai-bar-subtext"
                  style={{ fontSize: '0.82rem', color: 'rgba(40, 23, 19, 0.65)', marginLeft: '0.5rem' }}
                >
                  — Type or paste your utensil list to build your cart automatically
                </span>
              </div>
            </div>

            <span
              style={{
                background: 'var(--ink)',
                color: '#FFFFFF',
                borderRadius: '999px',
                padding: '0.45rem 0.95rem',
                fontSize: '0.78rem',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                flexShrink: 0,
                whiteSpace: 'nowrap',
              }}
            >
              <span>Try Now</span>
              <ArrowRight size={13} />
            </span>
          </button>
        </div>
      </section>

      {/* Bright White Trust Strip */}
      <section
        style={{
          background: '#FFFFFF',
          borderBottom: '1px solid var(--line)',
        }}
      >
        <div
          className="trust-strip-grid"
          style={{
            maxWidth: '1320px',
            margin: '0 auto',
            padding: '1rem clamp(1rem, 3vw, 2rem)',
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            gap: '0.75rem',
          }}
        >
          {trustPillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="trust-pillar-item"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.6rem',
                  padding: '0.25rem 0.5rem',
                  borderRight: idx < 3 ? '1px solid var(--line)' : 'none',
                }}
              >
                <Icon size={17} strokeWidth={1.5} color="#612C25" />
                <span style={{ fontSize: '0.84rem', fontWeight: 500, color: 'var(--ink)', whiteSpace: 'nowrap' }}>
                  {pillar.title}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* "Order Again" Banner (Desktop & Mobile) */}
      <section className="order-again-section" style={{ padding: '1.25rem clamp(1rem, 3vw, 2rem) 0', background: '#FAF7F2' }}>
        <div style={{ maxWidth: '1320px', margin: '0 auto' }}>
        <Link
          to="/orders"
          style={{
            background: 'var(--ink)',
            color: '#FFFFFF',
            borderRadius: '10px',
            padding: '0.95rem 1.15rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <img
            src="/order-again-banner.png"
            alt=""
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: 1,
              pointerEvents: 'none',
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(90deg, rgba(24, 15, 13, 0.72) 0%, rgba(24, 15, 13, 0.25) 55%, rgba(24, 15, 13, 0.05) 100%)',
              pointerEvents: 'none',
            }}
          />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontStyle: 'italic',
                fontSize: '1.35rem',
                fontWeight: 500,
                color: '#FFFFFF',
                lineHeight: 1.1,
              }}
            >
              Order Again
            </div>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.82)', marginTop: '0.2rem' }}>
              Reorder your frequently purchased items in one tap.
            </div>
          </div>
          <span
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              border: '1px solid rgba(255,255,255,0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              position: 'relative',
              zIndex: 1,
            }}
          >
            <ArrowRight size={15} />
          </span>
        </Link>
        </div>
      </section>

      {/* Explore by Category — "Our Range" */}
      {categories.length > 0 && (
        <section
          style={{
            background: '#FAF7F2',
            borderBottom: '1px solid var(--line)',
            padding: 'clamp(2rem, 4vw, 3.25rem) clamp(1rem, 3vw, 2rem)',
          }}
        >
          <div style={{ maxWidth: '1320px', margin: '0 auto' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'space-between',
                gap: '1rem',
                marginBottom: '1.5rem',
                flexWrap: 'wrap',
              }}
            >
              <div>
                <p
                  style={{
                    fontSize: '0.68rem',
                    fontWeight: 600,
                    letterSpacing: '0.2em',
                    textTransform: 'uppercase',
                    color: 'rgba(40, 23, 19, 0.58)',
                    marginBottom: '0.35rem',
                  }}
                >
                  Explore by Category
                </p>
                <h2
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'clamp(2rem, 3.5vw, 2.75rem)',
                    fontWeight: 600,
                    color: 'var(--ink)',
                  }}
                >
                  Our Range
                </h2>
              </div>

              <Link
                to="/products"
                style={{
                  fontSize: '0.84rem',
                  fontWeight: 500,
                  color: 'var(--ink)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  borderBottom: '1px solid var(--line)',
                  paddingBottom: '3px',
                }}
              >
                <span>View All Categories</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            <div
              className="category-range-strip no-scrollbar"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(135px, 1fr))',
                gap: '0.85rem',
              }}
            >
              {categories.map((cat) => (
                <Link
                  key={cat.name}
                  to={`/products?category=${encodeURIComponent(cat.name)}`}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.65rem',
                    textDecoration: 'none',
                  }}
                >
                  <div
                    className="angled-cat-well"
                    style={{
                      width: '100%',
                      aspectRatio: '5 / 4',
                      background: '#FFFFFF',
                      border: '1px solid var(--line)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '0.85rem',
                      clipPath: 'polygon(6% 0, 100% 0, 94% 100%, 0 100%)',
                      transition: 'transform 0.25s var(--ease-editorial)',
                    }}
                  >
                    {cat.image ? (
                      <img
                        src={cat.image}
                        alt={cat.name}
                        loading="lazy"
                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                      />
                    ) : (
                      <Package size={30} color="#A9A7A1" strokeWidth={1.4} />
                    )}
                  </div>
                  <span style={{ fontSize: '0.88rem', fontWeight: 500, color: 'var(--ink)' }}>
                    {cat.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section
          style={{
            padding: 'clamp(2rem, 4vw, 3.25rem) clamp(1rem, 3vw, 2rem)',
            maxWidth: '1320px',
            width: '100%',
            margin: '0 auto',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: '1rem',
              marginBottom: '1.35rem',
            }}
          >
            <div>
              <p
                style={{
                  fontSize: '0.68rem',
                  fontWeight: 600,
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  color: 'rgba(40, 23, 19, 0.58)',
                  marginBottom: '0.3rem',
                }}
              >
                Latest Catalogue Additions
              </p>
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(2rem, 3.5vw, 2.75rem)',
                  fontWeight: 600,
                  color: 'var(--ink)',
                }}
              >
                New Arrivals
              </h2>
            </div>

            <Link
              to="/products?view=new-arrivals"
              style={{
                fontSize: '0.84rem',
                fontWeight: 500,
                color: 'var(--oxblood)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
              }}
            >
              <span>View All</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div
            className="new-arrivals-grid no-scrollbar"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
              gap: '1.15rem',
            }}
          >
            {newArrivals.slice(0, 8).map((product) => (
              <div key={product.id} className="snap-card-item">
                <ProductCard
                  product={product}
                  onAddToCart={(prod, size) => addItem(prod, size)}
                  onClick={() => setSelectedProduct(product)}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section
          style={{
            padding: 'clamp(1.25rem, 3vw, 2.5rem) clamp(1rem, 3vw, 2rem) clamp(2.5rem, 5vw, 4rem)',
            maxWidth: '1320px',
            width: '100%',
            margin: '0 auto',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: '1rem',
              marginBottom: '1.35rem',
            }}
          >
            <div>
              <p
                style={{
                  fontSize: '0.68rem',
                  fontWeight: 600,
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  color: 'rgba(40, 23, 19, 0.58)',
                  marginBottom: '0.3rem',
                }}
              >
                Wholesale & Retail Stock
              </p>
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(2rem, 3.5vw, 2.75rem)',
                  fontWeight: 600,
                  color: 'var(--ink)',
                }}
              >
                Featured Products
              </h2>
            </div>

            <Link
              to="/products"
              style={{
                fontSize: '0.84rem',
                fontWeight: 500,
                color: 'var(--oxblood)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
              }}
            >
              <span>Browse Full Catalogue</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div
            className="featured-products-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
              gap: '1.15rem',
            }}
          >
            {featuredProducts.slice(0, 8).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={(prod, size) => addItem(prod, size)}
                onClick={() => setSelectedProduct(product)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Company Proof Numbers */}
      <section
        style={{
          background: '#FFFFFF',
          borderTop: '1px solid var(--line)',
          borderBottom: '1px solid var(--line)',
          padding: '2.5rem clamp(1rem, 3vw, 2rem)',
        }}
      >
        <div
          className="stats-grid"
          style={{
            maxWidth: '1320px',
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            gap: '1.5rem',
            textAlign: 'center',
          }}
        >
          {stats.map((s) => (
            <div key={s.label}>
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(2rem, 3.8vw, 2.85rem)',
                  fontWeight: 600,
                  color: 'var(--oxblood)',
                  lineHeight: 1,
                }}
              >
                {s.value}
              </div>
              <div style={{ fontSize: '0.82rem', color: 'rgba(40, 23, 19, 0.72)', marginTop: '0.35rem', fontWeight: 500 }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section
        style={{
          padding: 'clamp(3rem, 6vw, 4.5rem) clamp(1rem, 3vw, 2rem)',
          background: 'var(--ink)',
          color: '#FFFFFF',
          textAlign: 'center',
        }}
      >
        <div style={{ maxWidth: '640px', margin: '0 auto' }}>
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(2rem, 3.8vw, 2.85rem)',
              fontWeight: 600,
              color: '#FFFFFF',
              marginBottom: '0.85rem',
            }}
          >
            Ready to place an order?
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.74)', fontSize: '0.95rem', marginBottom: '1.75rem' }}>
            Browse our full catalogue, add to cart, and place your order directly. Our team will confirm and arrange delivery.
          </p>
          <div style={{ display: 'flex', gap: '0.85rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link
              to="/products"
              style={{
                background: 'var(--oxblood)',
                color: '#FFFFFF',
                padding: '0.85rem 1.75rem',
                borderRadius: '4px',
                fontWeight: 600,
                fontSize: '0.9rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                minHeight: '44px',
              }}
            >
              <span>Shop Now</span>
              <ArrowRight size={16} />
            </Link>
            <Link
              to="/contact"
              style={{
                background: 'transparent',
                color: '#FFFFFF',
                padding: '0.85rem 1.75rem',
                borderRadius: '4px',
                fontWeight: 600,
                fontSize: '0.9rem',
                border: '1px solid rgba(255,255,255,0.28)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                minHeight: '44px',
              }}
            >
              <Mail size={16} />
              <span>Contact Us</span>
            </Link>
          </div>
          {(companyPhone || companyEmail || companyCity) && (
            <div style={{ marginTop: '2rem', display: 'flex', gap: '1.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              {companyPhone && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.85rem', color: 'rgba(255,255,255,0.68)' }}>
                  <Phone size={14} />
                  {companyPhone}
                </div>
              )}
              {companyEmail && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.85rem', color: 'rgba(255,255,255,0.68)' }}>
                  <Mail size={14} />
                  {companyEmail}
                </div>
              )}
              {companyCity && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.85rem', color: 'rgba(255,255,255,0.68)' }}>
                  <MapPin size={14} />
                  {companyCity}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <ProductModal
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
        product={selectedProduct}
      />

      <style>{`
        @media (max-width: 1024px) {
          .featured-products-grid,
          .new-arrivals-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }
        }
        @media (max-width: 768px) {
          .ai-bar-subtext {
            display: none !important;
          }
          .trust-strip-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            gap: 0.5rem !important;
          }
          .trust-pillar-item {
            border-right: none !important;
            justify-content: flex-start !important;
          }
          .mobile-order-again {
            display: block !important;
          }
          .category-range-strip {
            display: flex !important;
            overflow-x: auto !important;
            scroll-snap-type: x mandatory;
            gap: 0.75rem !important;
            padding-bottom: 0.25rem;
          }
          .category-range-strip > a {
            flex: 0 0 128px;
            scroll-snap-align: start;
          }
          .angled-cat-well {
            clip-path: none !important;
            border-radius: 8px !important;
          }
          .new-arrivals-grid {
            display: flex !important;
            overflow-x: auto !important;
            scroll-snap-type: x mandatory;
            gap: 0.85rem !important;
            padding-bottom: 0.5rem;
          }
          .snap-card-item {
            flex: 0 0 68vw;
            max-width: 260px;
            scroll-snap-align: start;
          }
          .stats-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }
        }
      `}</style>
    </div>
  );
}
