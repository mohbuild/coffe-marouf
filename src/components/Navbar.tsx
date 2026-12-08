import React from 'react';
import { toArabicDigits } from '../lib/motion';

export type NavSectionId = 'flavors' | 'inside' | 'shop' | 'range';

interface NavbarProps {
  entered: boolean;
  navSection: NavSectionId;
  totalItems: number;
  badgePopKey: number;
  cartOpen: boolean;
  navPillRef: React.RefObject<HTMLDivElement | null>;
  navHlRef: React.RefObject<HTMLDivElement | null>;
  navLinkRefs: React.MutableRefObject<Record<string, HTMLAnchorElement | null>>;
  bagBtnRef: React.RefObject<HTMLButtonElement | null>;
  onNavigate: (e: React.MouseEvent, id: NavSectionId) => void;
  onToggleCart: () => void;
}

const NAV_ITEMS: readonly [NavSectionId, string][] = [
  ['flavors', 'المحمصة'],
  ['inside', 'رحلة الحبة'],
  ['shop', 'المتجر'],
  ['range', 'صندوق الهدايا'],
];

export const Navbar: React.FC<NavbarProps> = ({
  entered,
  navSection,
  totalItems,
  badgePopKey,
  cartOpen,
  navPillRef,
  navHlRef,
  navLinkRefs,
  bagBtnRef,
  onNavigate,
  onToggleCart,
}) => {
  const isLightHeader = navSection === 'shop';
  const isDarkHeroOrAtelier = navSection === 'flavors' || navSection === 'inside' || navSection === 'range';

  return (
    <header
      id="nav"
      className={`${entered ? 'entered' : ''} ${isLightHeader ? 'light' : ''} ${isDarkHeroOrAtelier ? 'dark' : ''}`}
    >
      <a
        href="#flavors"
        className="brand"
        onClick={(e) => onNavigate(e, 'flavors')}
      >
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 36 36" width="100%" height="100%" fill="none">
            <path d="M7 24L14 12.5L18.6 19.5L22.2 14.5L29 24Z" fill="currentColor" />
          </svg>
        </span>
        <span className="brand-word">بن معروف</span>
      </a>

      <nav
        ref={navPillRef}
        className="nav-links"
        aria-label="التنقل الرئيسي"
      >
        <div ref={navHlRef} className="nav-hl" aria-hidden="true" />
        {NAV_ITEMS.map(([id, label]) => (
          <a
            key={id}
            ref={(el) => {
              navLinkRefs.current[id] = el;
            }}
            href={`#${id}`}
            className={`nav-link ${navSection === id ? 'active' : ''}`}
            aria-current={navSection === id ? 'location' : undefined}
            onClick={(e) => onNavigate(e, id)}
          >
            {label}
          </a>
        ))}
      </nav>

      <div className="nav-right">
        <button
          ref={bagBtnRef}
          type="button"
          className="chip-bag"
          aria-expanded={cartOpen}
          aria-label={`سلة التسوق، ${toArabicDigits(totalItems)} منتجات`}
          onClick={onToggleCart}
        >
          <svg
            viewBox="0 0 24 24"
            width="17"
            height="17"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M6 8h12l-1 12H7L6 8z" />
            <path d="M9 8V6a3 3 0 0 1 6 0v2" />
          </svg>
          <span
            key={badgePopKey}
            className={`bag-badge ${totalItems > 0 ? 'show pop' : ''}`}
          >
            {totalItems}
          </span>
        </button>

        <button
          type="button"
          className="chip-dibs"
          onClick={(e) => onNavigate(e, 'shop')}
        >
          تسوّق الخلطات
        </button>
      </div>
    </header>
  );
};
