import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FileText } from 'lucide-react';

const HERO_IMAGE_URL = '/Sleek Stainless Cookware Still Life.png';

export default function ScrollHero({ companyName, heroImage }) {
  return (
    <section
      className="editorial-hero"
      style={{
        marginTop: '66px',
        background: 'linear-gradient(110deg, #FFFFFF 0%, var(--paper) 45%, var(--limestone) 100%)',
        borderBottom: '1px solid var(--line)',
        position: 'relative',
        overflow: 'hidden',
        minHeight: 'clamp(420px, 56vh, 560px)',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      {/* Seamless Hero Photography (Unified on Desktop & Mobile) */}
      <div
        className="hero-backdrop-media"
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          width: '62%',
          zIndex: 0,
        }}
      >
        <img
          src={HERO_IMAGE_URL || heroImage}
          alt=""
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center center',
            display: 'block',
            filter: 'contrast(1.04) saturate(1.05)',
          }}
        />
        {/* Desktop left-to-right fade */}
        <div
          className="hero-fade-desktop"
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(90deg, var(--paper) 0%, rgba(250, 247, 242, 0.85) 14%, rgba(250, 247, 242, 0) 38%)',
          }}
        />
        {/* Mobile top-to-bottom fade */}
        <div
          className="hero-fade-mobile"
          style={{
            display: 'none',
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, var(--paper) 0%, rgba(250, 247, 242, 0.94) 42%, rgba(250, 247, 242, 0.35) 68%, rgba(250, 247, 242, 0.05) 100%)',
          }}
        />
      </div>

      {/* Foreground Copy Container */}
      <div
        className="editorial-hero-inner"
        style={{
          maxWidth: '1320px',
          width: '100%',
          margin: '0 auto',
          padding: 'clamp(2.5rem, 5vw, 4.5rem) clamp(1rem, 3vw, 2rem)',
          position: 'relative',
          zIndex: 2,
        }}
      >
        <div className="hero-copy-col" style={{ maxWidth: '500px' }}>
          <p
            style={{
              fontSize: '0.72rem',
              fontWeight: 600,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: 'rgba(40, 23, 19, 0.65)',
              marginBottom: '0.85rem',
            }}
          >
            Stainless Steel Kitchenware
          </p>

          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(2.75rem, 5.5vw, 4.65rem)',
              fontWeight: 600,
              lineHeight: 0.96,
              letterSpacing: '-0.02em',
              color: 'var(--ink)',
              marginBottom: '1rem',
            }}
          >
            Tools for
            <br />
            <em style={{ fontStyle: 'italic', fontWeight: 500 }}>Every</em> Kitchen
          </h1>

          <p
            style={{
              fontSize: 'clamp(0.92rem, 1.3vw, 1.05rem)',
              color: 'rgba(40, 23, 19, 0.8)',
              lineHeight: 1.55,
              marginBottom: '1.6rem',
              maxWidth: '390px',
            }}
          >
            {companyName
              ? `${companyName} — premium steel utensils, ready for bulk and retail supply.`
              : 'Premium steel utensils, ready for bulk and retail supply.'}
          </p>

          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <Link
              to="/products"
              style={{
                background: 'var(--oxblood)',
                color: '#FFFFFF',
                padding: '0.8rem 1.4rem',
                borderRadius: '4px',
                fontWeight: 600,
                fontSize: '0.85rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                minHeight: '42px',
                transition: 'background 0.2s var(--ease-editorial)',
              }}
            >
              <span>Browse Catalogue</span>
              <ArrowRight size={15} />
            </Link>

            <Link
              to="/contact"
              style={{
                background: 'rgba(255, 255, 255, 0.88)',
                color: 'var(--ink)',
                padding: '0.8rem 1.25rem',
                borderRadius: '4px',
                border: '1px solid var(--line)',
                fontWeight: 600,
                fontSize: '0.85rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                minHeight: '42px',
                transition: 'border-color 0.2s var(--ease-editorial)',
              }}
            >
              <FileText size={14} />
              <span>Get a Quote</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Subtle architectural year marker on right edge (desktop) */}
      <div
        className="hero-side-marker"
        aria-hidden="true"
        style={{
          position: 'absolute',
          right: '1.5rem',
          top: '2rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '0.5rem',
          fontSize: '0.62rem',
          letterSpacing: '0.2em',
          color: 'rgba(40, 23, 19, 0.58)',
          fontWeight: 600,
          zIndex: 2,
        }}
      >
        <span>EST.</span>
        <span>20+ YRS</span>
        <span style={{ width: '1px', height: '30px', background: 'var(--line)' }} />
      </div>

      <style>{`
        @media (max-width: 768px) {
          .editorial-hero {
            flex-direction: column-reverse !important;
            min-height: auto !important;
            align-items: stretch !important;
          }
          .hero-backdrop-media {
            position: relative !important;
            width: 100% !important;
            height: 210px !important;
            top: auto !important;
            right: auto !important;
            bottom: auto !important;
          }
          .hero-backdrop-media img {
            object-position: center center !important;
          }
          .hero-fade-desktop,
          .hero-fade-mobile,
          .hero-side-marker {
            display: none !important;
          }
          .editorial-hero-inner {
            padding: 1.4rem 1rem 1.25rem !important;
          }
        }
      `}</style>
    </section>
  );
}
