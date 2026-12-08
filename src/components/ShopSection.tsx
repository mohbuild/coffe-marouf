import React from 'react';
import { FLAVOURS } from '../data';
import { formatArabicPrice, toArabicDigits } from '../lib/motion';

export type ShopFilter = 'all' | 'arabic' | 'espresso';

interface ShopSectionProps {
  shopRevealed: boolean;
  shopReady: boolean;
  shopFilter: ShopFilter;
  activeFlav: number;
  pouchUrls: string[];
  shopRef: React.RefObject<HTMLElement | null>;
  spotlightPkRef: React.RefObject<HTMLDivElement | null>;
  catalogPkRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  onFilterChange: (filter: ShopFilter) => void;
  onSpotlightPointerMove: (e: React.PointerEvent<HTMLDivElement>) => void;
  onSpotlightPointerLeave: () => void;
  onSpotlightClick: () => void;
  onSelectActive: (flavIdx: number) => void;
  onInspectFlavour: (flavIdx: number) => void;
  onAddBag: (flavIdx: number, sourceEl: HTMLElement | null, e: React.MouseEvent) => void;
}

export const ShopSection: React.FC<ShopSectionProps> = ({
  shopRevealed,
  shopReady,
  shopFilter,
  activeFlav,
  pouchUrls,
  shopRef,
  spotlightPkRef,
  catalogPkRefs,
  onFilterChange,
  onSpotlightPointerMove,
  onSpotlightPointerLeave,
  onSpotlightClick,
  onSelectActive,
  onInspectFlavour,
  onAddBag,
}) => {
  const activeFlavour = FLAVOURS[activeFlav];

  return (
    <section
      id="shop"
      ref={shopRef}
      className={shopRevealed ? 'revealed' : ''}
    >
      <div className="shop-top">
        <div>
          <p className="shop-kicker">تشكيلة الدار · تحميص أسبوعي طازج</p>
          <h2 className="shop-head disp">
            <span className="rev-line">
              <span>مختارات المحمصة</span>
            </span>
          </h2>
        </div>

        <div className="shop-aside">
          <div className="shop-filter" role="tablist" aria-label="تصفية القهوة">
            {(
              [
                ['all', 'جميع الخلطات'],
                ['arabic', 'عربية ومتبلة'],
                ['espresso', 'تركي وإسبريسو'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={shopFilter === key}
                className={`shop-tab ${shopFilter === key ? 'active' : ''}`}
                onClick={() => onFilterChange(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tier 1: Active Blend 3D Spotlight Pedestal */}
      <div
        className="shop-spotlight"
        onPointerMove={onSpotlightPointerMove}
        onPointerLeave={onSpotlightPointerLeave}
        onClick={onSpotlightClick}
      >
        <div
          className="spotlight-pedestal"
          style={{
            background: `radial-gradient(circle at 50% 48%, ${activeFlavour.color}40 0%, #ede4d6 74%)`,
          }}
        >
          <span className="spotlight-pedestal-label">
            عرض ثلاثي الأبعاد تفاعلي · حرّك المؤشر أو انقر للمعاينة
          </span>
          <div
            ref={spotlightPkRef}
            className="spotlight-pk spr"
            style={
              pouchUrls[activeFlav]
                ? { backgroundImage: `url(${pouchUrls[activeFlav]})` }
                : undefined
            }
          />
        </div>

        <div className="spotlight-dossier">
          <div className="spotlight-meta">
            <span>الخلطة النشطة</span>
            <span aria-hidden="true">·</span>
            <span>{activeFlavour.origin}</span>
            <span aria-hidden="true">·</span>
            <span>{activeFlavour.roastLevel}</span>
          </div>

          <h3 className="spotlight-title disp">{activeFlavour.name}</h3>
          <p className="spotlight-notes">{activeFlavour.tastingNotes}</p>
          <p className="spotlight-ing">{activeFlavour.ingredients}</p>

          <div className="spotlight-specs-row">
            <div className="spotlight-spec-cell">
              <span className="spotlight-spec-k">الطحن</span>
              <span className="spotlight-spec-v">{activeFlavour.grind}</span>
            </div>
            <div className="spotlight-spec-cell">
              <span className="spotlight-spec-k">الكافيين</span>
              <span className="spotlight-spec-v">{activeFlavour.caffeine}</span>
            </div>
            <div className="spotlight-spec-cell">
              <span className="spotlight-spec-k">درجة التحميص</span>
              <span
                className="spotlight-roast-dots"
                aria-label={`درجة التحميص ${toArabicDigits(activeFlavour.roastIntensity)} من ٥`}
              >
                {[0, 1, 2, 3, 4].map((d) => (
                  <span
                    key={d}
                    className={`spotlight-roast-dot ${d < activeFlavour.roastIntensity ? 'on' : ''}`}
                    style={
                      d < activeFlavour.roastIntensity
                        ? { background: activeFlavour.color }
                        : undefined
                    }
                  />
                ))}
              </span>
            </div>
          </div>

          <div className="spotlight-actions">
            <button
              type="button"
              className="spotlight-buy-btn"
              onClick={(e) => {
                e.stopPropagation();
                onAddBag(activeFlav, spotlightPkRef.current, e);
              }}
            >
              <span>أضف عبوة للسلة</span>
              <span aria-hidden="true">·</span>
              <span>{formatArabicPrice(activeFlavour.price)} د.أ</span>
            </button>

            <button
              type="button"
              className="spotlight-brew-btn"
              onClick={(e) => {
                e.stopPropagation();
                onInspectFlavour(activeFlav);
              }}
            >
              دليل التحضير الكامل
            </button>
          </div>
        </div>
      </div>

      {/* Tier 2: Minimalist Parchment Catalog Grid */}
      <div className={`catalog-grid ${shopReady ? 'ready' : ''}`}>
        {FLAVOURS.map((flav, idx) => {
          const url = pouchUrls[idx];
          const isDimmed = shopFilter !== 'all' && flav.category !== shopFilter;
          const isLive = activeFlav === idx;
          return (
            <article
              key={flav.id}
              className={`cat-card ${isLive ? 'live' : ''} ${isDimmed ? 'dimmed' : ''}`}
              style={{ transitionDelay: shopReady ? '0ms' : `${idx * 60}ms` }}
              onClick={() => onSelectActive(idx)}
            >
              <div
                className="cat-accent-bar"
                style={{ background: flav.color }}
                aria-hidden="true"
              />

              <div className="cat-media">
                <div
                  ref={(el) => {
                    catalogPkRefs.current[idx] = el;
                  }}
                  className="cat-pk spr"
                  style={url ? { backgroundImage: `url(${url})` } : undefined}
                />
              </div>

              <div className="cat-body">
                <div className="cat-meta">
                  <span>{flav.origin}</span>
                  <span aria-hidden="true">·</span>
                  <span>{flav.roastLevel}</span>
                </div>

                <div className="cat-title-row">
                  <h4 className="cat-title disp">{flav.name}</h4>
                  <span className="cat-price">{formatArabicPrice(flav.price)} د.أ</span>
                </div>

                <p className="cat-notes">{flav.tastingNotes}</p>

                <div className="cat-foot">
                  <button
                    type="button"
                    className={`cat-preview-btn ${isLive ? 'active' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectActive(idx);
                    }}
                  >
                    {isLive ? 'معروضة الآن' : 'معاينة 3D'}
                  </button>

                  <button
                    type="button"
                    className="cat-brew-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onInspectFlavour(idx);
                    }}
                  >
                    التحضير
                  </button>

                  <button
                    type="button"
                    className="cat-add-btn"
                    aria-label={`أضف عبوة ${flav.name} إلى السلة`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddBag(idx, catalogPkRefs.current[idx], e);
                    }}
                  >
                    أضف +
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
