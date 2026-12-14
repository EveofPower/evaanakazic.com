{
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = x => x < .5 ? 4*x*x*x : 1 - (-2*x + 2)**3/2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const load = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = s; });
const $ = id => document.getElementById(id);
const dive = $('dive'), cv = $('scene'), cx = cv.getContext('2d'), vv = $('void'), vx = vv.getContext('2d'), world = $('world');
const fig = $('figure'), posesBox = $('poses'), say = $('say'), hint = $('hint'), boom = $('boom'), ring = $('ring'), finbg = $('finbg');

/* ---- six stations, then the finale ---- */
const ST = [
  ['cyber', 'IT/OT security', 'Every connected asset is an entry point.', 'Hardware was built to run, not to be online. Every new link is a door someone has to guard.', ['scit', 'streznik'], 'r', 'l2',
    [[-80, -170, 230, 0], [70, 150, 190, 0], [-250, 40, 140, 1], [190, -240, 120, 1]]],
  ['storage', 'Storage & backup power', 'Buying the battery is the easy part.', 'Distribution and implementation of commercial and industrial storage across Europe \u2014 suppliers, warranties, commissioning and everything in between.', ['bess', 'modul'], 'r', 'l',
    [[-90, -180, 260, 0], [50, 150, 220, 0], [-270, 40, 140, 1], [200, -230, 130, 1]]],
  ['ai', 'Energy & AI', 'Critical infrastructure can\u2019t send its data to someone else\u2019s cloud.', 'Sovereign, on-site AI for grid and infrastructure operators \u2014 models that run where the assets are, and the data stays in Europe.', ['cip', 'streznik'], 'r', 'lbm',
    [[-250, -170, 240, 0], [130, -170, 200, 0], [-330, 130, 140, 1], [210, 150, 130, 1]]],
  ['grid', 'Grid connection', 'Most projects don\u2019t end because of technology. They get stuck in the queue.', 'How connection rules, capacity and queues work \u2014 and what they mean for a timeline and a business case.', ['trafo', 'stevec'], 'c', 'rb',
    [[-430, -170, 250, 0], [-410, 170, 210, 0], [-640, -10, 140, 1], [-600, 280, 120, 1]]],
  ['integration', 'Integration', 'Every system has to talk to the next one.', 'Modbus isn\u2019t always Modbus. Two devices on the same standard can still refuse to talk \u2014 legacy protocols, vendor dialects, missing data maps.', ['panel', 'veter'], 'c', 'rb',
    [[-300, -200, 240, 0], [300, -200, 240, 0], [-330, 120, 150, 1], [330, 120, 150, 1]]],
  ['regulation', 'Regulation', 'The rules decide what gets implemented.', 'The fine print of NIS2, CER, the Cyber Resilience Act, the AI Act and the new Battery Regulation is rewriting the rules \u2014 what gets built, and who carries the risk.', ['panel', 'streznik'], 'l2', 'rl',
    [[190, -190, 330, 0, 'panel'], [60, 190, 230, 0, 'streznik'], [40, -280, 170, 0, 'scit'], [-600, -130, 190, 1, 'panel']]],
];
const BONLY = { scit: 1 }, NEWA = { bess: 1, stevec: 1, trafo: 1, panel: 1, streznik: 1, modul: 1 };
const srcA = n => `img/hw/${n}-A.webp`, srcB = n => `img/hw/${n}-B.webp`;
const PIMG = { grid: 'integration', integration: 'grid' };
const poses = ST.map(s => { const im = PIMG[s[0]] || s[0]; const d = document.createElement('div'); d.className = 'pose pos-' + s[5];
  d.innerHTML = `<div class="float" style="position:absolute;inset:0"><img class="gh" src="img/eva/${im}-g.webp" alt=""><img class="so" src="img/eva/${im}.webp" alt=""></div>`; posesBox.appendChild(d); return d; });
const els = [];
function addEl(n, cfg) { const d = document.createElement('div'); d.className = 'el'; d.style.setProperty('--w', cfg.w + 'px');
  d.innerHTML = `<img class="b" src="${srcB(n)}" alt="">` + (BONLY[n] ? '' : `<img class="a" src="${srcA(n)}" alt="">`);
  world.appendChild(d); Object.assign(cfg, { node: d, a: d.querySelector('.a'), b: d.querySelector('.b') }); els.push(cfg); }
// each station opens outward from the centre: two solid pieces, two wireframe echoes further out
ST.forEach((s, k) => s[7].forEach(([x, y, w, echo, nm], j) => addEl(nm || s[4][j % 2], { st: k, x, y, w, echo, i: k*4 + j })));
// the finale ring gathers one piece from every station
const RING = ['bess', 'trafo', 'cip', 'panel', 'potni', 'scit', 'modul', 'stevec', 'streznik', 'veter', 'polnilnica', 'bess'];
RING.forEach((n, j) => addEl(n, { fin: true, j, w: 150, i: 60 + j }));
// distant wireframes in the margins of the space
const AMB = ['bess', 'modul', 'panel', 'trafo', 'stevec', 'streznik', 'cip', 'polnilnica', 'potni', 'veter'];
for (let k = 0; k < 12; k++) { const a = k/12*Math.PI*2 + .3, r = 760 + (k % 3)*180;
  addEl(AMB[k % AMB.length], { amb: true, x: Math.cos(a)*r*1.25, y: Math.sin(a)*r*.62, z: -600 - k*520, w: 150, i: 90 + k }); }
els.filter(e => e.amb).forEach(e => { if (e.a) e.a.remove(); e.a = null; });

/* ---- the painting ---- */
const HUB = [.8406, .4555], MOON = [.164, .17, .069], PYLON = [.105, .276], MID = [.45, .655];
const NODES = [[.6513,.4601],[.6235,.572],[.8323,.319],[.9655,.2824],[.5927,.3916],[.9057,.1027],[.7021,.4728],[.7278,.2883],[.7593,.3414],[.7717,.4288],[.9395,.3994],[.6493,.557],[.8011,.3826],[.9557,.1843],[.832,.207],[.6583,.2176],[.899,.3279],[.863,.3906],[.9023,.5308],[.7241,.5313]];
const EDGES = []; NODES.forEach((n, i) => { if (i % 2 === 0) EDGES.push([HUB, n]); }); for (let i = 1; i < NODES.length; i += 3) EDGES.push([NODES[i], NODES[(i + 5) % NODES.length]]);
const HILL = Array.from({ length: 70 }, () => [.27 + Math.random()*.36, .56 + Math.random()*.22, Math.random()*6.28, .6 + Math.random()*1.4]);
const LOCAL = [[.33, .62], [.38, .72], [.52, .6], [.58, .7], [.47, .76], [.30, .69]];
let W, H, img, sm, S = {}, P = [], start = 0, Z = 1, zx = 0, zy = 0, prog = 0, cur = -9, boomed = false;
function fit() {
  const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
  W = r.width; H = r.height; for (const c of [cv, vv]) { c.width = W*dpr; c.height = H*dpr; c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0); }
  const s = Math.max(W/img.width, H/img.height)*1.04, w = img.width*s, h = img.height*s, fx = W < H ? .62 : .5;
  S = { w, h, x: Math.min(0, Math.max(W - w, W/2 - w*fx)), y: (H - h)/2 };
  if (!P.length) { const oc = document.createElement('canvas'); oc.width = sm.width; oc.height = sm.height; const o = oc.getContext('2d'); o.drawImage(sm, 0, 0);
    const d = o.getImageData(0, 0, oc.width, oc.height).data, n = W < 700 ? 3800 : 8000;
    for (let k = 0; k < n; k++) { const u = Math.random(), v = Math.random(), i = ((v*oc.height|0)*oc.width + (u*oc.width|0))*4, a = Math.random()*6.283, rr = (.35 + Math.random()*.8)*Math.max(W, H);
      P.push({ u, v, c: `rgb(${d[i]},${d[i+1]},${d[i+2]})`, ox: Math.cos(a)*rr*.6, oy: Math.sin(a)*rr*.4, dl: Math.random()*.45 }); } }
}
const at = ([u, v]) => { const x = S.x + u*S.w, y = S.y + v*S.h; return [zx + (x - zx)*Z, zy + (y - zy)*Z]; };
const curve = (a, b, lift = .18) => { const [x1, y1] = at(a), [x2, y2] = at(b), d = Math.hypot(x2 - x1, y2 - y1); return [x1, y1, (x1 + x2)/2, (y1 + y2)/2 - d*lift, x2, y2]; };
const qpt = (c, t) => { const m = 1 - t; return [m*m*c[0] + 2*m*t*c[2] + t*t*c[4], m*m*c[1] + 2*m*t*c[3] + t*t*c[5]]; };
function comet(c, ph, n, col, r) { for (let j = 0; j < n; j++) { const tt = ph - j*.011; if (tt < 0 || tt > 1) continue; const [x, y] = qpt(c, tt);
  cx.fillStyle = `rgba(${col},${(1 - j/n)*.9})`; cx.beginPath(); cx.arc(x, y, Math.max(.4, r - j*r/n), 0, 7); cx.fill(); } }
function painting(t, alpha) {
  const build = Math.min(1, t/2.6), reveal = clamp((t - 2.1)/.9);
  cx.clearRect(0, 0, W, H); if (alpha <= 0) return;
  cx.globalAlpha = alpha; cx.fillStyle = '#0d2227'; cx.fillRect(0, 0, W, H);
  if (reveal > 0) { const [x0, y0] = at([0, 0]); cx.globalAlpha = alpha*reveal; cx.drawImage(img, x0, y0, S.w*Z, S.h*Z); }
  if (reveal < 1) for (const p of P) { const k = ease(clamp((build - p.dl)/(1 - p.dl))), [x, y] = at([p.u, p.v]);
    cx.globalAlpha = alpha*(.25 + .75*k)*(1 - reveal); cx.fillStyle = p.c; cx.fillRect(x + p.ox*(1 - k), y + p.oy*(1 - k), 2.2, 2.2); }
  if (reveal < 1) { cx.globalAlpha = 1; return; }
  cx.globalAlpha = alpha;
  const [mx, my] = at(MOON), R = MOON[2]*S.w*Z, g = cx.createRadialGradient(mx, my, R*.9, mx, my, R*(1.9 + Math.sin(t*.8)*.12));
  g.addColorStop(0, 'rgba(244,236,214,.16)'); g.addColorStop(1, 'rgba(244,236,214,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(mx, my, R*2.2, 0, 7); cx.fill();
  cx.lineWidth = 1; cx.strokeStyle = 'rgba(34,181,181,.16)';
  EDGES.forEach(([a, b], i) => { const c = curve(a, b); cx.beginPath(); cx.moveTo(c[0], c[1]); cx.quadraticCurveTo(c[2], c[3], c[4], c[5]); cx.stroke(); comet(c, (t*.22 + i*.137) % 1, 8, '150,240,236', 2.1); });
  const c1 = curve(PYLON, NODES[4]), c2 = curve(NODES[4], HUB), ph = (t*.12) % 1; comet(ph < .5 ? c1 : c2, ph < .5 ? ph*2 : (ph - .5)*2, 14, '232,214,170', 2.4);
  // the first thing that happens: a connection leaps from Ljubljana into the hills
  const tl = t - 3, cyc = 6, u = tl > 0 ? (tl % cyc)/1.8 : -1, ch = curve(HUB, MID, .42);
  if (u >= 0 && u <= 1) { comet(ch, ease(u), 22, '232,214,170', 3.2); }
  const landed = tl > 1.8;
  if (u > 1 && u < 2) { const [x, y] = at(MID), k = u - 1; cx.strokeStyle = `rgba(232,214,170,${(1 - k)*.8})`; cx.lineWidth = 1.5; cx.beginPath(); cx.ellipse(x, y, 10 + k*120, 4 + k*40, 0, 0, 7); cx.stroke(); }
  if (landed) {
    const on = clamp((tl - 1.8)/1.5);
    cx.lineWidth = 1; cx.strokeStyle = `rgba(34,181,181,${.25*on})`;
    LOCAL.forEach((p, i) => { const c = curve(MID, p, .12); cx.beginPath(); cx.moveTo(c[0], c[1]); cx.quadraticCurveTo(c[2], c[3], c[4], c[5]); cx.stroke();
      comet(c, (t*.35 + i*.21) % 1, 7, '150,240,236', 1.8); const [x, y] = at(p); cx.fillStyle = `rgba(150,240,236,${on*.8})`; cx.beginPath(); cx.arc(x, y, 2.2, 0, 7); cx.fill(); });
    const [x, y] = at(MID), pr = 6 + Math.sin(t*2)*2, hg = cx.createRadialGradient(x, y, 0, x, y, pr*4);
    hg.addColorStop(0, `rgba(197,171,121,${.7*on})`); hg.addColorStop(1, 'rgba(197,171,121,0)'); cx.fillStyle = hg; cx.beginPath(); cx.arc(x, y, pr*4, 0, 7); cx.fill();
  }
  for (const [hu, hv, hp, hs] of HILL) { const a = Math.max(0, Math.sin(t*hs + hp))**10; if (a < .02) continue; const [x, y] = at([hu, hv]);
    cx.fillStyle = `rgba(210,250,246,${a*.9})`; cx.fillRect(x - 1, y - 1, 2.4, 2.4); cx.fillStyle = `rgba(34,181,181,${a*.25})`; cx.beginPath(); cx.arc(x, y, 7, 0, 7); cx.fill(); }
  const [hx, hy] = at(HUB), pr = 9 + Math.sin(t*2.2)*3, hg = cx.createRadialGradient(hx, hy, 0, hx, hy, pr*3);
  hg.addColorStop(0, 'rgba(197,171,121,.8)'); hg.addColorStop(1, 'rgba(197,171,121,0)'); cx.fillStyle = hg; cx.beginPath(); cx.arc(hx, hy, pr*3, 0, 7); cx.fill();
  for (let k = 0; k < 3; k++) { cx.beginPath(); cx.strokeStyle = `rgba(34,181,181,${.22 - k*.05})`; cx.lineWidth = 1.2;
    for (let x = 0; x <= W; x += 8) { const y = H*(.86 + k*.03) + Math.sin(x/W*Math.PI*3 + t*(.5 + k*.2) + k)*H*.025; x ? cx.lineTo(x, y) : cx.moveTo(x, y); } cx.stroke(); }
  cx.globalAlpha = 1;
}
function space(t, camZ, alpha) {
  vx.clearRect(0, 0, W, H); if (alpha <= 0) return;
  const cxp = W*.53, cyp = H*.5, f = 900;
  vx.globalAlpha = alpha; vx.fillStyle = '#081a1f'; vx.fillRect(0, 0, W, H);
  const bg = vx.createRadialGradient(cxp, cyp, 0, cxp, cyp, Math.max(W, H)*.7); bg.addColorStop(0, 'rgba(34,181,181,.16)'); bg.addColorStop(1, 'rgba(8,26,31,0)'); vx.fillStyle = bg; vx.fillRect(0, 0, W, H);
  vx.lineWidth = 1;
  for (let j = 0; j < 16; j++) { const d = ((j*560 - camZ - t*40) % 8960 + 8960) % 8960 + 60, s = f/d, w = 1700*s, h = 1000*s, a = clamp(d/1200)*clamp((8960 - d)/3000)*.32;
    vx.strokeStyle = `rgba(34,181,181,${a})`; vx.strokeRect(cxp - w, cyp - h*.6, w*2, h*1.2); }
  vx.strokeStyle = 'rgba(34,181,181,.07)'; vx.beginPath();
  for (let k = 0; k <= 24; k++) { const a = k/24*Math.PI*2; vx.moveTo(cxp, cyp); vx.lineTo(cxp + Math.cos(a)*W*1.2, cyp + Math.sin(a)*H*1.2); } vx.stroke();
  vx.globalAlpha = 1;
}
function progress() { const r = dive.getBoundingClientRect(), span = dive.offsetHeight - innerHeight; return clamp(-r.top/span); }
/* ---- the greeting: typed, then the name gathers from the comet's sparks; scrolling scatters it, scrolling back rebuilds it ---- */
const wc = $('words'), wx = wc.getContext('2d'), hiEl = $('hi'), nmEl = $('nm'), tgEl = $('tg');
const HELLO = 'Hello friends and new friends, I\u2019m\u2026';
let WP = [], wReady = false;
function sampleWords() {
  const dpr = Math.min(devicePixelRatio || 1, 2); wc.width = W*dpr; wc.height = H*dpr; wx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const oc = document.createElement('canvas'); oc.width = W; oc.height = H; const o = oc.getContext('2d');
  const prevHi = hiEl.textContent; hiEl.textContent = HELLO;
  const base = wc.getBoundingClientRect(), pts = [];
  [[hiEl, 3, 0], [nmEl, 3, 1], [tgEl, 2, 2]].forEach(([el, step, line]) => {
    const kids = line === 2 ? [...el.querySelectorAll('span')] : [el];
    kids.forEach(k => { const cs = getComputedStyle(line === 2 ? el : k), r = k.getBoundingClientRect();
      o.clearRect(0, 0, W, H);
      if (line === 1) { const sv = k.querySelector('svg').getBoundingClientRect(); WM.draw(o, sv.left - base.left, sv.bottom - base.top, sv.height); }
      else {
      o.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; o.fillStyle = '#fff'; o.textBaseline = 'middle';
      if ('letterSpacing' in o) o.letterSpacing = cs.letterSpacing;
      const txt = line === 1 ? k.textContent.toUpperCase() : line === 2 ? k.textContent.toUpperCase() : HELLO;
      const tw = o.measureText(txt).width, x0 = r.left - base.left + (r.width - tw)/2 + (line === 1 ? parseFloat(cs.paddingLeft)/2 : 0);
      o.fillText(txt, x0, r.top - base.top + r.height/2);
      }
      const d = o.getImageData(0, 0, W, H).data;
      for (let y = Math.max(0, r.top - base.top - 6|0); y < Math.min(H, r.bottom - base.top + 6); y += step)
        for (let x = 0; x < W; x += step) if (d[(y*W + x)*4 + 3] > 140) {
          const a = Math.random()*6.283, rr = 120 + Math.random()*360;
          pts.push({ x, y, line, sx: Math.cos(a)*rr, sy: Math.sin(a)*rr*.5 + 140 + Math.random()*160, dl: Math.random()*.35, g: Math.random() }); } });
  });
  hiEl.textContent = prevHi; WP = pts; wReady = true;
}
function intro(t, q) {
  if (!wReady) return;
  const T0 = 3.2, typed = clamp((t - T0)/1.5), nameA = ease(clamp((t - 4.8)/1.6)), tagA = clamp((t - 6.3)/.8);
  const d = ease(clamp(q/.055));                       // scroll scatter: 0 = whole, 1 = gone
  const n = Math.round(typed*HELLO.length); hiEl.textContent = HELLO.slice(0, n);
  const crisp = 1 - clamp(d*4);
  hiEl.style.opacity = crisp; nmEl.style.opacity = (nameA >= 1 ? 1 : 0)*crisp; tgEl.style.opacity = tagA*crisp;
  wx.clearRect(0, 0, W, H);
  const [mx, my] = at(MID);
  for (const p of WP) {
    let k, ox, oy, al;
    if (p.line === 1 && nameA < 1) { k = ease(clamp((nameA - p.dl*.6)/(1 - p.dl*.6))); ox = (mx - p.x)*(1 - k); oy = (my - p.y)*(1 - k); al = clamp(nameA*3); }
    else if (d > 0) { const shown = p.line === 0 ? typed : p.line === 1 ? 1 : tagA; if (shown <= 0) continue;
      const s = ease(clamp((d - p.dl*.4)/(1 - p.dl*.4))); ox = p.sx*s; oy = p.sy*s; al = (1 - s)*shown; k = 1; }
    else continue;
    if (al <= 0.01) continue;
    const gold = p.line === 1 && nameA < 1 ? 1 - k : d*.6;
    wx.fillStyle = `rgba(${244 - (244-232)*gold|0},${243 - (243-214)*gold|0},${239 - (239-170)*gold|0},${al*(.55 + p.g*.45)})`;
    wx.fillRect(p.x + ox, p.y + oy, 1.8, 1.8);
  }
}
function frame(now) {
  if (!start) start = now;
  const t = reduce ? 9 : (now - start)/1000; prog += (progress() - prog)*(reduce ? 1 : .08);
  const q = prog, camZ = -400 + q*7000, mob = W < 760, k = mob ? .5 : 1;
  zx = S.x + HUB[0]*S.w; zy = S.y + HUB[1]*S.h; Z = 1 + ease(clamp(q/.12))*2.6;
  painting(t, 1 - clamp((q - .03)/.09)); space(t, camZ, clamp((q - .02)/.08));
  const qs = (q - .12)/.88*7, fin = clamp(qs - 6), finIn = ease(clamp((qs - 5.85)/.6));
  for (const e of els) {
    let x, y, z, o, ry, sc = k;
    const spinT = Math.sin(t*.45 + e.i)*24, rx = Math.sin(t*.33 + e.i*1.7)*5, bob = Math.sin(t*.6 + e.i)*10;
    if (e.amb) { const rel = e.z + camZ*.9; const vis = rel < 600 && rel > -6500 && q > .06;
      if (!vis) { e.node.style.opacity = 0; continue; }
      o = clamp((rel + 6500)/2000)*clamp((600 - rel)/600)*.4*(1 - finIn*.6); x = e.x; y = e.y; z = rel; ry = spinT + rel*.01; }
    else if (e.fin) { if (finIn <= 0) { e.node.style.opacity = 0; continue; }
      const a = e.j/RING.length*Math.PI*2 + t*.12, rx2 = mob ? 170 : Math.min(W*.36, 560), ry2 = mob ? 210 : H*.3;
      x = Math.cos(a)*rx2*finIn; y = Math.sin(a)*ry2*finIn; z = -500 + 200*Math.sin(a); o = finIn*.95; ry = t*20 + e.j*30; sc = k*.95; }
    else { const s = qs - e.st; if (s < -.05 || s > 1.05) { e.node.style.opacity = 0; continue; }
      const open = ease(clamp((s - (e.echo ? .08 : 0))/.32)), leave = ease(clamp((s - .8)/.2));
      x = e.x*(open + leave*.9); y = e.y*(open + leave*.9); z = -1100*(1 - open) + 600*leave;
      o = open*(1 - leave)*(e.echo ? .5 : 1); ry = spinT + (1 - open)*200;
      if (e.a) { const m = e.echo ? 0 : clamp((s - .18)/.25); e.a.style.opacity = m; e.b.style.opacity = 1 - m*.9; } }
    e.node.style.opacity = o.toFixed(3);
    const lim = W/2 - 70, px = mob && !e.amb ? Math.max(-lim, Math.min(lim, x*k)) : x*k;
    e.node.style.transform = `translate(-50%,-50%) translate3d(${px}px,${y*k + bob}px,${z}px) rotateY(${ry}deg) rotateX(${rx}deg) scale(${sc})`;
    if (e.amb && e.b) e.b.style.opacity = 1;
  }
  const si = q < .12 ? -1 : Math.min(6, Math.floor(qs));
  if (si !== cur) { cur = si; poses.forEach((p, i) => p.classList.toggle('on', i === si));
    say.classList.remove('on'); clearTimeout(say._t);
    if (si >= 0 && si < 6) say._t = setTimeout(() => { const s = ST[si]; say.className = 'say pos-' + s[6];
      say.querySelector('.label').textContent = s[1]; say.querySelector('h2').textContent = s[2]; say.querySelector('span').textContent = s[3];
      requestAnimationFrame(() => say.classList.add('on')); }, 320); boom.classList.toggle('on', si === 6);
    if (si === 6 && !boomed) { boomed = true; ring.classList.remove('go'); void ring.offsetWidth; ring.classList.add('go'); }
    if (si !== 6) boomed = false; }
  finbg.style.opacity = (finIn*.55).toFixed(3); finbg.style.transform = `scale(${1.08 - fin*.06})`;
  intro(t, q);
  if (fig.dataset.done) fig.style.opacity = (1 - clamp(q/.06)).toFixed(3);
  hint.style.opacity = q > .02 ? 0 : '';
  if (t > 2.2 && !dive.classList.contains('ready')) dive.classList.add('ready');
  if (!reduce) requestAnimationFrame(frame);
}
fig.addEventListener('animationend', () => { fig.style.animation = 'none'; fig.style.opacity = 1; fig.dataset.done = 1; });
Promise.all([load('img/scene.jpg'), load('img/scene-sm.jpg')]).then(([a, b]) => {
  img = a; sm = b; fit(); document.fonts.ready.then(() => setTimeout(sampleWords, 50)); requestAnimationFrame(frame);
  const ro = new ResizeObserver(() => { fit(); if (wReady) sampleWords(); if (reduce) requestAnimationFrame(frame); }); ro.observe(cv);
  if (reduce) addEventListener('scroll', () => requestAnimationFrame(frame), { passive: true });
});
}
