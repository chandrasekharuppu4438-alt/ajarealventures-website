(() => {
  const $ = (s) => document.querySelector(s);
  const WA = 'https://wa.me/919502868829?text=';
  const FACE = { N: 'North', E: 'East', S: 'South', W: 'West' };

  // Disclaimer, once per visit
  const disc = $('#disc');
  let seen = false;
  try { seen = sessionStorage.getItem('disc'); } catch {}
  if (!seen) disc.showModal();
  disc.addEventListener('close', () => { try { sessionStorage.setItem('disc', '1'); } catch {} });

  // Menu
  const nav = $('#nav'), menu = $('#menu');
  const setMenu = (open) => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.matches('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  const spy = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) nav.querySelectorAll('a').forEach((a) => a.classList.toggle('on', a.hash === '#' + e.target.id));
  }), { rootMargin: '-40% 0px -55% 0px' });
  document.querySelectorAll('main section[id]').forEach((s) => spy.observe(s));

  // Plot layout
  const plan = $('#plan'), pick = $('#pick');
  plan.innerHTML = window.PLOTS.map(([n, f, c, pts]) => {
    const p = pts.split(' ').map((a) => a.split(',').map(Number));
    const x = p.reduce((s, a) => s + a[0], 0) / p.length, y = p.reduce((s, a) => s + a[1], 0) / p.length;
    return `<g class="plot" data-n="${n}" tabindex="0" role="button" aria-label="Plot ${n}, ${FACE[f]} facing${c ? ', ' + c + ' corner' : ''}"><polygon points="${pts}"/><text x="${x}" y="${y + 7}">${n}</text></g>`;
  }).join('');
  const nodes = [...plan.children];
  const select = (g) => {
    nodes.forEach((o) => o.classList.toggle('sel', o === g));
    const [n, f, c] = window.PLOTS.find((p) => p[0] === +g.dataset.n);
    const ask = `Hello Ajarealventures, is plot ${n} at Diamond City available today? Please share its size and price.`;
    pick.innerHTML = `<h3>Plot ${n}</h3><dl><div><dt>Facing</dt><dd>${FACE[f]}</dd></div><div><dt>Corner</dt><dd>${c || 'No'}</dd></div><div><dt>Size and status</dt><dd>Ask us</dd></div></dl><a class="btn green" href="${WA + encodeURIComponent(ask)}">Ask on WhatsApp</a><a class="btn line" href="#enquire">Send an enquiry</a>`;
    pick.querySelector('.line').addEventListener('click', () => { $('#msg').value = `I am interested in plot ${n}.`; });
    if (innerWidth <= 860) pick.scrollIntoView({ block: 'nearest' });
  };
  plan.addEventListener('click', (e) => { const g = e.target.closest('.plot'); if (g) select(g); });
  plan.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const g = e.target.closest('.plot');
    if (g) { e.preventDefault(); select(g); }
  });
  const filter = () => {
    const nums = ($('#q').value.match(/\d+/g) || []).map(Number), f = $('#fface').value, c = $('#fcor').value;
    let hits = 0;
    window.PLOTS.forEach((p, i) => {
      const ok = (!nums.length || nums.includes(p[0])) && (!f || p[1] === f) && (!c || (c === 'any' ? p[2] : p[2] === c));
      nodes[i].classList.toggle('dim', !ok);
      if (ok) hits++;
    });
    $('#count').textContent = `${hits} of ${window.PLOTS.length} plots`;
  };
  $('#filters').addEventListener('input', filter);
  $('#filters').addEventListener('submit', (e) => e.preventDefault());
  let zoom = 1;
  document.querySelectorAll('[data-z]').forEach((b) => b.addEventListener('click', () => {
    zoom = +b.dataset.z ? Math.min(4, Math.max(1, zoom + b.dataset.z * 0.5)) : 1;
    plan.style.width = zoom * 100 + '%';
  }));

  // Gallery
  document.querySelectorAll('[data-g]').forEach((b) => b.addEventListener('click', () =>
    $('.gal').scrollBy({ left: b.dataset.g * 540, behavior: 'smooth' })));

  // Enquiry form
  const lead = $('#lead');
  lead.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = lead.querySelector('button'), out = $('#status'), data = new FormData(lead);
    data.set('form-name', 'enquiry');
    btn.disabled = true; out.textContent = 'Sending…';
    try {
      const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(data) });
      if (!r.ok) throw new Error(r.status);
      lead.reset(); out.textContent = 'Thank you. Your enquiry has been sent.';
    } catch {
      out.innerHTML = `Your enquiry could not be sent. <a href="${WA + encodeURIComponent('Hello Ajarealventures, ' + (data.get('message') || 'I would like to know about Diamond City plots.'))}">Send it on WhatsApp</a> instead.`;
    }
    btn.disabled = false;
  });
})();
