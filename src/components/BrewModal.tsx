import React, { useEffect, useRef } from 'react';
import { Flavour } from '../data';
import { formatArabicPrice } from '../lib/motion';

interface BrewModalProps {
  flavour: Flavour | null;
  pouchUrl?: string;
  isLive: boolean;
  onClose: () => void;
  onSelectActive: (id: number) => void;
  onAddToCart: (id: number) => void;
}

export const BrewModal: React.FC<BrewModalProps> = ({
  flavour,
  pouchUrl,
  isLive,
  onClose,
  onSelectActive,
  onAddToCart,
}) => {
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!flavour) return;
    closeRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [flavour, onClose]);

  if (!flavour) return null;

  return (
    <div
      className="brew-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`دليل تحضير ${flavour.name}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="brew-modal">
        <button
          ref={closeRef}
          type="button"
          className="brew-close"
          onClick={onClose}
          aria-label="إغلاق دليل التحضير"
        >
          ×
        </button>

        <div className="brew-grid">
          <div className="brew-visual" style={{ background: flavour.color }}>
            <div
              className="brew-pouch spr"
              style={pouchUrl ? { backgroundImage: `url(${pouchUrl})` } : undefined}
            />
          </div>

          <div className="brew-content">
            <div className="brew-meta">
              <span>{flavour.origin}</span>
              <span aria-hidden="true">·</span>
              <span>{flavour.roastLevel}</span>
              <span aria-hidden="true">·</span>
              <span>{flavour.grind}</span>
            </div>

            <h3 className="brew-title disp">{flavour.name}</h3>
            <p className="brew-notes">{flavour.tastingNotes}</p>
            <p className="brew-ing">{flavour.ingredients}</p>

            <div className="brew-specs">
              <div className="brew-spec-row">
                <span className="brew-spec-k">الأداة المقترحة</span>
                <span className="brew-spec-v">{flavour.brew.method}</span>
              </div>
              <div className="brew-spec-row">
                <span className="brew-spec-k">المعيار</span>
                <span className="brew-spec-v">{flavour.brew.dose}</span>
              </div>
              <div className="brew-spec-row">
                <span className="brew-spec-k">حرارة الماء</span>
                <span className="brew-spec-v">{flavour.brew.temp}</span>
              </div>
              <div className="brew-spec-row">
                <span className="brew-spec-k">زمن الاستخلاص</span>
                <span className="brew-spec-v">{flavour.brew.time}</span>
              </div>
            </div>

            <div className="brew-actions">
              <button
                type="button"
                className="brew-btn-primary"
                onClick={() => {
                  onAddToCart(flavour.id);
                  onClose();
                }}
              >
                أضف للسلة · {formatArabicPrice(flavour.price)} د.أ
              </button>
              {!isLive && (
                <button
                  type="button"
                  className="brew-btn-secondary"
                  onClick={() => {
                    onSelectActive(flavour.id);
                    onClose();
                  }}
                >
                  اعتماد بالقوس
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
