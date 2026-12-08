import { BH, Flavour, mixHex } from './data';

function seededRand(seed: number) {
  let s = (seed + 1) * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawPouchSilhouette(ctx: CanvasRenderingContext2D, W: number, H: number) {
  const padX = W * 0.04;
  const x0 = padX;
  const x1 = W - padX;
  const sealH = H * 0.065;
  const r = W * 0.035;

  ctx.beginPath();
  ctx.moveTo(x0 + r, 2);
  ctx.lineTo(x1 - r, 2);
  ctx.quadraticCurveTo(x1, 2, x1, r);
  ctx.lineTo(x1, sealH);
  ctx.quadraticCurveTo(x1 - W * 0.024, H * 0.5, x1, H - sealH);
  ctx.lineTo(x1, H - r);
  ctx.quadraticCurveTo(x1, H - 2, x1 - r, H - 2);
  ctx.lineTo(x0 + r, H - 2);
  ctx.quadraticCurveTo(x0, H - 2, x0, H - r);
  ctx.lineTo(x0, H - sealH);
  ctx.quadraticCurveTo(x0 + W * 0.024, H * 0.5, x0, sealH);
  ctx.lineTo(x0, r);
  ctx.quadraticCurveTo(x0, 2, x0 + r, 2);
  ctx.closePath();
}

function drawCrimpTexture(ctx: CanvasRenderingContext2D, W: number, H: number) {
  const sealH = H * 0.065;
  const teeth = 34;
  const step = W / teeth;

  const paintBand = (yStart: number) => {
    for (let i = 0; i < teeth; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.14)';
      ctx.fillRect(i * step, yStart, step * 0.6, sealH);
    }
    const bandShade = ctx.createLinearGradient(0, yStart, 0, yStart + sealH);
    bandShade.addColorStop(0, 'rgba(0,0,0,0.18)');
    bandShade.addColorStop(0.5, 'rgba(255,255,255,0.08)');
    bandShade.addColorStop(1, 'rgba(0,0,0,0.2)');
    ctx.fillStyle = bandShade;
    ctx.fillRect(0, yStart, W, sealH);
  };

  paintBand(0);
  paintBand(H - sealH);
}

function drawHorizontalFoilSheen(ctx: CanvasRenderingContext2D, W: number, H: number) {
  const sheen = ctx.createLinearGradient(0, 0, W, 0);
  sheen.addColorStop(0, 'rgba(0,0,0,0.15)');
  sheen.addColorStop(0.24, 'rgba(255,255,255,0.16)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0.02)');
  sheen.addColorStop(0.78, 'rgba(0,0,0,0.06)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.17)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, W, H);
}

export function createPouchFrontCanvas(
  flav: Flavour,
  photo: HTMLImageElement | null,
): HTMLCanvasElement {
  const W = 462;
  const H = Math.round(W * BH);
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  ctx.save();
  drawPouchSilhouette(ctx, W, H);
  ctx.clip();

  // Deep tactile matte-foil base
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, mixHex(flav.color, '#ffffff', 0.08));
  bg.addColorStop(0.5, flav.color);
  bg.addColorStop(1, mixHex(flav.color, '#1c1a1f', 0.18));
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  drawHorizontalFoilSheen(ctx, W, H);
  drawCrimpTexture(ctx, W, H);

  const ink = mixHex(flav.color, '#1c1a1f', 0.88);
  const cream = '#fbf7f2';
  const cx = W / 2;

  // Double hairline arch frame inspired by Levantine roastery tins
  ctx.save();
  ctx.strokeStyle = 'rgba(251, 247, 242, 0.48)';
  ctx.lineWidth = 2.2;
  roundRectPath(ctx, W * 0.092, H * 0.088, W * 0.816, H * 0.824, W * 0.07);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(251, 247, 242, 0.22)';
  ctx.lineWidth = 1.2;
  roundRectPath(ctx, W * 0.112, H * 0.098, W * 0.776, H * 0.804, W * 0.058);
  ctx.stroke();
  ctx.restore();

  // Top roastery seal disc with subtle geometric star/crescent bean motif
  ctx.save();
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.arc(cx, H * 0.145, W * 0.056, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(251, 247, 242, 0.5)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = cream;
  ctx.beginPath();
  ctx.moveTo(cx - W * 0.028, H * 0.156);
  ctx.lineTo(cx - W * 0.008, H * 0.13);
  ctx.lineTo(cx + W * 0.004, H * 0.146);
  ctx.lineTo(cx + W * 0.016, H * 0.135);
  ctx.lineTo(cx + W * 0.029, H * 0.156);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Brand wordmark: بن معروف
  ctx.fillStyle = cream;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 ${W * 0.135}px "Cairo", sans-serif`;
  ctx.fillText('بن معروف', cx, H * 0.224);

  // Subtle decorative divider line under brand
  ctx.save();
  ctx.strokeStyle = 'rgba(251, 247, 242, 0.42)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - W * 0.18, H * 0.264);
  ctx.lineTo(cx + W * 0.18, H * 0.264);
  ctx.stroke();
  ctx.restore();

  // Flavour lines
  ctx.fillStyle = ink;
  ctx.font = `800 ${W * 0.086}px "Cairo", sans-serif`;
  ctx.fillText(flav.cardLines[0], cx, H * 0.305);
  ctx.fillText(flav.cardLines[1], cx, H * 0.356);

  // Central circular studio coffee window with brass-cream rim
  const medR = W * 0.305;
  const medY = H * 0.556;

  ctx.save();
  ctx.shadowColor = 'rgba(28, 26, 31, 0.3)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = cream;
  ctx.beginPath();
  ctx.arc(cx, medY, medR + 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, medY, medR, 0, Math.PI * 2);
  ctx.clip();
  if (photo && photo.naturalWidth > 0) {
    const [sx, sy, sw, sh] = flav.imageCrop;
    const iw = photo.naturalWidth;
    const ih = photo.naturalHeight;
    ctx.drawImage(
      photo,
      sx * iw,
      sy * ih,
      sw * iw,
      sh * ih,
      cx - medR,
      medY - medR,
      medR * 2,
      medR * 2,
    );
  } else {
    ctx.fillStyle = mixHex(flav.color, '#1c1a1f', 0.35);
    ctx.fillRect(cx - medR, medY - medR, medR * 2, medR * 2);
  }
  const vig = ctx.createRadialGradient(cx, medY, medR * 0.55, cx, medY, medR);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(28,26,31,0.22)');
  ctx.fillStyle = vig;
  ctx.fillRect(cx - medR, medY - medR, medR * 2, medR * 2);
  ctx.restore();

  // Roast intensity 5-dot scale right under photo
  const dotY = H * 0.742;
  const dotSpacing = W * 0.044;
  const startDotX = cx - dotSpacing * 2;
  for (let d = 0; d < 5; d++) {
    ctx.beginPath();
    ctx.arc(startDotX + d * dotSpacing, dotY, W * 0.011, 0, Math.PI * 2);
    ctx.fillStyle = d < flav.roastIntensity ? cream : 'rgba(251, 247, 242, 0.28)';
    ctx.fill();
  }

  // Bottom specialty line & dark seal band
  ctx.fillStyle = cream;
  ctx.font = `700 ${W * 0.045}px "IBM Plex Sans Arabic", sans-serif`;
  ctx.fillText(flav.origin, cx, H * 0.784);

  const ribbonW = W * 0.66;
  const ribbonH = H * 0.047;
  ctx.save();
  ctx.fillStyle = ink;
  roundRectPath(ctx, cx - ribbonW / 2, H * 0.822, ribbonW, ribbonH, ribbonH * 0.24);
  ctx.fill();
  ctx.fillStyle = cream;
  ctx.font = `700 ${W * 0.043}px "IBM Plex Sans Arabic", sans-serif`;
  ctx.fillText(flav.badgeText, cx, H * 0.822 + ribbonH / 2 + 1);
  ctx.restore();

  // Final pouch edge highlight
  ctx.strokeStyle = 'rgba(255,255,255,0.24)';
  ctx.lineWidth = 2;
  drawPouchSilhouette(ctx, W, H);
  ctx.stroke();

  ctx.restore();
  return canvas;
}

export function createPouchBackCanvas(flav: Flavour): HTMLCanvasElement {
  const W = 462;
  const H = Math.round(W * BH);
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  ctx.save();
  drawPouchSilhouette(ctx, W, H);
  ctx.clip();

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, mixHex(flav.color, '#ffffff', 0.06));
  bg.addColorStop(1, mixHex(flav.color, '#1c1a1f', 0.14));
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  drawHorizontalFoilSheen(ctx, W, H);
  drawCrimpTexture(ctx, W, H);

  const ink = mixHex(flav.color, '#1c1a1f', 0.84);
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Header
  ctx.font = `900 ${0.1 * W}px "Cairo", sans-serif`;
  ctx.fillText('بن معروف', W / 2, 0.135 * H);

  ctx.font = `700 ${0.044 * W}px "IBM Plex Sans Arabic", sans-serif`;
  ctx.fillText(`${flav.name} · ٢٥٠ غ`, W / 2, 0.18 * H);

  // Roast & Origin Panel
  const px = 0.13 * W;
  const py = 0.215 * H;
  const pw = 0.74 * W;
  const ph = 0.365 * H;
  ctx.save();
  ctx.fillStyle = 'rgba(251, 247, 242, 0.94)';
  roundRectPath(ctx, px, py, pw, ph, 0.028 * W);
  ctx.fill();
  ctx.restore();

  const padX = 0.045 * W;
  const innerRight = px + pw - padX;
  const innerLeft = px + padX;
  let curY = py + 0.032 * H;

  ctx.fillStyle = ink;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  ctx.font = `800 ${0.056 * W}px "Cairo", sans-serif`;
  ctx.fillText('بطاقة التحميص', innerRight, curY);

  curY += 0.036 * H;
  ctx.save();
  ctx.globalAlpha = 0.75;
  ctx.font = `500 ${0.032 * W}px "IBM Plex Sans Arabic", sans-serif`;
  ctx.fillText('الحصة: فنجان واحد (١٠ غ قهوة)', innerRight, curY);
  ctx.restore();

  curY += 0.028 * H;
  ctx.fillStyle = ink;
  ctx.fillRect(innerLeft, curY, innerRight - innerLeft, Math.max(1.5, 0.004 * W));

  const rows: [string, string, boolean][] = [
    ['المنشأ', flav.origin, true],
    ['التحميص', flav.roastLevel, true],
    ['الطحن', flav.grind, false],
    ['السعرات', '٢ سعرة', false],
    ['الكافيين', flav.caffeine, false],
    ['الإضافات', 'طبيعية ١٠٠٪', false],
    ['الوزن الصافي', '٢٥٠ غرام', false],
  ];

  curY += 0.013 * H;
  const rowStep = 0.0345 * H;
  rows.forEach(([label, val, bold], idx) => {
    const ry = curY + idx * rowStep;
    ctx.font = `${bold ? 700 : 500} ${0.033 * W}px "IBM Plex Sans Arabic", sans-serif`;
    ctx.fillStyle = ink;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, innerRight, ry + rowStep * 0.42);
    ctx.textAlign = 'left';
    ctx.fillText(val, innerLeft, ry + rowStep * 0.42);

    ctx.save();
    ctx.fillStyle = ink;
    ctx.globalAlpha = 0.14;
    ctx.fillRect(innerLeft, ry + rowStep * 0.92, innerRight - innerLeft, Math.max(1, 0.002 * W));
    ctx.restore();
  });

  // Ingredients
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${0.04 * W}px "IBM Plex Sans Arabic", sans-serif`;
  ctx.fillText('المكونات', W / 2, 0.618 * H);

  ctx.font = `500 ${0.035 * W}px "IBM Plex Sans Arabic", sans-serif`;
  const words = flav.ingredients.split(' ');
  const lines: string[] = [];
  let line = '';
  const maxW = 0.72 * W;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width <= maxW) {
      line = test;
    } else {
      if (line) lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);

  lines.forEach((ln, idx) => {
    ctx.fillText(ln, W / 2, 0.652 * H + idx * 0.025 * H);
  });

  // Barcode
  const bcW = 0.38 * W;
  const bcH = 0.1 * H;
  const bcX = (W - bcW) / 2;
  const bcY = 0.74 * H;
  ctx.save();
  ctx.fillStyle = 'rgba(251,247,242,0.95)';
  roundRectPath(ctx, bcX, bcY, bcW, bcH, 0.02 * W);
  ctx.fill();
  ctx.restore();

  const rand = seededRand(flav.id);
  const barsPadX = 0.035 * W;
  const barsStartX = bcX + barsPadX;
  const barsEndX = bcX + bcW - barsPadX;
  const barsTop = bcY + 0.012 * H;
  const barsHeight = bcH * 0.58;
  ctx.fillStyle = '#1c1a1f';
  let bxPos = barsStartX;
  while (bxPos < barsEndX - 2) {
    const barW = (0.004 + rand() * 0.011) * W;
    const gapW = (0.004 + rand() * 0.009) * W;
    if (bxPos + barW <= barsEndX) {
      ctx.fillRect(bxPos, barsTop, barW, barsHeight);
    }
    bxPos += barW + gapW;
  }

  ctx.fillStyle = '#1c1a1f';
  ctx.font = `400 ${0.025 * W}px "DM Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(flav.barcode, W / 2, bcY + bcH * 0.84);

  // Footer slogan
  ctx.fillStyle = ink;
  ctx.font = `700 ${0.036 * W}px "IBM Plex Sans Arabic", sans-serif`;
  ctx.fillText('محمصة بن معروف · تحميص يومي طازج', W / 2, 0.885 * H);

  ctx.restore();
  return canvas;
}

function drawCoffeeBean(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  rot: number,
  dark: boolean,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  const g = ctx.createRadialGradient(-rx * 0.25, -ry * 0.25, rx * 0.1, 0, 0, ry);
  if (dark) {
    g.addColorStop(0, '#6a442d');
    g.addColorStop(0.65, '#3b2214');
    g.addColorStop(1, '#22120a');
  } else {
    g.addColorStop(0, '#c89b62');
    g.addColorStop(0.7, '#996c38');
    g.addColorStop(1, '#6f4b23');
  }
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = dark ? '#1a0c06' : '#573716';
  ctx.lineWidth = rx * 0.22;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -ry * 0.72);
  ctx.bezierCurveTo(rx * 0.25, -ry * 0.25, -rx * 0.25, ry * 0.25, 0, ry * 0.72);
  ctx.stroke();
  ctx.restore();
}

function drawCardamomPod(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rot: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  const g = ctx.createLinearGradient(-r, -r * 0.5, r, r * 0.5);
  g.addColorStop(0, '#a6bd84');
  g.addColorStop(0.5, '#7e9b5c');
  g.addColorStop(1, '#58713c');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-r, 0);
  ctx.quadraticCurveTo(0, -r * 0.65, r, 0);
  ctx.quadraticCurveTo(0, r * 0.65, -r, 0);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(240, 245, 220, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-r * 0.75, 0);
  ctx.lineTo(r * 0.75, 0);
  ctx.stroke();
  ctx.restore();
}

export function createIngredientBitUrls(): string[] {
  const urls: string[] = [];
  for (let bit = 0; bit < 5; bit++) {
    const c = document.createElement('canvas');
    c.width = 160;
    c.height = 160;
    const ctx = c.getContext('2d')!;
    ctx.shadowColor = 'rgba(20, 12, 10, 0.24)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 6;

    if (bit === 0) {
      drawCardamomPod(ctx, 64, 64, 34, -0.5);
      drawCardamomPod(ctx, 104, 96, 30, 0.65);
      drawCoffeeBean(ctx, 68, 106, 18, 25, 0.4, true);
    } else if (bit === 1) {
      drawCoffeeBean(ctx, 62, 66, 24, 34, -0.4, true);
      drawCoffeeBean(ctx, 104, 94, 22, 31, 0.55, true);
    } else if (bit === 2) {
      drawCoffeeBean(ctx, 66, 84, 24, 34, -0.35, false);
      drawCoffeeBean(ctx, 106, 66, 19, 27, 0.6, false);
      ctx.save();
      ctx.strokeStyle = '#b91c1c';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      for (let s = 0; s < 5; s++) {
        ctx.beginPath();
        ctx.moveTo(46 + s * 12, 118);
        ctx.quadraticCurveTo(60 + s * 10, 96 - s * 4, 88 + s * 8, 126 - s * 6);
        ctx.stroke();
      }
      ctx.restore();
    } else if (bit === 3) {
      drawCoffeeBean(ctx, 64, 72, 24, 35, 0.3, true);
      ctx.fillStyle = '#2d1a14';
      [
        [106, 56, 12],
        [114, 96, 14],
        [82, 114, 11],
      ].forEach(([nx, ny, nr]) => {
        ctx.beginPath();
        ctx.moveTo(nx - nr, ny);
        ctx.lineTo(nx, ny - nr * 0.9);
        ctx.lineTo(nx + nr, ny + nr * 0.2);
        ctx.lineTo(nx - nr * 0.2, ny + nr);
        ctx.closePath();
        ctx.fill();
      });
    } else {
      ctx.save();
      ctx.translate(92, 92);
      ctx.rotate(-0.55);
      ctx.fillStyle = '#8b4c28';
      roundRectPath(ctx, -34, -12, 68, 24, 8);
      ctx.fill();
      ctx.restore();

      const drawNut = (nx: number, ny: number, nr: number) => {
        const g = ctx.createRadialGradient(nx - nr * 0.3, ny - nr * 0.3, 2, nx, ny, nr);
        g.addColorStop(0, '#c68a56');
        g.addColorStop(0.6, '#875029');
        g.addColorStop(1, '#583015');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(nx, ny, nr, 0, Math.PI * 2);
        ctx.fill();
      };
      drawNut(58, 66, 22);
      drawNut(102, 60, 17);
    }

    urls.push(c.toDataURL('image/png'));
  }
  return urls;
}
