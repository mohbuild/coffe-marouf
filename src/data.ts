export const BH = 2.085;

export interface BrewGuide {
  method: string;
  dose: string;
  temp: string;
  time: string;
}

export interface Flavour {
  id: number;
  name: string;
  cardLines: [string, string];
  color: string;
  imageUrl: string;
  /** Normalized crop [sx, sy, sw, sh] inside generated studio photo */
  imageCrop: readonly [number, number, number, number];
  bit: number;
  origin: string;
  category: 'arabic' | 'espresso';
  roastLevel: string;
  roastIntensity: number; // 1..5
  grind: string;
  caffeine: string;
  tastingNotes: string;
  badgeText: string;
  ingredients: string;
  barcode: string;
  price: number;
  brew: BrewGuide;
}

export const FLAVOURS: readonly Flavour[] = [
  {
    id: 0,
    name: 'قهوة تركية كلاسيك',
    cardLines: ['قهوة تركية', 'كلاسيك'],
    color: '#a97c56',
    imageUrl: '/src/assets/images/marouf_turkish_coffee_1795220749489.jpg',
    imageCrop: [0.06, 0.16, 0.88, 0.80],
    bit: 1,
    origin: 'البرازيل وإثيوبيا',
    category: 'espresso',
    roastLevel: 'تحميص وسط',
    roastIntensity: 4,
    grind: 'طحن ناعم',
    caffeine: '٧٠ ملغ',
    tastingNotes: 'شوكولاتة داكنة · قوام مخملي · رغوة كثيفة',
    badgeText: '٢٥٠ غ · تحميص وسط',
    ingredients: 'بن أرابيكا ١٠٠٪، تحميص وسط متوازن، طحن ناعم على الطريقة التركية الأصيلة.',
    barcode: '6 251042 880014',
    price: 4.0,
    brew: {
      method: 'ركوة نحاسية (الطريقة التركية)',
      dose: '٧ غ لكل ٧٠ مل ماء',
      temp: '٨٨° مئوية (قبل الغليان)',
      time: 'دقيقتان ونصف على نار هادئة',
    },
  },
  {
    id: 1,
    name: 'قهوة عربية بالهيل',
    cardLines: ['قهوة عربية', 'بالهيل'],
    color: '#6c937f',
    imageUrl: '/src/assets/images/marouf_cardamom_coffee_1795220750101.jpg',
    imageCrop: [0.16, 0.42, 0.72, 0.56],
    bit: 0,
    origin: 'كولومبيا وغواتيمالا',
    category: 'arabic',
    roastLevel: 'وسط عطري',
    roastIntensity: 3,
    grind: 'ناعم بالهيل',
    caffeine: '٦٥ ملغ',
    tastingNotes: 'هيل أخضر طازج · عسل بري · عبير شرقي',
    badgeText: '٢٥٠ غ · هيل أخضر',
    ingredients: 'بن أرابيكا فاخر، حبات هيل أخضر طبيعي ١٥٪، عبق شرقي أصيل.',
    barcode: '6 251042 880021',
    price: 4.0,
    brew: {
      method: 'الدلة العربية أو الركوة',
      dose: '١٥ غ لكل ٣٠٠ مل ماء',
      temp: '٩٢° مئوية',
      time: '٨ دقائق تصفية وتهدئة',
    },
  },
  {
    id: 2,
    name: 'قهوة الشيوخ بالزعفران',
    cardLines: ['قهوة الشيوخ', 'بالزعفران'],
    color: '#c89d54',
    imageUrl: '/src/assets/images/marouf_arabic_saffron_1795220749763.jpg',
    imageCrop: [0.12, 0.24, 0.76, 0.68],
    bit: 2,
    origin: 'جبال خولان واليمن',
    category: 'arabic',
    roastLevel: 'تحميص أشقر',
    roastIntensity: 2,
    grind: 'خشن للدلة',
    caffeine: '٥٥ ملغ',
    tastingNotes: 'زعفران ذهبي · قرنفل دافئ · نهاية صافية',
    badgeText: '٢٥٠ غ · زعفران أصلي',
    ingredients: 'بن خولاني أشقر، خيوط زعفران فاخر، قرنفل وهيل حبشي منتقى.',
    barcode: '6 251042 880038',
    price: 4.0,
    brew: {
      method: 'دلة خولانية تقليدية',
      dose: '٢٠ غ لكل ٥٠٠ مل ماء',
      temp: '٩٤° مئوية',
      time: '١٢ دقيقة على نار خفيفة',
    },
  },
  {
    id: 3,
    name: 'إسبريسو تحميص داكن',
    cardLines: ['إسبريسو', 'تحميص داكن'],
    color: '#6f6482',
    imageUrl: '/src/assets/images/marouf_dark_espresso_1795220749491.jpg',
    imageCrop: [0.04, 0.28, 0.58, 0.64],
    bit: 3,
    origin: 'سومطرة والبرازيل',
    category: 'espresso',
    roastLevel: 'تحميص داكن',
    roastIntensity: 5,
    grind: 'حبوب كاملة',
    caffeine: '٨٥ ملغ',
    tastingNotes: 'كاكاو محمص · كراميل مكرمل · كريمة غنية',
    badgeText: '٢٥٠ غ · إسبريسو',
    ingredients: 'حبوب أرابيكا محمصة ببطء، إيحاءات الكاكاو الداكن والكراميل، قوام غني.',
    barcode: '6 251042 880045',
    price: 4.0,
    brew: {
      method: 'آلة إسبريسو أو موكا بوت',
      dose: '١٨ غ استخلاص مزدوج (٣٦ مل)',
      temp: '٩٣° مئوية بضغط ٩ بار',
      time: '٢٧ - ٣٠ ثانية',
    },
  },
  {
    id: 4,
    name: 'خلطة البندق والقرفة',
    cardLines: ['خلطة البندق', 'والقرفة'],
    color: '#b56b6e',
    imageUrl: '/src/assets/images/marouf_hazelnut_coffee_1795220749616.jpg',
    imageCrop: [0.06, 0.44, 0.60, 0.52],
    bit: 4,
    origin: 'كوستاريكا',
    category: 'arabic',
    roastLevel: 'تحميص وسط',
    roastIntensity: 3,
    grind: 'مطحون طازج',
    caffeine: '٦٠ ملغ',
    tastingNotes: 'بندق محمص · قرفة سيلانية · حلاوة طبيعية',
    badgeText: '٢٥٠ غ · بندق وقرفة',
    ingredients: 'بن أرابيكا وسط، بندق محمص، أعواد قرفة سيلانية طبيعية، بدون نكهات صناعية.',
    barcode: '6 251042 880052',
    price: 4.0,
    brew: {
      method: 'فرنش برس أو تقطير V60',
      dose: '١٥ غ لكل ٢٥٠ مل ماء',
      temp: '٩١° مئوية',
      time: '٣ دقائق ونصف',
    },
  },
];

export const PACK_PRESETS = [
  { label: 'تشكيلة الضيافة', slots: [1, 2, 0] as [number, number, number] },
  { label: 'عشّاق التحميص القوي', slots: [0, 3, 3] as [number, number, number] },
  { label: 'دفء البهارات', slots: [1, 4, 2] as [number, number, number] },
] as const;

export interface HeroBitSpec {
  x: number;
  y: number;
  size: number;
  rot: number;
  bit: number;
  hideOnPhone: boolean;
}

export const HERO_BITS: readonly HeroBitSpec[] = [
  { x: 0.11, y: 0.22, size: 102, rot: -18, bit: 0, hideOnPhone: false },
  { x: 0.43, y: 0.19, size: 86, rot: 22, bit: 2, hideOnPhone: false },
  { x: 0.09, y: 0.76, size: 78, rot: 12, bit: 3, hideOnPhone: true },
  { x: 0.44, y: 0.78, size: 72, rot: -14, bit: 4, hideOnPhone: true },
  { x: 0.28, y: 0.15, size: 64, rot: 26, bit: 1, hideOnPhone: true },
];

export const ARC_SLOTS = [
  { dx: 0, dy: 0, h: 492, rz: 0, ry: 6 },
  { dx: 162, dy: 30, h: 366, rz: -6, ry: 22 },
  { dx: 282, dy: 68, h: 280, rz: -11, ry: 34 },
  { dx: 368, dy: 108, h: 220, rz: -15, ry: 44 },
  { dx: 432, dy: 144, h: 180, rz: -18, ry: 52 },
] as const;

export interface StepSpec {
  num: string;
  shortLabel: string;
  lines: readonly [string, string];
  caption: readonly [string, string];
  ry: number;
  specTitle: string;
  specs: readonly [string, string][];
}

export const STEPS: readonly StepSpec[] = [
  {
    num: '01',
    shortLabel: 'النقاء',
    lines: ['مكونات حقيقية،', 'أولاً'],
    caption: ['حبوب أرابيكا منتقاة وهيل وزعفران طبيعي.', 'بدون أي زيوت مضافة أو نكهات صناعية.'],
    ry: 0,
    specTitle: 'المصدر والنقاء',
    specs: [
      ['نوع المحصول', 'أرابيكا درجة أولى'],
      ['نسبة النقاء', '١٠٠٪ طبيعي'],
      ['التوابل المضافة', 'طحن طازج عند الطلب'],
    ],
  },
  {
    num: '02',
    shortLabel: 'التحميص',
    lines: ['تحميص بطيء،', 'نكهة أصيلة'],
    caption: ['نحمص كل دفعة على حدة في أسطوانات نحاسية.', 'لإبراز الزيوت العطرية دون مرارة زائدة.'],
    ry: 180,
    specTitle: 'هندسة التحميص',
    specs: [
      ['حرارة التحميص', '٢٠٤° مئوية'],
      ['مدة الدفعة', '١٤ دقيقة بطيئة'],
      ['تدرج اللون', 'متوازن ومتجانس'],
    ],
  },
  {
    num: '03',
    shortLabel: 'التغليف',
    lines: ['تُغلّف', 'بنفس اليوم'],
    caption: ['تُطحن وتُعبأ فور التبريد بصمام أحادي الاتجاه.', 'لحفظ الرائحة الطازجة حتى آخر فنجان.'],
    ry: 360,
    specTitle: 'التعبئة والحفظ',
    specs: [
      ['نافذة التغليف', 'خلال ساعتين من التحميص'],
      ['صمام الأكسدة', 'حفظ النكهة حتى ١٢ شهراً'],
      ['الوزن الصافي', '٢٥٠ غرام لكل عبوة'],
    ],
  },
  {
    num: '04',
    shortLabel: 'التذوّق',
    lines: ['قهوة عربية', 'بالهيل'],
    caption: ['مذاق دافئ يجمع عراقة المجالس العربية.', 'مع كل رشفة، عبق يدوم في الذاكرة.'],
    ry: 720,
    specTitle: 'خلاصة الخلطة',
    specs: [
      ['القوام', 'غني ومتوازن'],
      ['التحضير المثالي', 'دلة، ركوة، أو إسبريسو'],
      ['الجودة', 'فحص تذوّق يومي'],
    ],
  },
];

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function hexToRgba(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}

export function mixHex(hexA: string, hexB: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);
  return `rgb(${r},${g},${b})`;
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
