/* Live space behind every page: teal frames, stars, and Eva's holographic echoes in the outer fifths. */
{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.createElement('canvas'); cv.id = 'bg'; cv.setAttribute('aria-hidden', 'true'); document.body.prepend(cv);
  const g = cv.getContext('2d');
  const gh = document.createElement('div'); gh.className = 'ghosts'; gh.setAttribute('aria-hidden', 'true');
  // margin echoes, anchored to the page: [image, side, position down the page 0..1, phase]
  const G = [['e10-g', 'l', .02, 0], ['e11-g', 'r', .08, 3], ['e13-g', 'l', .30, 6], ['e14-g', 'r', .38, 9], ['holo-g', 'l', .58, 12], ['e12-g', 'r', .66, 15], ['e06-g', 'l', .86, 18]];
  gh.innerHTML = G.map(([n, s]) => `<img src="img/eva/${n}.webp" alt="" data-s="${s}">`).join('');
  document.body.prepend(gh);
  const imgs = [...gh.querySelectorAll('img')];
  // spread from the first section after the hero down to the last section, whatever the order
  function place() { const secs = [...document.querySelectorAll('main > section.sect')], first = secs[0], last = secs[secs.length - 1];
    const top = first ? first.offsetTop : 60, end = last ? last.offsetTop + last.offsetHeight : document.documentElement.scrollHeight - 60, ht = Math.max(400, end - top);
    gh.style.top = top + 'px'; gh.style.height = ht + 'px';
    const ih = Math.min(innerHeight*.46, 440), n = imgs.length;
    imgs.forEach((im, i) => { const side = G[i][1]; im.style.top = (secs.length ? (n > 1 ? i/(n - 1) : 0)*Math.max(0, ht - ih) : G[i][2]*ht) + 'px'; im.style.left = side === 'l' ? '1.5vw' : ''; im.style.right = side === 'r' ? '1.5vw' : ''; }); }
  addEventListener('load', place); addEventListener('resize', place); setTimeout(place, 600); setTimeout(place, 2500);
  const STARS = Array.from({ length: 220 }, () => [(Math.random() - .5)*4200, (Math.random() - .5)*2600, Math.random()*9000]);
  let W, H, t0 = 0;
  const fit = () => { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W*d; cv.height = H*d; g.setTransform(d, 0, 0, d, 0, 0); };
  fit(); addEventListener('resize', fit);
  const hero = () => document.getElementById('dive');
  function frame(now) {
    if (!t0) t0 = now; const t = reduce ? 0 : (now - t0)/1000, cam = scrollY*1.1 + t*45, cx = W/2, cy = H*.5, f = 900;
    g.clearRect(0, 0, W, H);
    const bgr = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H)*.75); bgr.addColorStop(0, 'rgba(34,181,181,.10)'); bgr.addColorStop(1, 'rgba(8,26,31,0)'); g.fillStyle = bgr; g.fillRect(0, 0, W, H);
    g.lineWidth = 1;
    for (let j = 0; j < 16; j++) { const d = ((j*560 - cam) % 8960 + 8960) % 8960 + 60, s = f/d, w = 1800*s, h = 1050*s, a = Math.min(1, d/1200)*Math.min(1, (8960 - d)/3000)*.3;
      g.strokeStyle = `rgba(34,181,181,${a})`; g.strokeRect(cx - w, cy - h*.6, w*2, h*1.2); }
    for (const [x, y, z0] of STARS) { const z = 9000 - (((z0 + cam*.7) % 9000 + 9000) % 9000) + 40, s = f/z, px = cx + x*s, py = cy + y*s;
      if (px < 0 || px > W || py < 0 || py > H) continue; g.fillStyle = `rgba(190,245,242,${Math.min(1, 1 - z/9000)*.85})`; g.fillRect(px, py, 1.4 + s*2, 1.4 + s*2); }
    // echoes of Eva drift in the margins, and now and then turn on their own axis
    const show = W > 900; gh.classList.toggle('on', show);
    if (show) imgs.forEach((im, i) => { const ph = G[i][3], c = (t + ph*1.7) % 16, spin = c < 2.2 ? c/2.2*360 : 0, bob = Math.sin(t*.5 + i)*12;
      const r = im.getBoundingClientRect(), par = (r.top + r.height/2 - H/2)*-.06;
      im.style.transform = `translateY(${par + bob}px) perspective(900px) rotateY(${spin}deg)`; });
    if (!reduce) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame); if (reduce) addEventListener('scroll', () => requestAnimationFrame(frame), { passive: true });
}
