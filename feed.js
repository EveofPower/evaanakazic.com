// Substack feed -> LOG windows. Static entries in the HTML stay as fallback.
(() => {
  const FEED = 'https://eveofpower.substack.com/feed';
  const boxes = [...document.querySelectorAll('[data-feed]')];
  if (!boxes.length) return;
  const M = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const day = s => { const d = new Date(String(s).replace(' ', 'T') + (/Z|[+-]\d\d:?\d\d$/.test(s) ? '' : 'Z')); return isNaN(d) ? '' : String(d.getUTCDate()).padStart(2, '0') + ' ' + M[d.getUTCMonth()]; };
  fetch('https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(FEED))
    .then(r => r.json()).then(j => {
      if (j.status !== 'ok' || !j.items || !j.items.length) return;
      boxes.forEach(b => {
        const max = +b.dataset.feed || 4, items = j.items.slice(0, max);
        b.querySelector('.bd').innerHTML = items.map(it => `<p><a href="${esc(it.link)}" target="_blank" rel="noopener"><span>${day(it.pubDate)} · <em>Substack</em></span>${esc(it.title)}</a></p>`).join('');
        const n = b.querySelector('.st span:last-child'); if (n) n.textContent = String(items.length).padStart(2, '0') + (items.length === 1 ? ' entry' : ' entries');
      });
    }).catch(() => {});
})();
