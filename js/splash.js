// Splash: many versions of the name merge into the one on the page.
(() => {
  const ONCE = true; // play once per visit
  let seen = false;
  try {
    seen = ONCE && sessionStorage.getItem('splash');
    sessionStorage.setItem('splash', '1');
  } catch (e) {}
  if (seen || location.hash || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const sp = document.createElement('div');
  sp.id = 'sp';
  sp.setAttribute('aria-hidden', 'true');
  document.body.prepend(sp);
  let gone = false;
  const end = () => {
    if (gone) return;
    gone = true;
    sp.remove();
    document
      .getAnimations()
      .filter((a) => a.id == 'sp')
      .forEach((a) => a.cancel());
    ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach((e) => removeEventListener(e, end));
  };
  ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach((e) =>
    addEventListener(e, end, { passive: true }),
  );
  setTimeout(end, 5000);
  const go = () => {
    if (gone) return;
    if (scrollY > 40) return end();
    const h = document.querySelector('h1'),
      hr = h.getBoundingClientRect(),
      cs = getComputedStyle(h),
      W = innerWidth,
      H = innerHeight,
      fs = Math.max(25, Math.min(54, W * 0.036)),
      rows = Math.round(H / (fs * 1.42)),
      per = Math.ceil(W / (fs * 9)) + 1,
      C = ['#0d2417', '#0f6b3a', '#fff', '#0d2417', '#ffca3a', '#0f6b3a'],
      wall = document.createElement('div');
    wall.className = 'wall';
    let k = 3;
    const R = (n) => (k = (k * 16807) % 2147483647) % n;
    for (let r = 0; r < rows; r++) {
      const d = document.createElement('div');
      d.className = 'row';
      d.style.fontSize = fs + 'px';
      d.style.marginLeft = (r % 2 ? -fs * 4 : fs * 2) + 'px';
      for (let i = 0; i < per; i++) {
        const e = document.createElement('span');
        e.textContent = 'Olisemeka Okpaleke';
        e.style.cssText = `font-weight:${200 + R(8) * 100};font-stretch:${62 + R(8) * 9}%;color:${C[R(6)]}`;
        d.append(e);
      }
      wall.append(d);
    }
    const one = document.createElement('div');
    one.className = 'one';
    one.textContent = h.textContent;
    for (const p of [
      'font-size',
      'font-weight',
      'font-stretch',
      'line-height',
      'letter-spacing',
      'text-wrap',
      'color',
    ])
      one.style.setProperty(p, cs.getPropertyValue(p));
    one.style.cssText += `;left:${hr.left}px;top:${hr.top}px;width:${hr.width}px`;
    sp.append(wall, one);
    const x = document.createRange();
    x.selectNodeContents(h);
    const t = x.getBoundingClientRect(),
      cx = t.left + t.width / 2,
      cy = t.top + t.height / 2,
      A = (e, f, o) => {
        const a = e.animate(f, { fill: 'both', ...o });
        a.id = 'sp';
        return a;
      };
    const L = [...wall.querySelectorAll('span')].map((e) => {
        const b = e.getBoundingClientRect();
        return { e, x: cx - b.left - b.width / 2, y: cy - b.top - b.height / 2 };
      }),
      far = Math.max(...L.map((l) => Math.hypot(l.x, l.y)));
    L.forEach((l) =>
      A(
        l.e,
        [
          { transform: 'none', opacity: 1 },
          { opacity: 1, offset: 0.72 },
          { transform: `translate(${l.x}px,${l.y}px) scale(1.25)`, opacity: 0 },
        ],
        {
          delay: 330 + (Math.hypot(l.x, l.y) / far) * 330,
          duration: 560,
          easing: 'cubic-bezier(.6,0,.25,1)',
        },
      ),
    );
    A(
      one,
      [
        { opacity: 0, transform: 'scale(.9)' },
        { opacity: 1, transform: 'scale(1.04)', offset: 0.6 },
        { opacity: 1, transform: 'none' },
      ],
      { delay: 760, duration: 460, easing: 'ease-out' },
    );
    A(
      document.querySelector('.hero img'),
      [{ transform: 'translateY(16%)' }, { transform: 'none' }],
      { delay: 1180, duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' },
    );
    A(sp, [{ opacity: 1 }, { opacity: 0 }], { delay: 1220, duration: 330 }).onfinish = () => {
      sp.style.pointerEvents = 'none';
    };
    setTimeout(end, 1800);
  };
  const start = () =>
    Promise.race([
      document.fonts.load('800 40px Archivo'),
      new Promise((f) => setTimeout(f, 1200)),
    ]).then(() => requestAnimationFrame(go), end);
  document.fonts.load('800 40px Archivo').catch(() => {});
  document.readyState == 'loading' ? addEventListener('DOMContentLoaded', start) : start();
})();
