import React from 'react';
import { FLAVOURS, PACK_PRESETS } from '../data';
import { toArabicDigits } from '../lib/motion';

interface GiftBuilderSectionProps {
  rangeRevealed: boolean;
  packSlots: (number | null)[];
  glowColor: string;
  buyAdded: boolean;
  activeFlavName: string;
  pouchUrls: string[];
  rangeRef: React.RefObject<HTMLElement | null>;
  glowRef: React.RefObject<HTMLDivElement | null>;
  slotBarRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  onApplyPreset: (slots: readonly [number, number, number]) => void;
  onAddThumb: (flavIdx: number) => void;
  onRemoveSlot: (slotIdx: number) => void;
  onFillEmptySlot: () => void;
  onBuyPack: () => void;
}

export const GiftBuilderSection: React.FC<GiftBuilderSectionProps> = ({
  rangeRevealed,
  packSlots,
  glowColor,
  buyAdded,
  activeFlavName,
  pouchUrls,
  rangeRef,
  glowRef,
  slotBarRefs,
  onApplyPreset,
  onAddThumb,
  onRemoveSlot,
  onFillEmptySlot,
  onBuyPack,
}) => {
  const filledCount = packSlots.filter((x) => x !== null).length;
  const remainingNeeded = 3 - filledCount;

  return (
    <section
      id="range"
      ref={rangeRef}
      className={rangeRevealed ? 'revealed' : ''}
    >
      <div className="range-grid">
        <div className="range-controls">
          <p className="range-kicker">تشكيلة الضيافة · توفير ٢.٥٠ د.أ</p>
          <h2 className="range-head disp">
            <span className="rev-line">
              <span>صندوق الهدايا الثلاثي</span>
            </span>
          </h2>
          <p className="range-sub">
            اختر ثلاث عبوات (٧٥٠ غرام إجمالاً) من خلطات المحمصة الطازجة، أو اعتمد إحدى التشكيلات الجاهزة.
          </p>

          <div className="presets-row">
            {PACK_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className="preset-btn"
                onClick={() => onApplyPreset(preset.slots)}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="builder-list">
            {FLAVOURS.map((flav, idx) => {
              const url = pouchUrls[idx];
              const countInPack = packSlots.filter((x) => x === idx).length;
              return (
                <button
                  key={flav.id}
                  type="button"
                  className={`builder-row ${countInPack > 0 ? 'selected' : ''}`}
                  disabled={remainingNeeded === 0 && countInPack === 0}
                  onClick={() => onAddThumb(idx)}
                >
                  <span
                    className="builder-row-thumb"
                    style={{ background: flav.color }}
                  >
                    <span
                      className="builder-row-spr spr"
                      style={url ? { backgroundImage: `url(${url})` } : undefined}
                    />
                  </span>
                  <span className="builder-row-info">
                    <span className="builder-row-name">{flav.name}</span>
                    <span className="builder-row-meta">
                      {flav.origin} · {flav.roastLevel}
                    </span>
                  </span>
                  <span className={`builder-row-badge ${countInPack > 0 ? 'on' : ''}`}>
                    {countInPack > 0 ? `×${toArabicDigits(countInPack)}` : '+ أضف'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="gift-stage">
          <div
            ref={glowRef}
            className="gift-crate"
            style={{ '--g': glowColor } as React.CSSProperties}
          >
            <div className="gift-crate-head">
              <span className="gift-crate-title">صندوق دار بن معروف</span>
              <span className="gift-crate-count">
                {toArabicDigits(filledCount)} / ٣ عبوات
              </span>
            </div>

            <div className="gift-bays">
              {packSlots.map((flavIdx, slotIdx) => {
                const filled = flavIdx !== null;
                const url = filled ? pouchUrls[flavIdx] : null;
                const flav = filled ? FLAVOURS[flavIdx] : null;
                return (
                  <div
                    key={slotIdx}
                    className={`bay ${filled ? 'filled' : ''}`}
                    style={
                      flav
                        ? { borderColor: `${flav.color}55` }
                        : undefined
                    }
                  >
                    <span className="bay-num">
                      {toArabicDigits(String(slotIdx + 1).padStart(2, '0'))}
                    </span>

                    {filled && flav ? (
                      <>
                        <div
                          key={`${slotIdx}-${flavIdx}`}
                          ref={(el) => {
                            slotBarRefs.current[slotIdx] = el;
                          }}
                          className="bay-bar spr"
                          style={url ? { backgroundImage: `url(${url})` } : undefined}
                        />
                        <span className="bay-name">{flav.cardLines[0]}</span>
                        <button
                          type="button"
                          className="bay-btn remove"
                          aria-label={`إزالة ${flav.name} من الخانة ${toArabicDigits(slotIdx + 1)}`}
                          onClick={() => onRemoveSlot(slotIdx)}
                        >
                          إزالة
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="bay-btn add"
                        aria-label={`إضافة ${activeFlavName} إلى الخانة ${toArabicDigits(slotIdx + 1)}`}
                        onClick={onFillEmptySlot}
                      >
                        <span aria-hidden="true">+</span>
                        <span>إضافة خلطة</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="gift-crate-foot">
              <div className="gift-crate-price">
                <span className="gift-price-now">١٠.٥٠ د.أ</span>
                <span className="gift-price-was">بدلاً من ١٣.٠٠ د.أ</span>
              </div>

              <button
                id="buy"
                type="button"
                className={buyAdded ? 'added' : ''}
                disabled={remainingNeeded > 0 && !buyAdded}
                onClick={onBuyPack}
              >
                {buyAdded ? (
                  <span>تمت الإضافة للسلة</span>
                ) : remainingNeeded > 0 ? (
                  <span>اختر {toArabicDigits(remainingNeeded)} لإكمال الصندوق</span>
                ) : (
                  <span>أضف الصندوق للسلة</span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
