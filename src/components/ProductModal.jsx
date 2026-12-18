import React, { useState, useEffect } from 'react';
import { X, Package, ShoppingCart, ChevronLeft, ChevronRight } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { detectAndLoadCompany } from '../lib/domainDetection';

export default function ProductModal({ isOpen, onClose, product }) {
  const { addBulkItems } = useCart();
  const [rows, setRows] = useState([]);
  const [hasSpecs, setHasSpecs] = useState(false);
  const [isCarouselOpen, setIsCarouselOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [descExpanded, setDescExpanded] = useState(false);
  const [companyPhone, setCompanyPhone] = useState('');

  const allImages = product ? Array.from(new Set([product.image_url, ...(product.images || [])].filter(Boolean))) : [];

  useEffect(() => {
    if (product && (!product.price || Number(product.price) === 0)) {
      detectAndLoadCompany().then(({ company }) => {
        if (company) {
          setCompanyPhone(company.phone || company.contact_phone || '');
        }
      });
    }
  }, [product]);

  const handleRequestQuote = () => {
    const phone = companyPhone ? companyPhone.replace(/\D/g, '') : '';
    const formattedPhone = phone.length === 10 ? `91${phone}` : phone;

    const itemsRequested = rows.filter(r => r.quantity > 0).map(r => `- ${r.quantity} ${r.unit} of Size: ${r.size || 'Std'}`).join('\n');
    const itemsStr = itemsRequested ? `\nRequested Quantities:\n${itemsRequested}\n` : '';

    const message = `Hi, I would like to request a quote for:
*${product.name}*
${product.brand ? `Brand: ${product.brand}\n` : ''}${product.description ? `Details: ${product.description}\n` : ''}${itemsStr}
Product Link: ${window.location.origin}/products

Could you please provide the pricing and availability?`;

    const waUrl = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank');
  };

  // Initialize rows based on product sizes and variants
  useEffect(() => {
    if (isOpen && product) {
      let newRows = [];
      if (product.size_variants && Array.isArray(product.size_variants) && product.size_variants.length > 0) {
        newRows = product.size_variants.map(v => ({
          product_code: v.product_code || '',
          size: v.size || '',
          capacity: v.capacity || '',
          quantity: 0,
          unit: 'pieces',
          weight: v.weight || '',
          dimensions: v.dimensions || '',
          originalVariantId: v.id
        }));
      } else {
        let sizeOptions = [];
        if (Array.isArray(product.size)) {
          sizeOptions = product.size;
        } else if (product.sizes && Array.isArray(product.sizes)) {
          sizeOptions = product.sizes;
        } else if (typeof product.size === 'string' && product.size) {
          sizeOptions = product.size.split(',').map(s => s.trim());
        }

        newRows = sizeOptions.map(size => ({
          product_code: '',
          size,
          capacity: '',
          quantity: 0,
          unit: 'pieces',
          weight: '',
          dimensions: ''
        }));
      }

      if (newRows.length === 0) {
        setRows([{ product_code: '', size: '', capacity: '', quantity: 0, unit: 'pieces', weight: '', dimensions: '' }]);
      } else {
        setRows(newRows);
      }
    }
  }, [isOpen, product]);

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const updateRowQuantity = (index, qty) => {
    setRows(prev => {
      const newRows = [...prev];
      newRows[index].quantity = Math.max(0, qty);
      return newRows;
    });
  };

  const updateRowUnit = (index, unit) => {
    setRows(prev => {
      const newRows = [...prev];
      newRows[index].unit = unit;
      return newRows;
    });
  };

  const handleAddToCart = () => {
    const itemsToAdd = rows
      .filter(row => row.quantity > 0)
      .map(row => {
        let finalSize = row.size;
        if (row.dimensions || row.weight) {
          const specParts = [];
          if (row.dimensions) specParts.push(row.dimensions);
          if (row.weight) specParts.push(`Wt: ${row.weight}`);
          if (specParts.length > 0) {
            finalSize = `${row.size} (${specParts.join(', ')})`;
          }
        }
        return {
          product,
          size: finalSize,
          quantity: row.quantity,
          unit: row.unit
        };
      });

    if (itemsToAdd.length > 0) {
      addBulkItems(itemsToAdd);
      onClose();
    }
  };

  if (!isOpen || !product) return null;

  const totalQuantity = rows.reduce((sum, row) => sum + row.quantity, 0);

  return (
    <div
      onClick={handleBackdropClick}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.5)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'flex-end', /* Bottom aligned on mobile */
        justifyContent: 'center',
        padding: window.innerWidth <= 768 ? '0' : '1rem',
        animation: 'fadeIn 0.2s ease-out'
      }}
    >
      <div
        style={{
          background: 'white',
          borderRadius: window.innerWidth <= 768 ? '16px 16px 0 0' : '8px',
          width: '100%',
          maxWidth: '640px',
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.1)',
          overflow: 'hidden',
          animation: 'slideUp 0.3s ease-out'
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1rem 1.25rem',
          borderBottom: '1px solid #E2DAD0',
          background: '#F7F3EE'
        }}>
          <h2 style={{ margin: 0, fontSize: '1.05rem', fontFamily: 'var(--font-display)', fontWeight: 600, color: '#1E1815' }}>
            Product Details
          </h2>
          <button
            onClick={onClose}
            aria-label="Close product details"
            style={{
              background: '#FFFFFF',
              border: '1px solid #E2DAD0',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              cursor: 'pointer',
              color: '#1E1815',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background 0.2s'
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Product Info Summary */}
        {/* Scrollable Body */}
        <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
        {/* Product Header Info */}
        <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem', borderBottom: '1px solid #e5e7eb' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', width: '100%' }}>
              <div
                onClick={() => {
                  if (allImages.length > 0) {
                    setCurrentImageIndex(0);
                    setIsCarouselOpen(true);
                  }
                }}
                style={{
                  position: 'relative', width: '100%', aspectRatio: '4 / 5', maxHeight: '38vh', borderRadius: '10px', overflow: 'hidden', background: '#FFFFFF', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #E6DFD5'
                }}
              >
                {allImages.length > 0 ? (
                  <>
                    <img src={allImages[currentImageIndex] || allImages[0]} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '0.25rem' }} />
                    {allImages.length > 1 && (
                      <>
                        <button
                          type="button"
                          aria-label="Previous image"
                          onClick={(e) => {
                            e.stopPropagation();
                            setCurrentImageIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
                          }}
                          style={{
                            position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)',
                            width: '34px', height: '34px', borderRadius: '50%',
                            background: 'rgba(255, 255, 255, 0.92)', border: '1px solid #E6DFD5',
                            color: '#281713', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            cursor: 'pointer', boxShadow: '0 2px 6px rgba(0,0,0,0.12)'
                          }}
                        >
                          <ChevronLeft size={18} />
                        </button>
                        <button
                          type="button"
                          aria-label="Next image"
                          onClick={(e) => {
                            e.stopPropagation();
                            setCurrentImageIndex((prev) => (prev + 1) % allImages.length);
                          }}
                          style={{
                            position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)',
                            width: '34px', height: '34px', borderRadius: '50%',
                            background: 'rgba(255, 255, 255, 0.92)', border: '1px solid #E6DFD5',
                            color: '#281713', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            cursor: 'pointer', boxShadow: '0 2px 6px rgba(0,0,0,0.12)'
                          }}
                        >
                          <ChevronRight size={18} />
                        </button>
                      </>
                    )}
                    {allImages.length > 1 && (
                      <span style={{
                        position: 'absolute', bottom: '4px', right: '4px',
                        background: 'rgba(15, 23, 42, 0.75)', color: '#fff',
                        fontSize: '0.65rem', fontWeight: 700, padding: '1px 5px', borderRadius: '4px'
                      }}>
                        +{allImages.length - 1}
                      </span>
                    )}
                  </>
                ) : (
                  <Package size={40} color="#94a3b8" />
                )}
              </div>
              {allImages.length > 1 && (
                <div style={{ display: 'flex', gap: '0.4rem', maxWidth: '100%', overflowX: 'auto', paddingBottom: '2px' }}>
                  {allImages.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setCurrentImageIndex(idx);
                        setIsCarouselOpen(true);
                      }}
                      style={{
                        width: '52px', height: '52px', padding: '3px', borderRadius: '6px',
                        border: '1px solid #cbd5e1', background: '#f8fafc', cursor: 'pointer', flexShrink: 0,
                        overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}
                      title={`View image ${idx + 1}`}
                    >
                      <img src={imgUrl} alt={`${product.name} ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div style={{ flex: 1 }}>
              <h3 style={{ margin: '0 0 0.35rem', fontSize: '1.125rem', fontWeight: 800, color: '#0f172a', lineHeight: '1.2' }}>{product.name}</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#0369a1', background: '#e0f2fe', padding: '2px 8px', borderRadius: '4px' }}>
                  {product.category}
                </span>
                {product.brand && (
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#b45309', background: '#fef3c7', padding: '2px 8px', borderRadius: '4px' }}>
                    {product.brand}
                  </span>
                )}
              </div>
              <p style={{ margin: 0, fontSize: '1.125rem', fontWeight: 700, color: '#543222' }}>
                {product.price ? `₹${product.price}` : 'Request Quote'} {product.price && product.unit ? `/ ${product.unit}` : ''}
              </p>
            </div>
          </div>

          {/* Description */}
          {product.description && (
            <div style={{
              fontSize: '0.85rem', color: '#475569', lineHeight: '1.5',
              background: '#f8fafc', padding: '0.75rem 1rem', borderRadius: '8px',
              borderLeft: '3px solid #cbd5e1'
            }}>
              <div
                className="description-scroll-container"
                style={{
                  maxHeight: descExpanded ? '250px' : '100px',
                  overflowY: 'auto',
                  transition: 'max-height 0.3s ease-in-out',
                  paddingRight: '6px'
                }}
              >
                <div
                  dangerouslySetInnerHTML={{ __html: product.description }}
                  className="description-html-content"
                  style={{ fontSize: '0.82rem', color: '#334155' }}
                />
              </div>
              {product.description.length > 200 && (
                <button
                  onClick={() => setDescExpanded(!descExpanded)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#2563eb',
                    fontWeight: 800,
                    fontSize: '0.72rem',
                    cursor: 'pointer',
                    padding: '4px 0 0 0',
                    marginTop: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    textTransform: 'uppercase'
                  }}
                >
                  {descExpanded ? 'Collapse Description' : 'Read Full Description'}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Table Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem' }}>
          <h4 style={{ margin: '0 0 0.75rem 0', fontSize: '0.85rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase' }}>Available Sizes & Specs</h4>
          {(() => {
            const hasCode = rows.some(r => r.product_code);
            const hasSize = rows.some(r => r.size);
            const hasCapacity = rows.some(r => r.capacity);
            const hasSpecs = rows.some(r => r.weight || r.dimensions);
            return (
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr>
                    {hasCode && <th style={{ paddingBottom: '0.5rem', borderBottom: '2px solid #e2e8f0', fontSize: '0.75rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Code</th>}
                    {hasSize && <th style={{ paddingBottom: '0.5rem', borderBottom: '2px solid #e2e8f0', fontSize: '0.75rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Size</th>}
                    {hasCapacity && <th style={{ paddingBottom: '0.5rem', borderBottom: '2px solid #e2e8f0', fontSize: '0.75rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Capacity</th>}
                    {hasSpecs && <th style={{ paddingBottom: '0.5rem', borderBottom: '2px solid #e2e8f0', fontSize: '0.75rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Specs</th>}
                    <th style={{ paddingBottom: '0.5rem', borderBottom: '2px solid #e2e8f0', fontSize: '0.75rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', textAlign: 'center' }}>Qty</th>
                    <th style={{ paddingBottom: '0.5rem', borderBottom: '2px solid #e2e8f0', fontSize: '0.75rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Unit</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, idx) => (
                    <tr key={idx}>
                      {hasCode && (
                        <td style={{ padding: '0.75rem 0', borderBottom: '1px solid #f1f5f9', fontSize: '0.85rem', fontWeight: 800, color: '#0369a1' }}>
                          {row.product_code || '—'}
                        </td>
                      )}
                      {hasSize && (
                        <td style={{ padding: '0.75rem 0', borderBottom: '1px solid #f1f5f9', fontSize: '0.875rem', fontWeight: 700, color: '#0f172a' }}>
                          {row.size || 'Std'}
                        </td>
                      )}
                      {hasCapacity && (
                        <td style={{ padding: '0.75rem 0', borderBottom: '1px solid #f1f5f9', fontSize: '0.85rem', fontWeight: 800, color: '#059669' }}>
                          {row.capacity || '—'}
                        </td>
                      )}
                      {hasSpecs && (
                        <td style={{ padding: '0.75rem 0', borderBottom: '1px solid #f1f5f9', fontSize: '0.75rem', color: '#64748b' }}>
                          {row.weight && <div style={{ marginBottom: '2px' }}><span style={{ fontWeight: 600 }}>Wt:</span> {row.weight}</div>}
                          {row.dimensions && <div><span style={{ fontWeight: 600 }}>Dim:</span> {row.dimensions}</div>}
                        </td>
                      )}
                      <td style={{ padding: '0.75rem 0.5rem', borderBottom: '1px solid #f1f5f9', textAlign: 'center' }}>
                        <input
                          type="number"
                          min="0"
                          value={row.quantity === 0 ? '' : row.quantity}
                          placeholder="0"
                          onChange={(e) => {
                            const val = parseInt(e.target.value);
                            updateRowQuantity(idx, isNaN(val) ? 0 : val);
                          }}
                          style={{
                            width: '72px',
                            height: '38px',
                            fontSize: '0.95rem',
                            padding: '0.4rem',
                            border: '1px solid #cbd5e1',
                            borderRadius: '6px',
                            outline: 'none',
                            fontFamily: 'inherit',
                            fontSize: '0.875rem',
                            textAlign: 'center',
                            fontWeight: 600
                          }}
                        />
                      </td>
                      <td style={{ padding: '0.75rem 0', borderBottom: '1px solid #f1f5f9' }}>
                        <select
                          value={row.unit}
                          onChange={(e) => updateRowUnit(idx, e.target.value)}
                          style={{
                            width: '100%',
                            padding: '0.4rem',
                            border: '1px solid #cbd5e1',
                            borderRadius: '6px',
                            outline: 'none',
                            background: 'white',
                            fontFamily: 'inherit',
                            fontSize: '0.8rem',
                            fontWeight: 500
                          }}
                        >
                          <option value="pieces">Pcs</option>
                          <option value="bundles">Bdl</option>
                          <option value="kgs">Kgs</option>
                          <option value="MT">MT</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            );
          })()}
        </div>
        </div>

        {/* Footer */}
        <div style={{
          padding: '1rem 1.25rem',
          background: 'white',
          borderTop: '1px solid #e2e8f0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 -4px 10px rgba(0,0,0,0.02)'
        }}>
          <span style={{ fontSize: '0.875rem', color: '#475569', fontWeight: 600 }}>
            {totalQuantity} {totalQuantity === 1 ? 'item' : 'items'}
          </span>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              onClick={handleRequestQuote}
              style={{
                background: '#FFFFFF',
                color: '#1E1815',
                border: '1px solid #C9BEB0',
                padding: '0.75rem 1.15rem',
                borderRadius: '4px',
                fontSize: '0.9rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                transition: 'background 0.2s'
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = '#F7F3EE')}
              onMouseLeave={(e) => (e.currentTarget.style.background = '#FFFFFF')}
            >
              Request Quote
            </button>
            <button
              onClick={handleAddToCart}
              disabled={totalQuantity === 0}
              style={{
                background: totalQuantity === 0 ? '#D6CEC4' : '#543222',
                color: 'white',
                border: 'none',
                padding: '0.75rem 1.25rem',
                borderRadius: '4px',
                fontSize: '0.9rem',
                fontWeight: 600,
                cursor: totalQuantity === 0 ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                transition: 'background 0.2s'
              }}
            >
              <ShoppingCart size={18} />
              Add To Cart
            </button>
          </div>
        </div>
      </div>

      {/* Image Carousel Overlay */}
      {isCarouselOpen && (
        <div
          onClick={() => setIsCarouselOpen(false)}
          style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0, 0, 0, 0.95)', zIndex: 100000,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexDirection: 'column',
            animation: 'fadeIn 0.2s ease-out'
          }}
        >
          <button
            onClick={() => setIsCarouselOpen(false)}
            style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', cursor: 'pointer' }}
          >
            <X size={24} />
          </button>

          <img
            src={allImages[currentImageIndex]}
            alt={`${product.name} - ${currentImageIndex + 1}`}
            style={{ maxWidth: '95vw', maxHeight: '80vh', objectFit: 'contain' }}
            onClick={(e) => e.stopPropagation()}
          />

          {allImages.length > 1 && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); setCurrentImageIndex(prev => prev === 0 ? allImages.length - 1 : prev - 1); }}
                style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', cursor: 'pointer' }}
              >
                <ChevronLeft size={24} />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); setCurrentImageIndex(prev => prev === allImages.length - 1 ? 0 : prev + 1); }}
                style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', cursor: 'pointer' }}
              >
                <ChevronRight size={24} />
              </button>
              <div style={{ position: 'absolute', bottom: '2rem', color: 'white', fontSize: '0.875rem', fontWeight: 600, background: 'rgba(0,0,0,0.5)', padding: '4px 12px', borderRadius: '20px' }}>
                {currentImageIndex + 1} / {allImages.length}
              </div>
            </>
          )}
        </div>
      )}

      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { transform: translateY(100%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        .description-html-content h1 {
          font-size: 1.05rem;
          font-weight: 800;
          color: #0f172a;
          margin-top: 0.25rem;
          margin-bottom: 0.25rem;
        }
        .description-html-content h2 {
          font-size: 0.95rem;
          font-weight: 700;
          color: #1e293b;
          margin-top: 0.25rem;
          margin-bottom: 0.2;
        }
        .description-html-content p {
          margin-bottom: 0.5rem;
          line-height: 1.45;
          color: #475569;
        }
        .description-html-content ul {
          margin-left: 1.1rem;
          margin-bottom: 0.5rem;
          list-style-type: disc;
          padding-left: 2px;
        }
        .description-html-content li {
          margin-bottom: 0.25rem;
          line-height: 1.4;
          color: #475569;
        }
        .description-html-content strong {
          color: #0f172a;
          font-weight: 700;
        }
        .description-scroll-container::-webkit-scrollbar {
          width: 5px;
        }
        .description-scroll-container::-webkit-scrollbar-track {
          background: #f8fafc;
          border-radius: 4px;
        }
        .description-scroll-container::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 4px;
        }
      `}</style>
    </div>
  );
}
