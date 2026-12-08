import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BarEngine, BarState } from './bar3d';
import { BrewModal } from './components/BrewModal';
import { CartDrawer, CartEntry } from './components/CartDrawer';
import { GiftBuilderSection } from './components/GiftBuilderSection';
import { HeroSection } from './components/HeroSection';
import { InsideSection } from './components/InsideSection';
import { Navbar, NavSectionId } from './components/Navbar';
import { IntroOverlay } from './components/IntroOverlay';
import { ShopFilter, ShopSection } from './components/ShopSection';
import {
  FLAVOURS,
  STEPS,
  clamp,
  hexToRgba,
  lerp,
} from './data';
import {
  STORM_SEEDS,
  buildTitleWordNodes,
  computeTitleFontSize,
  easeSineInOut,
  evalArc,
  getHeroMetrics,
  lerpBarState,
  mod5,
  solveBezier,
} from './lib/motion';
import { createIngredientBitUrls } from './pouchArt';

const CART_STORAGE_KEY = 'marouf_coffee_cart_v1';

function loadSavedCart(): CartEntry[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is CartEntry =>
        x &&
        typeof x.key === 'string' &&
        (x.kind === 'bag' || x.kind === 'pack') &&
        Array.isArray(x.flavours) &&
        x.flavours.every((id: unknown) => typeof id === 'number' && id >= 0 && id < FLAVOURS.length) &&
        typeof x.qty === 'number' &&
        x.qty > 0,
    );
  } catch {
    return [];
  }
}

export default function App() {
  const reducedMotionRef = useRef(
    typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  const bitUrls = useMemo(() => createIngredientBitUrls(), []);
  const [pouchUrls, setPouchUrls] = useState<string[]>([]);
  const pouchUrlsRef = useRef<string[]>([]);

  const [entered, setEntered] = useState(false);
  const [introCream, setIntroCream] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [activeFlav, setActiveFlav] = useState(1);
  const [autoplay, setAutoplay] = useState(!reducedMotionRef.current);
  const [navSection, setNavSection] = useState<NavSectionId>('flavors');
  const navSectionRef = useRef<NavSectionId>('flavors');
  const [stepIdx, setStepIdx] = useState(0);
  const [shopRevealed, setShopRevealed] = useState(false);
  const [shopReady, setShopReady] = useState(false);
  const [shopFilter, setShopFilter] = useState<ShopFilter>('all');
  const [rangeRevealed, setRangeRevealed] = useState(false);
  const [brewModalFlav, setBrewModalFlav] = useState<number | null>(null);

  // Builder state
  const [packSlots, setPackSlots] = useState<(number | null)[]>([null, null, null]);
  const [glowColor, setGlowColor] = useState(hexToRgba(FLAVOURS[3].color, 0.72));
  const [buyAdded, setBuyAdded] = useState(false);

  // Cart & order state
  const [cart, setCart] = useState<CartEntry[]>(() => loadSavedCart());
  const [cartOpen, setCartOpen] = useState(false);
  const [orderConfirmedId, setOrderConfirmedId] = useState<string | null>(null);
  const [badgePopKey, setBadgePopKey] = useState(0);

  const overlayOpenRef = useRef(false);
  useEffect(() => {
    overlayOpenRef.current = cartOpen || brewModalFlav !== null;
  }, [cartOpen, brewModalFlav]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  // DOM refs
  const engineRef = useRef<BarEngine | null>(null);
  const navPillRef = useRef<HTMLDivElement | null>(null);
  const navHlRef = useRef<HTMLDivElement | null>(null);
  const navLinkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const bagBtnRef = useRef<HTMLButtonElement | null>(null);

  const heroRef = useRef<HTMLElement | null>(null);
  const revealRef = useRef<HTMLDivElement | null>(null);
  const arcRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const countRef = useRef<HTMLDivElement | null>(null);

  const insideRef = useRef<HTMLElement | null>(null);
  const inFrontRef = useRef<HTMLDivElement | null>(null);
  const inFrameBackRef = useRef<HTMLDivElement | null>(null);
  const inFrameFrontRef = useRef<HTMLDivElement | null>(null);
  const inDarkRef = useRef<HTMLDivElement | null>(null);
  const inDialRef = useRef<HTMLDivElement | null>(null);
  const inProgressFillRef = useRef<HTMLDivElement | null>(null);
  const inNumBadgeRef = useRef<HTMLDivElement | null>(null);
  const inNumSwapRef = useRef<HTMLSpanElement | null>(null);
  const inBarRef = useRef<HTMLDivElement | null>(null);
  const inHeadRef = useRef<HTMLHeadingElement | null>(null);
  const inHeadSwapRef = useRef<HTMLSpanElement | null>(null);
  const inCapRef = useRef<HTMLParagraphElement | null>(null);
  const inCapSwapRef = useRef<HTMLSpanElement | null>(null);
  const stormRefs = useRef<(HTMLDivElement | null)[]>([]);

  const shopRef = useRef<HTMLElement | null>(null);
  const spotlightPkRef = useRef<HTMLDivElement | null>(null);
  const catalogPkRefs = useRef<(HTMLDivElement | null)[]>([]);

  const rangeRef = useRef<HTMLElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const slotBarRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Mutable animation state
  const animRef = useRef({
    pos: -2.6,
    target: 1,
    activeFlav: 1,
    entered: false,
    autoplay: !reducedMotionRef.current,
    lastInteract: performance.now(),
    dragging: false,
    slideActive: false,
    slideStart: 0,
    slideDur: 650,
    slideFrom: 1,
    slideTo: 1,
    slideDir: 1,
    slideSwapped: false,
    slideCurve: 'glide' as 'glide' | 'entrance',
    revActive: false,
    revStart: 0,
    revDur: 420,
    revColor: FLAVOURS[1].color,
    heroMouseX: 0,
    heroMouseY: 0,
    heroTiltX: 0,
    heroTiltY: 0,
    stepIdx: 0,
    flipRy: 0,
    flipActive: false,
    flipStart: 0,
    flipDur: 700,
    flipFrom: 0,
    flipTo: 0,
    flipTextSwapped: false,
    liveTiltX: 0,
    liveTiltY: 0,
    pokeActive: false,
    pokeStart: 0,
    wheelActive: false,
    wheelCurrent: 0,
    wheelTarget: 0,
    builderTouched: false,
    builderAutoFilled: false,
  });

  useEffect(() => {
    animRef.current.autoplay = autoplay;
  }, [autoplay]);

  useEffect(() => {
    animRef.current.activeFlav = activeFlav;
  }, [activeFlav]);

  const updateTitleSize = (flavName?: string) => {
    const el = titleRef.current;
    if (!el) return;
    const name = flavName ?? FLAVOURS[animRef.current.activeFlav].name;
    el.style.fontSize = `${computeTitleFontSize(name, window.innerWidth, window.innerHeight)}px`;
  };

  const updateNavHighlight = (sectionId: string) => {
    const pill = navPillRef.current;
    const hl = navHlRef.current;
    const link = navLinkRefs.current[sectionId];
    if (!pill || !hl || !link) return;
    const pRect = pill.getBoundingClientRect();
    const lRect = link.getBoundingClientRect();
    hl.style.left = `${lRect.left - pRect.left}px`;
    hl.style.width = `${lRect.width}px`;
  };

  const syncSection2Scale = () => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let k: number;
    if (vw < 768) {
      k = Math.min(vw / 390, vh / 780);
    } else if (vw < 1024) {
      k = Math.min(vw / 768, vh / 860);
    } else {
      k = Math.min(vw / 1440, vh / 900);
    }
    document.documentElement.style.setProperty('--in-k', String(k));
  };

  useEffect(() => {
    navSectionRef.current = navSection;
    updateNavHighlight(navSection);
  }, [navSection, entered]);

  const cleanSwapInner = (el: HTMLElement | null, swapFn: () => void) => {
    if (!el) {
      swapFn();
      return;
    }
    el.getAnimations().forEach((a) => a.cancel());

    if (reducedMotionRef.current) {
      swapFn();
      return;
    }

    const outAnim = el.animate(
      [
        { transform: 'translateY(0px)', opacity: 1 },
        { transform: 'translateY(-10px)', opacity: 0 },
      ],
      { duration: 150, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' },
    );

    outAnim.onfinish = () => {
      outAnim.cancel();
      swapFn();
      el.animate(
        [
          { transform: 'translateY(14px)', opacity: 0 },
          { transform: 'translateY(0px)', opacity: 1 },
        ],
        { duration: 360, easing: 'cubic-bezier(.22,1,.36,1)' },
      );
    };
  };

  const softSwapCounter = (swapFn: () => void) => {
    const el = countRef.current;
    if (!el || reducedMotionRef.current) {
      swapFn();
      return;
    }
    el.getAnimations().forEach((a) => a.cancel());
    const outAnim = el.animate(
      [
        { transform: 'translateY(0px)', opacity: 1 },
        { transform: 'translateY(-8px)', opacity: 0 },
      ],
      { duration: 150, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' },
    );
    outAnim.onfinish = () => {
      outAnim.cancel();
      swapFn();
      el.animate(
        [
          { transform: 'translateY(10px)', opacity: 0 },
          { transform: 'translateY(0px)', opacity: 1 },
        ],
        { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)' },
      );
    };
  };

  const pulseGlow = () => {
    if (reducedMotionRef.current || !glowRef.current) return;
    glowRef.current.animate([{ opacity: 0.6 }, { opacity: 1 }], {
      duration: 560,
      easing: 'cubic-bezier(.22,.8,.24,1)',
    });
  };

  const renderSection2Head = (step: number, flavIdx: number) => {
    const el = inHeadSwapRef.current;
    if (!el) return;
    const lines = step === 3 ? FLAVOURS[flavIdx].cardLines : STEPS[step].lines;
    el.replaceChildren(
      ...lines.map((ln) => {
        const s = document.createElement('span');
        s.style.display = 'block';
        s.textContent = ln;
        return s;
      }),
    );
  };

  const renderSection2Num = (step: number) => {
    if (inNumSwapRef.current) inNumSwapRef.current.textContent = STEPS[step].num;
  };

  const renderSection2Cap = (step: number) => {
    const el = inCapSwapRef.current;
    if (!el) return;
    const s = STEPS[step];
    const line1 = document.createTextNode(s.caption[0]);
    const br = document.createElement('br');
    const line2 = document.createTextNode(s.caption[1]);
    el.replaceChildren(line1, br, line2);
  };

  const renderSection2Text = (step: number, flavIdx: number) => {
    renderSection2Head(step, flavIdx);
    renderSection2Num(step);
    renderSection2Cap(step);
  };

  const swapHeroTitle = (newName: string, dir: number, instant = false) => {
    const el = titleRef.current;
    if (!el) return;
    updateTitleSize(newName);

    if (instant || reducedMotionRef.current) {
      el.replaceChildren(buildTitleWordNodes(newName, dir, true));
      return;
    }

    const oldWords = Array.from(el.querySelectorAll('.word'));
    if (oldWords.length > 0) {
      const oldWrapper = document.createElement('div');
      oldWrapper.style.position = 'absolute';
      oldWrapper.style.left = '50%';
      oldWrapper.style.top = '0';
      oldWrapper.style.transform = 'translateX(-50%)';
      oldWrapper.style.width = 'max-content';
      oldWrapper.style.maxWidth = 'calc(100vw - 36px)';
      oldWrapper.style.pointerEvents = 'none';
      oldWords.forEach((w) => oldWrapper.appendChild(w));
      el.replaceChildren(oldWrapper);

      const oldInners = Array.from(oldWrapper.querySelectorAll('.word-in')) as HTMLElement[];
      oldInners.forEach((w, idx) => {
        w.getAnimations().forEach((a) => a.cancel());
        w.animate(
          [
            { transform: 'translateY(0%)', opacity: 1 },
            { transform: `translateY(${dir >= 0 ? -110 : 110}%)`, opacity: 0 },
          ],
          {
            duration: 260,
            delay: idx * 30,
            easing: 'cubic-bezier(.45,0,.75,.3)',
            fill: 'forwards',
          },
        );
      });
      window.setTimeout(() => {
        oldWrapper.remove();
      }, 300 + oldInners.length * 30);
    } else {
      el.replaceChildren();
    }

    el.appendChild(buildTitleWordNodes(newName, dir, false));
  };

  const finishRevealImmediate = () => {
    const st = animRef.current;
    if (!st.revActive) return;
    st.revActive = false;
    document.documentElement.style.setProperty('--flav', st.revColor);
    if (revealRef.current) {
      revealRef.current.style.setProperty('--rv', 'transparent');
      revealRef.current.style.maskImage = '';
      revealRef.current.style.webkitMaskImage = '';
    }
  };

  const triggerFlavourVisuals = (newFlavIdx: number, dir: number, instant: boolean) => {
    const st = animRef.current;
    const flav = FLAVOURS[newFlavIdx];
    st.activeFlav = newFlavIdx;
    setActiveFlav(newFlavIdx);

    swapHeroTitle(flav.name, dir, instant);

    const numStr = String(newFlavIdx + 1).padStart(2, '0');
    softSwapCounter(() => {
      if (countRef.current) countRef.current.textContent = numStr;
    });

    if (st.stepIdx === 3) {
      cleanSwapInner(inHeadSwapRef.current, () => renderSection2Head(3, newFlavIdx));
    }

    finishRevealImmediate();
    if (instant || reducedMotionRef.current) {
      document.documentElement.style.setProperty('--flav', flav.color);
    } else {
      st.revActive = true;
      st.revStart = performance.now();
      st.revDur = 420;
      st.revColor = flav.color;
      if (revealRef.current) {
        revealRef.current.style.setProperty('--rv', flav.color);
      }
    }
  };

  const goTo = (newTarget: number, customDur?: number) => {
    const st = animRef.current;
    st.lastInteract = performance.now();
    const prevTarget = st.target;
    const dir = newTarget >= prevTarget ? 1 : -1;
    st.target = newTarget;
    const newFlavIdx = mod5(newTarget);

    if (reducedMotionRef.current) {
      st.pos = newTarget;
      st.slideActive = false;
      if (newFlavIdx !== st.activeFlav) {
        triggerFlavourVisuals(newFlavIdx, dir, true);
      }
      return;
    }

    const dist = Math.abs(newTarget - st.pos);
    const dur =
      customDur ?? 640 + Math.max(0, Math.round(dist) - 1) * 150;

    st.slideActive = true;
    st.slideStart = performance.now();
    st.slideDur = dur;
    st.slideFrom = st.pos;
    st.slideTo = newTarget;
    st.slideDir = dir;
    st.slideCurve = 'glide';
    st.slideSwapped = newFlavIdx === st.activeFlav;
  };

  const jumpToFlavour = (flavIdx: number) => {
    const st = animRef.current;
    const cur = mod5(Math.round(st.target));
    let delta = flavIdx - cur;
    if (delta > 2) delta -= 5;
    if (delta < -2) delta += 5;
    if (delta !== 0) {
      goTo(Math.round(st.target) + delta);
    }
  };

  const flyToCart = (
    items: { rect: DOMRect; flavIdx: number }[],
    onEachLand?: () => void,
    onAllDone?: () => void,
  ) => {
    const bagEl = bagBtnRef.current;
    if (!bagEl || reducedMotionRef.current) {
      items.forEach(() => onEachLand?.());
      onAllDone?.();
      return;
    }
    const bagRect = bagEl.getBoundingClientRect();
    const bagCx = bagRect.left + bagRect.width / 2;
    const bagCy = bagRect.top + bagRect.height / 2;

    let remaining = items.length;
    if (remaining === 0) {
      onAllDone?.();
      return;
    }

    items.forEach((item, i) => {
      const { rect, flavIdx } = item;
      const clone = document.createElement('div');
      clone.className = 'spr';
      const url = pouchUrlsRef.current[flavIdx];
      clone.style.position = 'fixed';
      clone.style.left = `${rect.left}px`;
      clone.style.top = `${rect.top}px`;
      clone.style.width = `${rect.width}px`;
      clone.style.height = `${rect.height}px`;
      if (url) {
        clone.style.backgroundImage = `url(${url})`;
      } else {
        clone.style.background = FLAVOURS[flavIdx].color;
        clone.style.borderRadius = '12px';
      }
      clone.style.zIndex = '70';
      clone.style.pointerEvents = 'none';
      clone.style.filter = 'drop-shadow(0 10px 14px rgba(0,0,0,0.25))';
      clone.style.transformOrigin = 'center center';
      document.body.appendChild(clone);

      const srcCx = rect.left + rect.width / 2;
      const srcCy = rect.top + rect.height / 2;
      const dx = bagCx - srcCx;
      const dy = bagCy - srcCy;
      const lift = Math.min(160, 0.35 * Math.abs(dy) + 60);
      const k = Math.min(0.2, 30 / Math.max(1, rect.height));

      const anim = clone.animate(
        [
          {
            transform: 'translate(0px, 0px) scale(1) rotate(0deg)',
            opacity: 1,
          },
          {
            offset: 0.45,
            transform: `translate(${0.4 * dx}px, ${0.4 * dy - lift}px) scale(${0.45 + k}) rotate(-10deg)`,
            opacity: 1,
          },
          {
            transform: `translate(${dx}px, ${dy}px) scale(${k}) rotate(-18deg)`,
            opacity: 0.15,
          },
        ],
        {
          duration: 880,
          delay: i * 110,
          easing: 'cubic-bezier(.5,0,.2,1)',
          fill: 'forwards',
        },
      );

      anim.onfinish = () => {
        clone.remove();
        if (bagBtnRef.current) {
          bagBtnRef.current.classList.remove('bump');
          void bagBtnRef.current.offsetWidth;
          bagBtnRef.current.classList.add('bump');
        }
        onEachLand?.();
        remaining--;
        if (remaining === 0) {
          onAllDone?.();
        }
      };
    });
  };

  const addCartItem = (kind: 'bag' | 'pack', flavours: number[]) => {
    setOrderConfirmedId(null);
    const key =
      kind === 'bag'
        ? `bag:${flavours[0]}`
        : `pack:${[...flavours].sort((a, b) => a - b).join('-')}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, qty: item.qty + 1 } : item,
        );
      }
      return [...prev, { key, kind, flavours, qty: 1 }];
    });
    setBadgePopKey((k) => k + 1);
  };

  const updateCartQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, qty: item.qty + delta } : item,
        )
        .filter((item) => item.qty > 0),
    );
  };

  const removeCartItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const enterHero = () => {
    const st = animRef.current;
    if (st.entered) return;
    st.entered = true;
    setEntered(true);
    setIntroDone(true);
    document.body.classList.remove('locked');
    st.lastInteract = performance.now();

    swapHeroTitle(FLAVOURS[1].name, 1, true);
    renderSection2Text(0, 1);

    if (reducedMotionRef.current) {
      st.pos = 1;
      st.target = 1;
      return;
    }

    st.pos = -2.6;
    st.target = 1;
    st.slideActive = true;
    st.slideStart = performance.now();
    st.slideDur = 1550;
    st.slideFrom = -2.6;
    st.slideTo = 1;
    st.slideCurve = 'entrance';
    st.slideSwapped = true;
  };

  useEffect(() => {
    const reduced = reducedMotionRef.current;
    document.documentElement.style.setProperty('--flav', FLAVOURS[1].color);
    syncSection2Scale();

    swapHeroTitle(FLAVOURS[1].name, 1, true);
    renderSection2Text(0, 1);

    document.fonts.ready.then(() => {
      updateTitleSize();
      updateNavHighlight(navSectionRef.current);
    });

    const canvas = document.getElementById('gl') as HTMLCanvasElement | null;
    const engine = new BarEngine();
    engineRef.current = engine;

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    const handleContextRestored = () => {
      engine.resize(window.innerWidth, window.innerHeight);
    };
    canvas?.addEventListener('webglcontextlost', handleContextLost);
    canvas?.addEventListener('webglcontextrestored', handleContextRestored);

    if (canvas) {
      engine.init(canvas, (frontUrls) => {
        pouchUrlsRef.current = frontUrls;
        setPouchUrls(frontUrls);
        updateTitleSize();
      });
    }

    const introTimers: number[] = [];
    if (reduced) {
      enterHero();
    } else {
      introTimers.push(
        window.setTimeout(() => {
          if (animRef.current.entered) return;
          setIntroCream(true);
          introTimers.push(
            window.setTimeout(() => {
              enterHero();
            }, 850),
          );
        }, 1050),
      );
    }

    const onResize = () => {
      syncSection2Scale();
      engine.resize(window.innerWidth, window.innerHeight);
      updateTitleSize();
      updateNavHighlight(navSectionRef.current);
    };
    window.addEventListener('resize', onResize);

    const ioShop = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.14) {
            setShopRevealed(true);
            window.setTimeout(() => setShopReady(true), 1000);
            ioShop.disconnect();
          }
        }
      },
      { threshold: 0.14 },
    );
    if (shopRef.current) ioShop.observe(shopRef.current);

    const ioRange = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.22) {
            setRangeRevealed(true);
            const st = animRef.current;
            if (!st.builderTouched && !st.builderAutoFilled) {
              st.builderAutoFilled = true;
              const baseFlav = st.activeFlav;
              const f0 = baseFlav;
              const f1 = (baseFlav + 1) % 5;
              const f2 = (baseFlav + 2) % 5;
              [
                [0, f0, 220],
                [1, f1, 380],
                [2, f2, 540],
              ].forEach(([slot, flav, delay]) => {
                window.setTimeout(() => {
                  if (animRef.current.builderTouched) return;
                  setPackSlots((prev) => {
                    const next = [...prev];
                    next[slot] = flav;
                    return next;
                  });
                  setGlowColor(hexToRgba(FLAVOURS[flav].color, 0.72));
                  pulseGlow();
                }, delay);
              });
            }
            ioRange.disconnect();
          }
        }
      },
      { threshold: 0.22 },
    );
    if (rangeRef.current) ioRange.observe(rangeRef.current);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !animRef.current.entered) {
        enterHero();
        return;
      }
      animRef.current.wheelActive = false;
      if (document.body.classList.contains('locked') || overlayOpenRef.current) return;
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const hero = heroRef.current;
      if (!hero) return;
      const r = hero.getBoundingClientRect();
      const vis = Math.max(0, Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0));
      if (vis / Math.max(1, r.height) < 0.5) return;
      goTo(animRef.current.target + (e.key === 'ArrowLeft' ? 1 : -1));
    };
    window.addEventListener('keydown', onKeyDown);

    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const onWheel = (e: WheelEvent) => {
      if (reduced || isTouch) return;
      if (document.body.classList.contains('locked') || overlayOpenRef.current) return;
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();

      const st = animRef.current;
      if (!st.wheelActive) {
        st.wheelCurrent = window.scrollY;
        st.wheelTarget = window.scrollY;
        st.wheelActive = true;
      }
      let dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 32;
      else if (e.deltaMode === 2) dy *= window.innerHeight;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      st.wheelTarget = clamp(st.wheelTarget + dy, 0, maxScroll);
    };
    window.addEventListener('wheel', onWheel, { passive: false });

    const cancelWheel = () => {
      animRef.current.wheelActive = false;
    };
    window.addEventListener('pointerdown', cancelWheel, { passive: true });

    let rafId = 0;
    let disposed = false;
    let lastNow = performance.now();
    let lastNav: NavSectionId = 'flavors';

    const frame = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(100, Math.max(1, now - lastNow));
      lastNow = now;

      const st = animRef.current;
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      if (st.wheelActive) {
        const diff = st.wheelTarget - st.wheelCurrent;
        if (Math.abs(diff) < 0.5) {
          st.wheelCurrent = st.wheelTarget;
          window.scrollTo(0, st.wheelTarget);
          st.wheelActive = false;
        } else {
          st.wheelCurrent += diff * (1 - Math.exp(-dt / 120));
          window.scrollTo(0, st.wheelCurrent);
        }
      }

      const tiltDecay = 1 - Math.exp(-dt / 180);
      st.heroTiltX += (st.heroMouseX - st.heroTiltX) * tiltDecay;
      st.heroTiltY += (st.heroMouseY - st.heroTiltY) * tiltDecay;

      if (
        st.entered &&
        st.autoplay &&
        !st.dragging &&
        !st.slideActive &&
        !reduced &&
        document.visibilityState === 'visible' &&
        heroRef.current
      ) {
        const hr = heroRef.current.getBoundingClientRect();
        const vis = Math.max(0, Math.min(hr.bottom, vh) - Math.max(hr.top, 0));
        if (vis / Math.max(1, hr.height) >= 0.6 && now - st.lastInteract >= 3400) {
          goTo(st.target + 1);
        }
      }

      if (st.slideActive) {
        const t = clamp((now - st.slideStart) / st.slideDur, 0, 1);
        const eased =
          st.slideCurve === 'entrance'
            ? solveBezier(0.16, 1, 0.3, 1, t)
            : solveBezier(0.25, 0.75, 0.2, 1, t);
        st.pos = lerp(st.slideFrom, st.slideTo, eased);

        if (!st.slideSwapped && t >= 0.12) {
          st.slideSwapped = true;
          const flavIdx = mod5(st.slideTo);
          if (flavIdx !== st.activeFlav) {
            triggerFlavourVisuals(flavIdx, st.slideDir, false);
          }
        }

        if (t >= 1) {
          st.pos = st.slideTo;
          st.slideActive = false;
        }
      }

      if (st.revActive && revealRef.current && heroRef.current) {
        const t = clamp((now - st.revStart) / st.revDur, 0, 1);
        const eased = solveBezier(0.25, 0.75, 0.2, 1, t);
        const heroH = heroRef.current.clientHeight || vh;
        const { cx, cy } = getHeroMetrics(vw, vh, heroH);
        const R =
          1.45 *
          Math.max(
            Math.hypot(cx, cy),
            Math.hypot(vw - cx, cy),
            Math.hypot(cx, heroH - cy),
            Math.hypot(vw - cx, heroH - cy),
          );
        const r = R * eased;
        const f = Math.max(60, 0.35 * r);
        const mask = `radial-gradient(circle at ${cx}px ${cy}px, #000 ${Math.max(0, r - f)}px, transparent ${r}px)`;
        revealRef.current.style.maskImage = mask;
        revealRef.current.style.webkitMaskImage = mask;

        if (t >= 1) {
          finishRevealImmediate();
        }
      }

      const secIds: NavSectionId[] = ['flavors', 'inside', 'shop', 'range'];
      let curNav: NavSectionId = 'flavors';
      const thresholdY = vh * 0.35;
      for (const id of secIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= thresholdY) {
          curNav = id;
        }
      }
      if (curNav !== lastNav) {
        lastNav = curNav;
        setNavSection(curNav);
      }

      const insideEl = insideRef.current;
      const shopEl = shopRef.current;
      const inRect = insideEl?.getBoundingClientRect();
      const shopRect = shopEl?.getBoundingClientRect();
      const heroRect = heroRef.current?.getBoundingClientRect();
      const heroH = heroRect?.height || vh;

      let p1 = 0;
      let p3 = 0;
      let q = 0;

      if (inRect) {
        p1 = clamp(1 - inRect.top / Math.max(1, vh), 0, 1);
        const p = clamp(-inRect.top / Math.max(1, inRect.height - vh), 0, 1);
        const newStep = Math.floor(Math.min(p, 0.759) / 0.19);
        q = clamp((p - 0.76) / 0.24, 0, 1);

        if (inFrontRef.current) {
          const isVis = inRect.bottom > 0 && inRect.top < vh;
          inFrontRef.current.style.visibility = isVis ? 'visible' : 'hidden';
          const pinY =
            inRect.top > 0
              ? inRect.top
              : inRect.bottom < vh
                ? inRect.bottom - vh
                : 0;
          inFrontRef.current.style.transform = `translate3d(0, ${pinY}px, 0)`;
        }

        if (inProgressFillRef.current) {
          inProgressFillRef.current.style.transform = `scaleX(${clamp(p / 0.76, 0.08, 1)})`;
        }

        if (newStep !== st.stepIdx) {
          st.stepIdx = newStep;
          setStepIdx(newStep);

          const targetRy = STEPS[newStep].ry;
          if (reduced) {
            st.flipRy = targetRy;
            st.flipActive = false;
            renderSection2Text(newStep, st.activeFlav);
          } else {
            const halfTurns = clamp(Math.abs(targetRy - st.flipRy) / 180, 0.4, 2);
            const dur = halfTurns * 700;
            st.flipActive = true;
            st.flipStart = now;
            st.flipDur = dur;
            st.flipFrom = st.flipRy;
            st.flipTo = targetRy;
            st.flipTextSwapped = false;
          }
        }

        if (st.flipActive) {
          const ft = clamp((now - st.flipStart) / st.flipDur, 0, 1);
          st.flipRy = lerp(st.flipFrom, st.flipTo, easeSineInOut(ft));

          const textTrig = 0.34 * Math.min(st.flipDur, 700);
          if (!st.flipTextSwapped && now - st.flipStart >= textTrig) {
            st.flipTextSwapped = true;
            const stepSnap = st.stepIdx;
            const flavSnap = st.activeFlav;
            cleanSwapInner(inHeadSwapRef.current, () => renderSection2Head(stepSnap, flavSnap));
            cleanSwapInner(inNumSwapRef.current, () => renderSection2Num(stepSnap));
            cleanSwapInner(inCapSwapRef.current, () => renderSection2Cap(stepSnap));
          }

          if (ft >= 1) {
            st.flipRy = st.flipTo;
            st.flipActive = false;
          }
        }

        const frontFade = 1 - clamp(4 * q, 0, 1);
        if (inFrameFrontRef.current) inFrameFrontRef.current.style.opacity = String(frontFade);
        if (inNumBadgeRef.current) inNumBadgeRef.current.style.opacity = String(frontFade);
        if (inDialRef.current) {
          inDialRef.current.style.opacity = String(0.55 * frontFade);
          inDialRef.current.style.transform = `rotate(${(st.flipRy + 720 * q) * 0.35}deg)`;
        }
        if (inDarkRef.current) {
          inDarkRef.current.style.opacity = String(clamp(3.2 * q, 0, 1) * 0.36);
        }

        const activeBit = FLAVOURS[st.activeFlav].bit;
        const barCenterRect = inBarRef.current?.getBoundingClientRect();
        const orbCx = barCenterRect ? barCenterRect.left + barCenterRect.width / 2 : vw / 2;
        const orbCy = barCenterRect ? barCenterRect.top + barCenterRect.height / 2 : vh / 2;
        const R = 0.38 * Math.hypot(vw, vh);
        const baseSize = 0.072 * Math.min(vw, vh);
        const fadeEdge = clamp(5 * q, 0, 1) * clamp(6 * (1 - q), 0, 1);

        stormRefs.current.forEach((el, idx) => {
          if (!el) return;
          if (q <= 0 || q >= 1 || reduced) {
            el.style.opacity = '0';
            return;
          }
          const seed = STORM_SEEDS[idx];
          const s = clamp((q - 0.4 * seed.ph) / 0.6, 0, 1);
          if (s <= 0 || s >= 1) {
            el.style.opacity = '0';
            return;
          }

          const bitId = seed.useActive ? activeBit : seed.bitIdx;
          const sz = baseSize * (0.35 + 1.25 * s) * seed.sizeFactor;
          const spiralAngle = seed.angle + s * 2.2;
          const rad = (0.12 + Math.pow(s, 1.35) * 0.88) * R;
          const px = orbCx + Math.cos(spiralAngle) * rad;
          const py = orbCy + Math.sin(spiralAngle) * rad * 0.82;
          const op = Math.sin(Math.PI * s) * fadeEdge;

          el.style.width = `${sz}px`;
          el.style.height = `${sz}px`;
          if (el.dataset.bit !== String(bitId)) {
            el.dataset.bit = String(bitId);
            el.style.backgroundImage = `url(${bitUrls[bitId]})`;
          }
          el.style.transform = `translate3d(${px - sz / 2}px, ${py - sz / 2}px, 0) rotate(${seed.spin * s}deg)`;
          el.style.opacity = String(op);
        });
      }

      if (shopRect) {
        p3 = clamp((vh - shopRect.top) / (0.72 * vh), 0, 1);
      }

      const jT = Math.round(st.target);
      const centerFloor = Math.floor(st.pos);
      const heroFadeOut = 1 - clamp(1.6 * p1, 0, 1);
      const heroScrollY = heroRect ? heroRect.top : 0;

      let poolIdx = 0;
      for (let j = centerFloor - 5; j <= centerFloor + 5; j++) {
        if (j === jT) continue;
        const slot = engine.getPoolSlot(poolIdx++);
        if (!slot) break;
        const k = j - st.pos;
        const barState = evalArc(j, k, now, vw, vh, heroH, reduced);
        barState.y += heroScrollY;
        barState.op *= heroFadeOut;
        engine.placeBar(slot, mod5(j), barState, k);
      }
      engine.hidePoolFrom(poolIdx);

      const kT = jT - st.pos;
      const stateA = evalArc(jT, kT, now, vw, vh, heroH, reduced);
      stateA.y += heroScrollY;
      if (!reduced) {
        stateA.ry += st.heroTiltX * 9;
        stateA.rx -= st.heroTiltY * 7;
      }

      let stateB: BarState = { ...stateA };
      if (inBarRef.current) {
        const br = inBarRef.current.getBoundingClientRect();
        const bob = reduced ? 0 : Math.sin((now / 2600) * Math.PI * 2) * 6;
        const stormSpin = reduced ? 0 : 720 * q;
        stateB = {
          x: br.left + br.width / 2,
          y: br.top + br.height / 2 + bob,
          h: br.height,
          rz: -6,
          ry: st.flipRy + stormSpin,
          rx: 0,
          z: 0,
          op: 1,
          sx: 1,
          sy: 1,
          shadow: 1,
        };
      }

      let stateC: BarState = { ...stateB };
      const livePk = spotlightPkRef.current;
      if (livePk) {
        const pr = livePk.getBoundingClientRect();
        let pokeSx = 1;
        let pokeSy = 1;
        if (st.pokeActive) {
          const pt = clamp((now - st.pokeStart) / 500, 0, 1);
          if (pt < 0.3) {
            const u = pt / 0.3;
            pokeSx = lerp(1, 1.06, u);
            pokeSy = lerp(1, 0.93, u);
          } else if (pt < 0.6) {
            const u = (pt - 0.3) / 0.3;
            pokeSx = lerp(1.06, 0.97, u);
            pokeSy = lerp(0.93, 1.04, u);
          } else {
            const u = (pt - 0.6) / 0.4;
            pokeSx = lerp(0.97, 1, u);
            pokeSy = lerp(1.04, 1, u);
          }
          if (pt >= 1) st.pokeActive = false;
        }

        const fixedFinalTurn = reduced ? 720 : 1440;
        stateC = {
          x: pr.left + pr.width / 2,
          y: pr.top + pr.height / 2,
          h: pr.height,
          rz: 0,
          ry: fixedFinalTurn + st.liveTiltX * 14,
          rx: -st.liveTiltY * 14,
          z: 30,
          op: 1,
          sx: pokeSx,
          sy: pokeSy,
          shadow: 0.72,
        };
      }

      let travellerState = stateA;
      if (p1 > 0) {
        travellerState = lerpBarState(travellerState, stateB, easeSineInOut(p1));
      }
      if (p3 > 0) {
        travellerState = lerpBarState(travellerState, stateC, easeSineInOut(p3));
      }

      engine.placeBar(engine.traveller, mod5(jT), travellerState, kT);
      engine.render();

      if (engine.isSoftwareGl) {
        rafId = engine.afterDraw(frame);
      } else {
        rafId = requestAnimationFrame(frame);
      }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(rafId);
      introTimers.forEach((t) => clearTimeout(t));
      canvas?.removeEventListener('webglcontextlost', handleContextLost);
      canvas?.removeEventListener('webglcontextrestored', handleContextRestored);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointerdown', cancelWheel);
      ioShop.disconnect();
      ioRange.disconnect();
      engine.dispose();
    };
  }, [bitUrls]);

  const dragRef = useRef({
    down: false,
    dragging: false,
    moved: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    pos0: 1,
    prevPos: 1,
    prevTime: 0,
    v: 0,
  });

  const onArcPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const st = animRef.current;
    st.lastInteract = performance.now();
    dragRef.current = {
      down: true,
      dragging: false,
      moved: false,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      pos0: st.pos,
      prevPos: st.pos,
      prevTime: performance.now(),
      v: 0,
    };
  };

  const onArcPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    const st = animRef.current;
    const arcEl = arcRef.current;

    if (e.pointerType === 'mouse') {
      st.heroMouseX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      st.heroMouseY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    }

    if (!d.down) {
      if (e.pointerType === 'mouse' && arcEl && engineRef.current) {
        const hit = engineRef.current.raycastHeroBars(e.clientX, e.clientY);
        arcEl.style.cursor = hit !== null ? 'pointer' : 'grab';
      }
      return;
    }

    st.lastInteract = performance.now();
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;

    if (!d.dragging) {
      if (Math.abs(dx) > 6 && Math.abs(dx) >= Math.abs(dy)) {
        d.dragging = true;
        d.moved = true;
        st.dragging = true;
        st.slideActive = false;
        d.pos0 = st.pos;
        d.prevPos = st.pos;
        d.prevTime = performance.now();
        document.body.classList.add('dragging');
        try {
          arcEl?.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      } else {
        return;
      }
    }

    const heroH = heroRef.current?.clientHeight || window.innerHeight;
    const { u, spread } = getHeroMetrics(window.innerWidth, window.innerHeight, heroH);
    const slotPx = 242 * u * spread;
    const newPos = d.pos0 - dx / Math.max(1, slotPx);
    const now = performance.now();
    const dt = Math.max(1, now - d.prevTime);
    const instV = (newPos - d.prevPos) / dt;
    d.v = d.v * 0.6 + instV * 0.4;
    d.prevPos = newPos;
    d.prevTime = now;
    st.pos = newPos;
  };

  const onArcPointerLeave = () => {
    animRef.current.heroMouseX = 0;
    animRef.current.heroMouseY = 0;
  };

  const finishArcDrag = (e: React.PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const d = dragRef.current;
    if (!d.down) return;
    d.down = false;

    const st = animRef.current;
    if (d.dragging) {
      d.dragging = false;
      st.dragging = false;
      document.body.classList.remove('dragging');
      try {
        arcRef.current?.releasePointerCapture(d.pointerId);
      } catch {
        // ignore
      }

      if (cancelled && Math.abs(st.pos - Math.round(st.pos)) <= 0.02) {
        st.pos = Math.round(st.pos);
        return;
      }

      const snapTarget = Math.round(st.pos + clamp(d.v * 220, -2, 2));
      const dur = Math.max(380, 650 * Math.min(1, Math.abs(snapTarget - st.pos) + 0.35));
      goTo(snapTarget, dur);
      return;
    }

    if (!cancelled && !d.moved && engineRef.current) {
      const hitK = engineRef.current.raycastHeroBars(e.clientX, e.clientY);
      if (hitK !== null && Math.round(hitK) !== 0) {
        goTo(st.target + Math.round(hitK));
      }
    }
  };

  const smoothScrollToY = (targetY: number) => {
    const clamped = clamp(
      targetY,
      0,
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
    );
    if (reducedMotionRef.current) {
      window.scrollTo(0, clamped);
      return;
    }
    animRef.current.wheelActive = false;
    window.scrollTo({ top: clamped, behavior: 'smooth' });
  };

  const scrollToSection = (e: React.MouseEvent, id: NavSectionId) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    smoothScrollToY(el.getBoundingClientRect().top + window.scrollY);
  };

  const scrollToStep = (idx: number) => {
    const insideEl = insideRef.current;
    if (!insideEl) return;
    const topDoc = insideEl.getBoundingClientRect().top + window.scrollY;
    const travel = Math.max(0, insideEl.offsetHeight - window.innerHeight);
    const pMid = idx * 0.19 + 0.095;
    smoothScrollToY(topDoc + pMid * travel);
  };

  const handleSpotlightPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    animRef.current.liveTiltX = (e.clientX - r.left) / r.width - 0.5;
    animRef.current.liveTiltY = (e.clientY - r.top) / r.height - 0.5;
  };

  const handleSpotlightPointerLeave = () => {
    animRef.current.liveTiltX = 0;
    animRef.current.liveTiltY = 0;
  };

  const handleSpotlightClick = () => {
    animRef.current.pokeActive = true;
    animRef.current.pokeStart = performance.now();
  };

  const handleAddHeroActive = () => {
    const heroH = heroRef.current?.clientHeight || window.innerHeight;
    const { u, cx, cy } = getHeroMetrics(window.innerWidth, window.innerHeight, heroH);
    const barH = 380 * u;
    const barW = barH / 2.085;
    const rect = new DOMRect(cx - barW / 2, cy - barH / 2, barW, barH);
    const flavIdx = animRef.current.activeFlav;
    flyToCart([{ rect, flavIdx }], undefined, () => {
      addCartItem('bag', [flavIdx]);
    });
  };

  const handleAddBag = (flavIdx: number, sourceEl: HTMLElement | null, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const target = sourceEl ?? catalogPkRefs.current[flavIdx] ?? spotlightPkRef.current;
    if (!target) {
      addCartItem('bag', [flavIdx]);
      return;
    }
    const rect = target.getBoundingClientRect();
    flyToCart([{ rect, flavIdx }], undefined, () => {
      addCartItem('bag', [flavIdx]);
    });
  };

  const handleRemoveSlot = (slotIdx: number) => {
    animRef.current.builderTouched = true;
    setPackSlots((prev) => {
      const next = [...prev];
      next[slotIdx] = null;
      return next;
    });
  };

  const handleAddThumb = (flavIdx: number) => {
    animRef.current.builderTouched = true;
    setPackSlots((prev) => {
      const emptyIdx = prev.findIndex((x) => x === null);
      if (emptyIdx === -1) return prev;
      const next = [...prev];
      next[emptyIdx] = flavIdx;
      return next;
    });
    setGlowColor(hexToRgba(FLAVOURS[flavIdx].color, 0.72));
    pulseGlow();
  };

  const applyPackPreset = (slots: readonly [number, number, number]) => {
    animRef.current.builderTouched = true;
    setPackSlots([...slots]);
    setGlowColor(hexToRgba(FLAVOURS[slots[0]].color, 0.72));
    pulseGlow();
  };

  const filledCount = packSlots.filter((x) => x !== null).length;
  const remainingNeeded = 3 - filledCount;

  const handleBuyPack = () => {
    if (remainingNeeded > 0 || buyAdded) return;
    animRef.current.builderTouched = true;
    const chosen = packSlots.filter((x): x is number => x !== null);
    const items = packSlots
      .map((flavIdx, slotIdx) => {
        const el = slotBarRefs.current[slotIdx];
        if (flavIdx === null || !el) return null;
        return { rect: el.getBoundingClientRect(), flavIdx };
      })
      .filter((x): x is { rect: DOMRect; flavIdx: number } => x !== null);

    flyToCart(items, undefined, () => {
      addCartItem('pack', chosen);
    });

    window.setTimeout(() => {
      setPackSlots([null, null, null]);
      setBuyAdded(true);
      window.setTimeout(() => {
        setBuyAdded(false);
      }, 1600);
    }, 60);
  };

  const totalItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart],
  );

  const cartTotal = useMemo(
    () =>
      cart.reduce(
        (sum, item) =>
          sum + (item.kind === 'pack' ? 10.5 : FLAVOURS[item.flavours[0]].price) * item.qty,
        0,
      ),
    [cart],
  );

  const inspectedFlavour = brewModalFlav !== null ? FLAVOURS[brewModalFlav] : null;

  return (
    <>
      <IntroOverlay
        introCream={introCream}
        introDone={introDone}
        onSkip={enterHero}
      />

      <Navbar
        entered={entered}
        navSection={navSection}
        totalItems={totalItems}
        badgePopKey={badgePopKey}
        cartOpen={cartOpen}
        navPillRef={navPillRef}
        navHlRef={navHlRef}
        navLinkRefs={navLinkRefs}
        bagBtnRef={bagBtnRef}
        onNavigate={scrollToSection}
        onToggleCart={() => setCartOpen((v) => !v)}
      />

      <CartDrawer
        open={cartOpen}
        cart={cart}
        totalItems={totalItems}
        cartTotal={cartTotal}
        pouchUrls={pouchUrls}
        orderConfirmedId={orderConfirmedId}
        onClose={() => setCartOpen(false)}
        onUpdateQty={updateCartQty}
        onRemoveItem={removeCartItem}
        onCheckout={() => {
          const id = `#MR-${Math.floor(1000 + Math.random() * 8999)}`;
          setOrderConfirmedId(id);
          setCart([]);
        }}
      />

      <BrewModal
        flavour={inspectedFlavour}
        pouchUrl={brewModalFlav !== null ? pouchUrls[brewModalFlav] : undefined}
        isLive={brewModalFlav === activeFlav}
        onClose={() => setBrewModalFlav(null)}
        onSelectActive={jumpToFlavour}
        onAddToCart={(id) => addCartItem('bag', [id])}
      />

      <HeroSection
        entered={entered}
        activeFlav={activeFlav}
        autoplay={autoplay}
        heroRef={heroRef}
        revealRef={revealRef}
        arcRef={arcRef}
        titleRef={titleRef}
        countRef={countRef}
        onArcPointerDown={onArcPointerDown}
        onArcPointerMove={onArcPointerMove}
        onArcPointerLeave={onArcPointerLeave}
        onArcPointerUp={(e) => finishArcDrag(e, false)}
        onArcPointerCancel={(e) => finishArcDrag(e, true)}
        onSelectFlavour={jumpToFlavour}
        onPrev={() => goTo(animRef.current.target - 1)}
        onNext={() => goTo(animRef.current.target + 1)}
        onToggleAutoplay={() => {
          animRef.current.lastInteract = performance.now();
          setAutoplay((a) => !a);
        }}
        onInspectActive={() => setBrewModalFlav(activeFlav)}
        onAddActiveToCart={handleAddHeroActive}
      />

      <InsideSection
        stepIdx={stepIdx}
        insideRef={insideRef}
        inFrontRef={inFrontRef}
        inFrameBackRef={inFrameBackRef}
        inFrameFrontRef={inFrameFrontRef}
        inDarkRef={inDarkRef}
        inDialRef={inDialRef}
        inProgressFillRef={inProgressFillRef}
        inNumBadgeRef={inNumBadgeRef}
        inNumSwapRef={inNumSwapRef}
        inBarRef={inBarRef}
        inHeadRef={inHeadRef}
        inHeadSwapRef={inHeadSwapRef}
        inCapRef={inCapRef}
        inCapSwapRef={inCapSwapRef}
        stormRefs={stormRefs}
        onSelectStep={scrollToStep}
      />

      <ShopSection
        shopRevealed={shopRevealed}
        shopReady={shopReady}
        shopFilter={shopFilter}
        activeFlav={activeFlav}
        pouchUrls={pouchUrls}
        shopRef={shopRef}
        spotlightPkRef={spotlightPkRef}
        catalogPkRefs={catalogPkRefs}
        onFilterChange={setShopFilter}
        onSpotlightPointerMove={handleSpotlightPointerMove}
        onSpotlightPointerLeave={handleSpotlightPointerLeave}
        onSpotlightClick={handleSpotlightClick}
        onSelectActive={jumpToFlavour}
        onInspectFlavour={(id) => setBrewModalFlav(id)}
        onAddBag={handleAddBag}
      />

      <GiftBuilderSection
        rangeRevealed={rangeRevealed}
        packSlots={packSlots}
        glowColor={glowColor}
        buyAdded={buyAdded}
        activeFlavName={FLAVOURS[activeFlav].name}
        pouchUrls={pouchUrls}
        rangeRef={rangeRef}
        glowRef={glowRef}
        slotBarRefs={slotBarRefs}
        onApplyPreset={applyPackPreset}
        onAddThumb={handleAddThumb}
        onRemoveSlot={handleRemoveSlot}
        onFillEmptySlot={() => handleAddThumb(activeFlav)}
        onBuyPack={handleBuyPack}
      />

      <footer className="site-footer">
        <span>محمصة بن معروف · قهوة عربية ومختصة محمصة يومياً</span>
        <button
          type="button"
          className="footer-top-btn"
          onClick={() => smoothScrollToY(0)}
        >
          العودة للأعلى ↑
        </button>
      </footer>
    </>
  );
}
