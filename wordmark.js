/* Eva's name as a drawn wordmark: Inter Bold, letters 10% closer, and a háček set into the C (variant 5A·3). */
window.WM = (() => {
  const FONT = 'Inter, "Helvetica Neue", Arial, sans-serif', TXT = 'EVA ANA KAZIC', LS = .18, CAP = .727;
  const ctx = document.createElement('canvas').getContext('2d');
  function layout(fs) {
    ctx.font = `700 ${fs}px ${FONT}`;
    const xs = []; let x = 0;
    for (const ch of TXT) { xs.push(x); x += ctx.measureText(ch).width + LS*fs; }
    const gw = ctx.measureText('C').width, xc = xs[xs.length - 1], w = xc + gw, s = fs/100;
    const base = fs*CAP, top = 0, cx = xc + gw*.53, sw = 9*s, gap = 22*s, dip = 26*s;
    const slope = (26*s)/(gw*.29), y = top + dip, yTop = top - sw, half = (y - yTop)/slope;
    return { xs, w, base, top, cx, sw, gap, y, yTop, half };
  }
  function svg(fs = 100) {
    const L = layout(fs), id = 'wm' + Math.random().toString(36).slice(2, 8), pts = `${L.cx - L.half},${L.yTop} ${L.cx},${L.y} ${L.cx + L.half},${L.yTop}`;
    return `<svg viewBox="0 ${-0.5} ${L.w} ${L.base + 1}" role="img" aria-label="Eva Ana Kazic" style="overflow:visible">
      <defs><mask id="m${id}" maskUnits="userSpaceOnUse"><rect x="-10" y="-50" width="${L.w + 20}" height="${L.base + 100}" fill="#fff"/>
      <polyline points="${pts}" fill="none" stroke="#000" stroke-width="${L.gap}" stroke-linejoin="miter"/></mask>
      <clipPath id="c${id}"><rect x="-10" y="${L.top}" width="${L.w + 20}" height="${L.base + 10}"/></clipPath></defs>
      <text y="${L.base}" x="${L.xs.join(' ')}" font-family='${FONT}' font-weight="700" font-size="${fs}" fill="currentColor" mask="url(#m${id})">${TXT}</text>
      <polyline clip-path="url(#c${id})" points="${pts}" fill="none" stroke="currentColor" stroke-width="${L.sw}" stroke-linejoin="miter"/></svg>`;
  }
  // draw onto a canvas: x0 = left edge, baseline in px, capH = cap height in px
  function draw(c, x0, baseline, capH, color = '#fff') {
    const fs = capH/CAP, L = layout(fs), t = baseline - L.base;
    c.save(); c.font = `700 ${fs}px ${FONT}`; c.fillStyle = color; c.textBaseline = 'alphabetic';
    [...TXT].forEach((ch, i) => c.fillText(ch, x0 + L.xs[i], baseline));
    const P = [[x0 + L.cx - L.half, t + L.yTop], [x0 + L.cx, t + L.y], [x0 + L.cx + L.half, t + L.yTop]];
    const line = () => { c.beginPath(); c.moveTo(...P[0]); c.lineTo(...P[1]); c.lineTo(...P[2]); };
    c.globalCompositeOperation = 'destination-out'; c.lineWidth = L.gap; c.lineJoin = 'miter'; line(); c.stroke();
    c.globalCompositeOperation = 'source-over'; c.beginPath(); c.rect(x0 - 10, t + L.top, L.w + 20, L.base + 10); c.clip();
    c.strokeStyle = color; c.lineWidth = L.sw; line(); c.stroke(); c.restore();
  }
  // line the tagline's ink up with the name's ink: E of ENERGY under E of EVA, end of INFRASTRUCTURE under end of C
  function alignTag() {
    const nm = document.querySelector('.intro .nm svg'), tg = document.querySelector('.intro .tg');
    if (!nm || !tg) return;
    const fs = 100, L = layout(fs), k = nm.getBoundingClientRect().width / L.w;
    ctx.font = `700 ${fs}px ${FONT}`;
    const nL = ctx.measureText('E').actualBoundingBoxLeft * -k;            // ink starts this far right of svg left
    const mC = ctx.measureText('C'), nR = (mC.width - mC.actualBoundingBoxRight) * k; // ink ends this far left of svg right
    const cs = getComputedStyle(tg), sp = tg.querySelectorAll('span'), last = sp[sp.length - 1];
    ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const ls = parseFloat(cs.letterSpacing) || 0;
    const tL = -ctx.measureText(sp[0].textContent[0]).actualBoundingBoxLeft;
    const lc = last.textContent.slice(-1), mE = ctx.measureText(lc), tR = (mE.width - mE.actualBoundingBoxRight) + ls;
    tg.style.marginLeft = (nL - tL) + 'px'; tg.style.marginRight = (nR - tR) + 'px';
  }
  function mount() { document.querySelectorAll('.wm').forEach(el => { el.innerHTML = svg(100); }); requestAnimationFrame(alignTag); }
  addEventListener('resize', () => requestAnimationFrame(alignTag));
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(mount);
  if (document.readyState !== 'loading') mount(); else document.addEventListener('DOMContentLoaded', mount);
  return { svg, draw, mount, alignTag, CAP };
})();
