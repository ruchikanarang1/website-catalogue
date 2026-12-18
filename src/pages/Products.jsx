import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, Link } from 'react-router-dom';
import {
  Search,
  Package,
  Loader2,
  SlidersHorizontal,
  ArrowRight,
  Layers,
  LayoutGrid,
  Check,
  X,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { detectCompanyFromDomain } from '../lib/domainDetection';
import { useCart } from '../contexts/CartContext';
import ProductCard from '../components/ProductCard';
import ProductModal from '../components/ProductModal';

export default function Products() {
  const companyId = detectCompanyFromDomain();
  const { addItem, itemCount, total, openCart } = useCart();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const isNewArrivalsView = queryParams.get('view') === 'new-arrivals';
  const initialCategory = queryParams.get('category') || 'All';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [sortBy, setSortBy] = useState('name');
  const [showAllBrands, setShowAllBrands] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [categorySearch, setCategorySearch] = useState('');
  const [brandSearch, setBrandSearch] = useState('');

  useEffect(() => {
    const cat = new URLSearchParams(location.search).get('category');
    setSelectedCategory(cat || 'All');
  }, [location.search]);

  useEffect(() => {
    const productId = new URLSearchParams(location.search).get('product');
    if (productId && products.length > 0) {
      const match = products.find((p) => String(p.id) === String(productId));
      if (match) setSelectedProduct(match);
    }
  }, [location.search, products]);

  useEffect(() => {
    if (!companyId) {
      setLoading(false);
      return;
    }

    const loadProducts = async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('company_id', companyId)
        .neq('show_on_website', false);

      if (error) {
        console.error('Failed to load products:', error);
      } else {
        setProducts(data || []);
      }
      setLoading(false);
    };

    loadProducts();
  }, [companyId]);

  const baseProducts = useMemo(() => {
    return isNewArrivalsView ? products.filter((p) => p.is_new_arrival) : products;
  }, [products, isNewArrivalsView]);

  // Dynamic category counts
  const categoryList = useMemo(() => {
    const counts = new Map();
    for (const p of baseProducts) {
      if (!p.category) continue;
      counts.set(p.category, (counts.get(p.category) || 0) + 1);
    }
    return [
      { name: 'All', label: 'All Products', count: baseProducts.length },
      ...Array.from(counts.entries())
        .sort((a, b) => b[1] - a[1])
        .map(([name, count]) => ({ name, label: name, count })),
    ];
  }, [baseProducts]);

  // Dynamic brand counts
  const brandList = useMemo(() => {
    const counts = new Map();
    for (const p of baseProducts) {
      if (!p.brand) continue;
      counts.set(p.brand, (counts.get(p.brand) || 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
  }, [baseProducts]);

  const toggleBrand = (brandName) => {
    setSelectedBrands((prev) =>
      prev.includes(brandName) ? prev.filter((b) => b !== brandName) : [...prev, brandName]
    );
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return baseProducts
      .filter((p) => {
        const matchesSearch =
          !q ||
          p.name?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q) ||
          p.brand?.toLowerCase().includes(q) ||
          p.sku?.toLowerCase().includes(q);
        const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
        const matchesBrand =
          selectedBrands.length === 0 || selectedBrands.includes(p.brand);
        return matchesSearch && matchesCategory && matchesBrand;
      })
      .sort((a, b) => {
        if (sortBy === 'name') return (a.name || '').localeCompare(b.name || '');
        if (sortBy === 'price-low') return (Number(a.price) || 0) - (Number(b.price) || 0);
        if (sortBy === 'price-high') return (Number(b.price) || 0) - (Number(a.price) || 0);
        return 0;
      });
  }, [baseProducts, search, selectedCategory, selectedBrands, sortBy]);

  const visibleBrands = showAllBrands ? brandList : brandList.slice(0, 5);
  const hasActiveFilters = selectedCategory !== 'All' || selectedBrands.length > 0 || search.trim() !== '';

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--paper)',
        paddingTop: '66px',
        paddingBottom: itemCount > 0 ? '5.5rem' : '2.5rem',
      }}
    >
      <div
        style={{
          maxWidth: '1320px',
          margin: '0 auto',
          padding: '1.25rem clamp(1rem, 3vw, 2rem)',
        }}
      >
        {/* Top Editorial Catalogue Banner */}
        <section
          style={{
            borderRadius: '12px',
            background:
              'radial-gradient(circle at 82% 50%, rgba(230, 214, 196, 0.28) 0%, rgba(97, 44, 37, 0) 48%), linear-gradient(120deg, #281713 0%, #612C25 58%, #A65E42 100%)',
            padding: 'clamp(1.5rem, 3.5vw, 2.5rem) clamp(1.25rem, 3.5vw, 2.75rem)',
            color: '#FFFFFF',
            marginBottom: '1.25rem',
            border: '1px solid var(--line)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <img
            src="/products-heading-banner.png"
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
            <p
              style={{
                fontSize: '0.68rem',
                fontWeight: 600,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: 'rgba(255, 255, 255, 0.72)',
                marginBottom: '0.45rem',
              }}
            >
              {isNewArrivalsView ? 'Latest Additions' : 'Our Catalogue'}
            </p>
            <h1
              style={{
                fontFamily: 'var(--font-display)',
                fontStyle: 'italic',
                fontSize: 'clamp(2rem, 4vw, 3rem)',
                fontWeight: 500,
                color: '#FFFFFF',
                marginBottom: '0.5rem',
                lineHeight: 1.05,
              }}
            >
              {isNewArrivalsView ? 'New Arrivals' : 'Products'}
            </h1>
            <p
              style={{
                color: 'rgba(255, 255, 255, 0.8)',
                fontSize: '0.92rem',
                maxWidth: '460px',
                margin: 0,
              }}
            >
              Explore stainless steel kitchenware across categories, brands and sizes.
            </p>
          </div>
        </section>

        {/* Search + Sort Bar */}
        <div
          className="catalogue-toolbar"
          style={{
            display: 'flex',
            gap: '0.75rem',
            alignItems: 'center',
            marginBottom: '1.25rem',
            flexWrap: 'wrap',
          }}
        >
          <div
            style={{
              flex: '1 1 280px',
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
              background: '#FFFFFF',
              border: '1px solid #E2DAD0',
              borderRadius: '8px',
              padding: '0.65rem 0.9rem',
              minHeight: '44px',
            }}
          >
            <Search size={17} color="#6B6058" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by product, SKU or brand..."
              aria-label="Search products"
              style={{
                border: 'none',
                background: 'transparent',
                outline: 'none',
                fontSize: '0.88rem',
                width: '100%',
                color: '#1E1815',
              }}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#6B6058',
                  display: 'flex',
                  padding: '2px',
                }}
              >
                <X size={15} />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
            className="mobile-filter-toggle"
            style={{
              display: 'none',
              alignItems: 'center',
              gap: '0.4rem',
              background: '#FFFFFF',
              border: '1px solid #E2DAD0',
              borderRadius: '8px',
              padding: '0.65rem 0.9rem',
              minHeight: '44px',
              fontSize: '0.85rem',
              fontWeight: 600,
              color: '#1E1815',
              cursor: 'pointer',
            }}
          >
            <SlidersHorizontal size={15} />
            <span>Filters</span>
          </button>

          {/* Top Category Dropdown */}
          <select
            aria-label="Filter by category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            style={{
              background: '#FFFFFF',
              border: '1px solid #E2DAD0',
              borderRadius: '8px',
              padding: '0.6rem 0.85rem',
              minHeight: '44px',
              fontSize: '0.84rem',
              color: '#1E1815',
              outline: 'none',
              cursor: 'pointer',
            }}
          >
            {categoryList.map((cat) => (
              <option key={cat.name} value={cat.name}>
                {cat.label} ({cat.count})
              </option>
            ))}
          </select>

          {/* Top Brand Dropdown */}
          <select
            aria-label="Filter by brand"
            value={selectedBrands[0] || ''}
            onChange={(e) => setSelectedBrands(e.target.value ? [e.target.value] : [])}
            style={{
              background: '#FFFFFF',
              border: '1px solid #E2DAD0',
              borderRadius: '8px',
              padding: '0.6rem 0.85rem',
              minHeight: '44px',
              fontSize: '0.84rem',
              color: '#1E1815',
              outline: 'none',
              cursor: 'pointer',
            }}
          >
            <option value="">All Brands</option>
            {brandList.map((b) => (
              <option key={b.name} value={b.name}>
                {b.name} ({b.count})
              </option>
            ))}
          </select>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              background: '#FFFFFF',
              border: '1px solid #E2DAD0',
              borderRadius: '8px',
              padding: '0.45rem 0.75rem',
              minHeight: '44px',
            }}
          >
            <SlidersHorizontal size={15} color="#6B6058" />
            <label htmlFor="catalogue-sort" style={{ fontSize: '0.82rem', color: '#6B6058', fontWeight: 500 }}>
              Sort:
            </label>
            <select
              id="catalogue-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{
                border: 'none',
                background: 'transparent',
                fontSize: '0.85rem',
                fontWeight: 600,
                color: '#1E1815',
                cursor: 'pointer',
                outline: 'none',
              }}
            >
              <option value="name">Name (A–Z)</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Mobile Category Chips */}
        <div
          className="mobile-category-chips no-scrollbar"
          style={{
            display: 'none',
            gap: '0.5rem',
            overflowX: 'auto',
            marginBottom: '1rem',
            paddingBottom: '0.25rem',
          }}
        >
          {categoryList.map((cat) => {
            const active = selectedCategory === cat.name;
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => setSelectedCategory(cat.name)}
                style={{
                  flexShrink: 0,
                  padding: '0.45rem 0.85rem',
                  borderRadius: '999px',
                  border: active ? '1px solid #543222' : '1px solid #E2DAD0',
                  background: active ? '#543222' : '#FFFFFF',
                  color: active ? '#FFFFFF' : '#1E1815',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  minHeight: '36px',
                }}
              >
                {cat.label} ({cat.count})
              </button>
            );
          })}
        </div>

        {/* Main 2-Column Sidebar + Products Layout */}
        <div
          className="catalogue-layout"
          style={{
            display: 'grid',
            gridTemplateColumns: '240px minmax(0, 1fr)',
            gap: '1.5rem',
            alignItems: 'start',
          }}
        >
          {/* Left Filter Sidebar */}
          <aside
            className={`catalogue-sidebar ${mobileFiltersOpen ? 'is-open' : ''}`}
            style={{
              background: '#FFFFFF',
              border: '1px solid #E2DAD0',
              borderRadius: '10px',
              padding: '1.15rem',
              position: 'sticky',
              top: '84px',
              maxHeight: 'calc(100vh - 104px)',
              overflowY: 'auto',
            }}
          >
            {/* Categories */}
            <div style={{ marginBottom: '1.35rem' }}>
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.1rem',
                  fontWeight: 600,
                  color: '#1E1815',
                  marginBottom: '0.6rem',
                }}
              >
                Categories
              </h2>
              <input
                type="text"
                value={categorySearch}
                onChange={(e) => setCategorySearch(e.target.value)}
                placeholder="Search categories..."
                aria-label="Search categories"
                style={{
                  width: '100%',
                  padding: '0.45rem 0.65rem',
                  marginBottom: '0.6rem',
                  fontSize: '0.8rem',
                  border: '1px solid #E2DAD0',
                  borderRadius: '6px',
                  background: '#FAF7F2',
                  color: '#1E1815',
                  outline: 'none',
                }}
              />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', maxHeight: '220px', overflowY: 'auto' }}>
                {categoryList
                  .filter((cat) => cat.label.toLowerCase().includes(categorySearch.toLowerCase()))
                  .map((cat) => {
                    const active = selectedCategory === cat.name;
                    return (
                      <button
                        key={cat.name}
                        type="button"
                        onClick={() => {
                          setSelectedCategory(cat.name);
                          setMobileFiltersOpen(false);
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          width: '100%',
                          padding: '0.5rem 0.65rem',
                          borderRadius: '6px',
                          border: 'none',
                          background: active ? '#F4EAE0' : 'transparent',
                          color: active ? '#543222' : '#4A403A',
                          fontWeight: active ? 600 : 500,
                          fontSize: '0.84rem',
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 0 }}>
                          <LayoutGrid size={14} strokeWidth={1.75} />
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {cat.label}
                          </span>
                        </span>
                        <span style={{ fontSize: '0.76rem', color: '#6B6058', flexShrink: 0 }}>
                          {cat.count}
                        </span>
                      </button>
                    );
                  })}
              </div>
            </div>

            {/* Brands */}
            {brandList.length > 0 && (
              <div style={{ borderTop: '1px solid #EDE5DC', paddingTop: '1.15rem' }}>
                <h2
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    color: '#1E1815',
                    marginBottom: '0.6rem',
                  }}
                >
                  Brands
                </h2>
                <input
                  type="text"
                  value={brandSearch}
                  onChange={(e) => setBrandSearch(e.target.value)}
                  placeholder="Search brands..."
                  aria-label="Search brands"
                  style={{
                    width: '100%',
                    padding: '0.45rem 0.65rem',
                    marginBottom: '0.6rem',
                    fontSize: '0.8rem',
                    border: '1px solid #E2DAD0',
                    borderRadius: '6px',
                    background: '#FAF7F2',
                    color: '#1E1815',
                    outline: 'none',
                  }}
                />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', maxHeight: '220px', overflowY: 'auto' }}>
                  {(brandSearch.trim()
                    ? brandList.filter((b) => b.name.toLowerCase().includes(brandSearch.toLowerCase()))
                    : visibleBrands
                  ).map((b) => {
                    const checked = selectedBrands.includes(b.name);
                    return (
                      <label
                        key={b.name}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          fontSize: '0.84rem',
                          color: checked ? '#1E1815' : '#4A403A',
                          fontWeight: checked ? 600 : 500,
                          cursor: 'pointer',
                          padding: '0.2rem 0',
                        }}
                      >
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span
                            onClick={(e) => {
                              e.preventDefault();
                              toggleBrand(b.name);
                            }}
                            role="checkbox"
                            aria-checked={checked}
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === ' ' || e.key === 'Enter') {
                                e.preventDefault();
                                toggleBrand(b.name);
                              }
                            }}
                            style={{
                              width: '16px',
                              height: '16px',
                              borderRadius: '3px',
                              border: checked ? '1px solid #543222' : '1px solid #C9BEB0',
                              background: checked ? '#543222' : '#FFFFFF',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: '#FFFFFF',
                              flexShrink: 0,
                            }}
                          >
                            {checked && <Check size={11} strokeWidth={3} />}
                          </span>
                          <span onClick={() => toggleBrand(b.name)}>{b.name}</span>
                        </span>
                        <span style={{ fontSize: '0.76rem', color: '#6B6058' }}>({b.count})</span>
                      </label>
                    );
                  })}
                </div>

                {brandList.length > 5 && (
                  <button
                    type="button"
                    onClick={() => setShowAllBrands(!showAllBrands)}
                    style={{
                      marginTop: '0.65rem',
                      background: 'transparent',
                      border: 'none',
                      color: '#543222',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    {showAllBrands ? '− Show Less' : `+ View More (${brandList.length - 5})`}
                  </button>
                )}
              </div>
            )}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('All');
                  setSelectedBrands([]);
                }}
                style={{
                  marginTop: '1.15rem',
                  width: '100%',
                  padding: '0.55rem',
                  borderRadius: '4px',
                  border: '1px solid #D6CEC4',
                  background: '#F7F3EE',
                  color: '#543222',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Reset All Filters
              </button>
            )}
          </aside>

          {/* Right Product Grid */}
          <main>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '1rem',
                fontSize: '0.85rem',
                color: '#6B6058',
                fontWeight: 500,
              }}
            >
              <span>
                Showing {filtered.length} of {baseProducts.length}{' '}
                {baseProducts.length === 1 ? 'product' : 'products'}
              </span>
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: '4rem', color: '#6B6058' }}>
                <Loader2 size={32} style={{ animation: 'spin 1s linear infinite', marginBottom: '0.75rem' }} />
                <p>Loading products…</p>
              </div>
            ) : filtered.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '4.5rem 2rem',
                  background: '#FFFFFF',
                  border: '1px solid #E2DAD0',
                  borderRadius: '10px',
                }}
              >
                <Package size={44} color="#B8AEA3" style={{ margin: '0 auto 0.85rem' }} />
                <h3 style={{ color: '#1E1815', fontSize: '1.15rem', marginBottom: '0.35rem' }}>
                  No products found
                </h3>
                <p style={{ fontSize: '0.9rem', color: '#6B6058' }}>
                  {hasActiveFilters
                    ? 'Try adjusting or clearing your active filters.'
                    : 'No products available at the moment.'}
                </p>
              </div>
            ) : (
              <div
                className="products-grid"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                  gap: '1.1rem',
                }}
              >
                {filtered.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={(prod, size) => addItem(prod, size)}
                    onClick={() => setSelectedProduct(product)}
                  />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Sticky Bottom Cart Bar (when items in cart) */}
      {itemCount > 0 && (
        <div
          className="sticky-cart-summary"
          style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            background: '#FFFFFF',
            borderTop: '1px solid #E2DAD0',
            boxShadow: '0 -8px 24px rgba(30, 24, 21, 0.08)',
            zIndex: 990,
            padding: '0.75rem clamp(1rem, 3vw, 2rem)',
          }}
        >
          <div
            style={{
              maxWidth: '1320px',
              margin: '0 auto',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.92rem' }}>
              <span style={{ color: '#4A403A', fontWeight: 500 }}>
                {itemCount} {itemCount === 1 ? 'item' : 'items'} in cart
              </span>
              {total > 0 && (
                <>
                  <span style={{ color: '#D6CEC4' }}>|</span>
                  <span style={{ fontWeight: 700, color: '#1E1815', fontSize: '1rem' }}>
                    ₹{total.toLocaleString('en-IN')}
                  </span>
                </>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <button
                type="button"
                onClick={openCart}
                style={{
                  background: '#FFFFFF',
                  color: '#1E1815',
                  border: '1px solid #C9BEB0',
                  borderRadius: '6px',
                  padding: '0.55rem 1rem',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  minHeight: '40px',
                }}
              >
                <span>View Cart</span>
                <ArrowRight size={14} />
              </button>

              <Link
                to="/cart"
                style={{
                  background: '#3B2318',
                  color: '#FFFFFF',
                  borderRadius: '6px',
                  padding: '0.55rem 1.1rem',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  minHeight: '40px',
                }}
              >
                <Layers size={14} />
                <span>Bulk Order</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      <ProductModal
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
        product={selectedProduct}
      />

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @media (max-width: 1024px) {
          .products-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }
        }
        @media (max-width: 768px) {
          .catalogue-layout {
            grid-template-columns: 1fr !important;
          }
          .mobile-filter-toggle {
            display: inline-flex !important;
          }
          .mobile-category-chips {
            display: flex !important;
          }
          .catalogue-sidebar {
            display: none;
            position: static !important;
            margin-bottom: 1rem;
          }
          .catalogue-sidebar.is-open {
            display: block !important;
          }
          .products-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            gap: 0.75rem !important;
          }
          .sticky-cart-summary {
            bottom: 64px !important;
          }
        }
      `}</style>
    </div>
  );
}
