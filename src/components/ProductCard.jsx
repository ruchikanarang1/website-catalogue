import React, { useState, useEffect, useMemo } from 'react';
import { Package, Plus, Minus, ChevronLeft, ChevronRight } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { detectAndLoadCompany } from '../lib/domainDetection';

export default function ProductCard({ product, onAddToCart, onClick }) {
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [selectedSize, setSelectedSize] = useState('');
  const [currentImgIdx, setCurrentImgIdx] = useState(0);
  const { cart, updateQuantity, removeItem } = useCart();
  const [companyPhone, setCompanyPhone] = useState('');

  useEffect(() => {
    detectAndLoadCompany().then(({ company }) => {
      if (company) {
        setCompanyPhone(company.phone || company.contact_phone || '');
      }
    });
  }, []);

  const sizeOptions = useMemo(() => {
    if (Array.isArray(product.size)) return product.size;
    if (product.sizes && Array.isArray(product.sizes)) return product.sizes;
    if (typeof product.size === 'string' && product.size) {
      return product.size.split(',').map((s) => s.trim()).filter(Boolean);
    }
    return [];
  }, [product]);

  useEffect(() => {
    if (sizeOptions.length > 0 && !selectedSize) {
      setSelectedSize(sizeOptions[0]);
    }
  }, [sizeOptions, selectedSize]);

  const handleRequestQuote = (e) => {
    e.stopPropagation();
    const phone = companyPhone ? companyPhone.replace(/\D/g, '') : '';
    const formattedPhone = phone.length === 10 ? `91${phone}` : phone;

    const message = `Hi, I would like to request a quote for:
*${product.name}*
${product.brand ? `Brand: ${product.brand}\n` : ''}${selectedSize ? `Size: ${selectedSize}\n` : ''}${product.description ? `Details: ${product.description}\n` : ''}
Product Link: ${window.location.origin}/products

Could you please provide the pricing and availability?`;

    const waUrl = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank');
  };

  const cartItemId = selectedSize ? `${product.id}-${selectedSize}` : product.id;
  const cartItem = cart.find((item) => item.cartItemId === cartItemId);
  const quantity = cartItem?.quantity || 0;

  const images =
    product.images && product.images.length > 0
      ? product.images
      : product.image_url
        ? [product.image_url]
        : [];

  const handleNextImage = (e) => {
    e.stopPropagation();
    setCurrentImgIdx((prev) => (prev + 1) % images.length);
  };

  const handlePrevImage = (e) => {
    e.stopPropagation();
    setCurrentImgIdx((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleIncrease = (e) => {
    e.stopPropagation();
    if (quantity === 0) {
      onAddToCart(product, selectedSize);
    } else {
      updateQuantity(cartItemId, quantity + 1);
    }
  };

  const handleDecrease = (e) => {
    e.stopPropagation();
    if (quantity === 1) {
      removeItem(cartItemId);
    } else {
      updateQuantity(cartItemId, quantity - 1);
    }
  };

  return (
    <article
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
      style={{
        background: '#FFFFFF',
        border: `1px solid ${isHovered ? 'var(--rust)' : 'var(--line)'}`,
        borderRadius: '10px',
        overflow: 'hidden',
        transition: 'border-color 0.2s var(--ease-editorial), transform 0.2s var(--ease-editorial), box-shadow 0.2s var(--ease-editorial)',
        transform: isHovered ? 'translateY(-2px)' : 'translateY(0)',
        boxShadow: isHovered ? '0 10px 24px rgba(40, 23, 19, 0.06)' : '0 1px 3px rgba(40, 23, 19, 0.03)',
        display: 'flex',
        flexDirection: 'column',
        cursor: onClick ? 'pointer' : 'default',
        height: '100%',
      }}
    >
      {/* Uniform 4:3 Image Well */}
      <div
        style={{
          position: 'relative',
          aspectRatio: '4 / 5',
          background: '#FFFFFF',
          overflow: 'hidden',
          borderBottom: '1px solid rgba(40, 23, 19, 0.08)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 0,
            background: images.length > 0 && !imageError ? '#FFFFFF' : '#F8F5F0',
          }}
        >
          {images.length > 0 && !imageError ? (
            <>
              <img
                src={images[currentImgIdx]}
                alt={product.name}
                loading="lazy"
                decoding="async"
                onLoad={() => setImageLoaded(true)}
                onError={() => setImageError(true)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  opacity: imageLoaded ? 1 : 0,
                  transition: 'opacity 0.25s ease, transform 0.3s var(--ease-editorial)',
                  transform: isHovered ? 'scale(1.03)' : 'scale(1)',
                }}
              />
              {images.length > 1 && isHovered && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevImage}
                    aria-label="Previous product image"
                    style={{
                      position: 'absolute',
                      left: '8px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'rgba(255,255,255,0.92)',
                      border: '1px solid var(--line)',
                      borderRadius: '50%',
                      width: '28px',
                      height: '28px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      color: 'var(--ink)',
                      zIndex: 2,
                    }}
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextImage}
                    aria-label="Next product image"
                    style={{
                      position: 'absolute',
                      right: '8px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'rgba(255,255,255,0.92)',
                      border: '1px solid var(--line)',
                      borderRadius: '50%',
                      width: '28px',
                      height: '28px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      color: 'var(--ink)',
                      zIndex: 2,
                    }}
                  >
                    <ChevronRight size={14} />
                  </button>
                </>
              )}
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem', color: '#B5AEA6' }}>
              <Package size={30} strokeWidth={1.35} />
            </div>
          )}
        </div>

        {/* Top-left NEW or Category Badge */}
        {product.is_new_arrival ? (
          <span
            style={{
              position: 'absolute',
              top: '8px',
              left: '8px',
              background: '#EFE5DC',
              color: '#612C25',
              padding: '2px 7px',
              borderRadius: '4px',
              fontSize: '0.64rem',
              fontWeight: 700,
              letterSpacing: '0.07em',
              textTransform: 'uppercase',
              zIndex: 1,
            }}
          >
            New
          </span>
        ) : product.category ? (
          <span
            style={{
              position: 'absolute',
              top: '8px',
              left: '8px',
              background: 'rgba(250, 247, 242, 0.92)',
              border: '1px solid rgba(40, 23, 19, 0.1)',
              color: 'rgba(40, 23, 19, 0.68)',
              padding: '2px 7px',
              borderRadius: '4px',
              fontSize: '0.62rem',
              fontWeight: 600,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              zIndex: 1,
            }}
          >
            {product.category}
          </span>
        ) : null}
      </div>

      {/* Compact, Proportional Product Details */}
      <div
        style={{
          padding: '0.8rem 0.9rem 0.9rem',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: '0.35rem',
        }}
      >
        {(product.brand || product.category) && (
          <span
            style={{
              fontSize: '0.66rem',
              color: 'rgba(40, 23, 19, 0.56)',
              fontWeight: 600,
              letterSpacing: '0.07em',
              textTransform: 'uppercase',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {product.brand || product.category}
          </span>
        )}

        <h3
          style={{
            margin: 0,
            fontFamily: 'var(--font-body)',
            fontSize: '0.92rem',
            fontWeight: 600,
            color: 'var(--ink)',
            lineHeight: 1.32,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {product.name}
        </h3>

        {/* Size Selector: Pills for <=4 options, Compact Select for 5+ */}
        {sizeOptions.length > 0 && sizeOptions.length <= 4 && (
          <div
            style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', marginTop: '0.2rem' }}
            onClick={(e) => e.stopPropagation()}
          >
            {sizeOptions.map((size) => {
              const active = selectedSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedSize(size);
                  }}
                  style={{
                    padding: '0.22rem 0.5rem',
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    borderRadius: '4px',
                    cursor: 'pointer',
                    border: active ? '1px solid var(--ink)' : '1px solid var(--line)',
                    background: active ? 'var(--ink)' : '#FAF7F2',
                    color: active ? '#FFFFFF' : 'var(--ink)',
                    minHeight: '26px',
                    transition: 'all 0.15s',
                  }}
                >
                  {size}
                </button>
              );
            })}
          </div>
        )}

        {sizeOptions.length > 4 && (
          <div style={{ marginTop: '0.2rem' }} onClick={(e) => e.stopPropagation()}>
            <select
              aria-label={`Select size for ${product.name}`}
              value={selectedSize}
              onChange={(e) => {
                e.stopPropagation();
                setSelectedSize(e.target.value);
              }}
              style={{
                width: '100%',
                padding: '0.38rem 0.55rem',
                border: '1px solid var(--line)',
                borderRadius: '6px',
                fontSize: '0.78rem',
                background: '#FAF7F2',
                cursor: 'pointer',
                fontWeight: 500,
                color: 'var(--ink)',
              }}
            >
              {sizeOptions.map((size, idx) => (
                <option key={idx} value={size}>
                  Size: {size}
                </option>
              ))}
            </select>
          </div>
        )}

        <div style={{ flex: 1 }} />

        {/* Price Row */}
        <div style={{ marginTop: '0.35rem', display: 'flex', alignItems: 'baseline', gap: '0.25rem' }}>
          {product.price ? (
            <>
              <span style={{ fontSize: '1.02rem', fontWeight: 700, color: 'var(--ink)' }}>
                ₹{product.price}
              </span>
              {product.unit && (
                <span style={{ fontSize: '0.72rem', color: 'rgba(40, 23, 19, 0.58)', fontWeight: 500 }}>
                  / {product.unit}
                </span>
              )}
            </>
          ) : (
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--oxblood)' }}>
              Wholesale Quote
            </span>
          )}
        </div>

        {/* Actions */}
        <div style={{ marginTop: '0.35rem', display: 'flex', gap: '0.4rem' }}>
          <div style={{ flex: 1.2 }}>
            {quantity === 0 ? (
              <button
                type="button"
                onClick={handleIncrease}
                style={{
                  width: '100%',
                  minHeight: '36px',
                  background: '#612C25',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '0.45rem 0.6rem',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.25rem',
                  transition: 'background 0.2s var(--ease-editorial)',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#281713')}
                onMouseLeave={(e) => (e.currentTarget.style.background = '#612C25')}
              >
                <Plus size={13} />
                <span>Add</span>
              </button>
            ) : (
              <div
                onClick={(e) => e.stopPropagation()}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: '#FAF7F2',
                  border: '1px solid var(--oxblood)',
                  borderRadius: '6px',
                  padding: '0.15rem 0.25rem',
                  minHeight: '36px',
                }}
              >
                <button
                  type="button"
                  onClick={handleDecrease}
                  aria-label="Decrease quantity"
                  style={{
                    background: '#FFFFFF',
                    border: '1px solid var(--line)',
                    borderRadius: '4px',
                    width: '26px',
                    height: '26px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    color: 'var(--ink)',
                  }}
                >
                  <Minus size={12} />
                </button>
                <span style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--ink)' }}>
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={handleIncrease}
                  aria-label="Increase quantity"
                  style={{
                    background: 'var(--oxblood)',
                    border: 'none',
                    borderRadius: '4px',
                    width: '26px',
                    height: '26px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    color: '#FFFFFF',
                  }}
                >
                  <Plus size={12} />
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleRequestQuote}
            style={{
              flex: 1,
              minHeight: '36px',
              background: '#FFFFFF',
              color: 'var(--ink)',
              border: '1px solid var(--line)',
              borderRadius: '6px',
              padding: '0.45rem 0.5rem',
              fontSize: '0.78rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'border-color 0.2s, background 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'var(--oxblood)';
              e.currentTarget.style.background = '#FAF7F2';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--line)';
              e.currentTarget.style.background = '#FFFFFF';
            }}
          >
            Quote
          </button>
        </div>
      </div>
    </article>
  );
}
