import React from 'react';
import { FLAVOURS } from '../data';

interface HeroSectionProps {
  entered: boolean;
  activeFlav: number;
  autoplay: boolean;
  heroRef: React.RefObject<HTMLElement | null>;
  revealRef: React.RefObject<HTMLDivElement | null>;
  arcRef: React.RefObject<HTMLDivElement | null>;
  titleRef: React.RefObject<HTMLHeadingElement | null>;
  countRef: React.RefObject<HTMLDivElement | null>;
  onArcPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
  onArcPointerMove: (e: React.PointerEvent<HTMLDivElement>) => void;
  onArcPointerLeave: () => void;
  onArcPointerUp: (e: React.PointerEvent<HTMLDivElement>) => void;
  onArcPointerCancel: (e: React.PointerEvent<HTMLDivElement>) => void;
  onSelectFlavour: (idx: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleAutoplay: () => void;
  onInspectActive: () => void;
  onAddActiveToCart: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  entered,
  activeFlav,
  autoplay,
  heroRef,
  revealRef,
  arcRef,
  titleRef,
  countRef,
  onArcPointerDown,
  onArcPointerMove,
  onArcPointerLeave,
  onArcPointerUp,
  onArcPointerCancel,
  onSelectFlavour,
  onPrev,
  onNext,
  onToggleAutoplay,
  onInspectActive,
  onAddActiveToCart,
}) => {
  const activeFlavour = FLAVOURS[activeFlav];

  return (
    <section id="flavors" ref={heroRef} className={entered ? 'entered' : ''}>
      <div className="hero-vignette" aria-hidden="true" />
      <div ref={revealRef} className="reveal" aria-hidden="true" />
      <div className="hero-scrim" aria-hidden="true" />

      {/* Soft studio spotlight & floor shadow behind the 3D showcase */}
      <div className="hero-stage-glow" aria-hidden="true" />
      <div className="hero-stage-floor" aria-hidden="true" />

      {/* Interactive drag / raycast surface for the 3D pouches */}
      <div
        ref={arcRef}
        className="arc"
        onPointerDown={onArcPointerDown}
        onPointerMove={onArcPointerMove}
        onPointerLeave={onArcPointerLeave}
        onPointerUp={onArcPointerUp}
        onPointerCancel={onArcPointerCancel}
      />

      {/* Minimal Editorial + Clean Bento Glass Grid */}
      <div className="hero-editorial">
        <div className="hero-index-row">
          <div className="hero-index" aria-hidden="true">
            <span ref={countRef} className="hero-index-cur num-disp">
              02
            </span>
            <span className="hero-index-total">/ 05</span>
          </div>
          <span className="hero-roast-summary">
            {activeFlavour.price.toFixed(2)} JOD · 250g
          </span>
        </div>

        <h1
          id="title"
          ref={titleRef}
          className="disp"
          aria-live="polite"
        />

        {/* Bento Glass Grid (2 + 3) */}
        <div className="hero-glass-grid" role="tablist" aria-label="اختر الخلطة">
          {FLAVOURS.map((flav, idx) => {
            const isActive = activeFlav === idx;
            return (
              <button
                key={flav.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={flav.name}
                className={`glass-tile ${idx < 2 ? 'glass-tile-wide' : ''} ${isActive ? 'active' : ''}`}
                style={
                  isActive
                    ? {
                        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.52), 0 14px 28px -10px ${flav.color}aa`,
                      }
                    : undefined
                }
                onClick={() => onSelectFlavour(idx)}
              >
                <span className="glass-tile-top">
                  <span className="glass-tile-num">0{idx + 1}</span>
                  <span
                    className="glass-tile-dot"
                    style={{ background: flav.color }}
                    aria-hidden="true"
                  />
                </span>
                <span className="glass-tile-label">
                  {flav.cardLines[0]} {flav.cardLines[1]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="hero-actions-bar">
          <button
            type="button"
            className="hero-primary-btn"
            onClick={onAddActiveToCart}
          >
            أضف للسلة
          </button>

          <button
            type="button"
            className="hero-brew-btn"
            onClick={onInspectActive}
          >
            طريقة التحضير
          </button>

          <div className="hero-nav-cluster">
            <button
              type="button"
              className="hero-arrow-btn"
              aria-label="الخلطة السابقة"
              onClick={onPrev}
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14" />
                <path d="M13 6l6 6-6 6" />
              </svg>
            </button>

            <button
              id="play"
              type="button"
              aria-label="الخلطة التالية"
              onClick={onNext}
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M19 12H5" />
                <path d="M11 6l-6 6 6 6" />
              </svg>
            </button>

            <button
              id="auto"
              type="button"
              aria-pressed={autoplay}
              aria-label={autoplay ? 'إيقاف التشغيل التلقائي' : 'تشغيل تلقائي'}
              onClick={onToggleAutoplay}
            >
              <span className="auto-ring" aria-hidden="true">
                {autoplay ? (
                  <svg viewBox="0 0 12 12" width="8" height="8" fill="currentColor">
                    <rect x="2.2" y="2" width="2.4" height="8" rx="1" />
                    <rect x="7.4" y="2" width="2.4" height="8" rx="1" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 12 12" width="8" height="8" fill="currentColor">
                    <path d="M3.2 2.2l6.5 3.8-6.5 3.8V2.2z" />
                  </svg>
                )}
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
