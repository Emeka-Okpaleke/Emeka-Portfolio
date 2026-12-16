import { calm } from './util.js';

// scroll motion: every movement follows the scroll position; content is never hidden
if (!calm) {
  const M = [],
    q = (x) => document.querySelector(x),
    qa = (x) => [...document.querySelectorAll(x)],
    ease = (p) => 1 - (1 - p) ** 1.7,
    add = (e, from, to, f) => {
      if (e) M.push({ e, from, to, f, last: -1 });
    };
  const heads = qa('h2')
    .filter((h) => !h.closest('.pin'))
    .map((h) => ({ h, t: h.textContent }));
  const split = () =>
    heads.forEach((o) => {
      const { h, t } = o;
      h.textContent = t;
      const n = h.firstChild,
        L = [];
      let y = null,
        i = 0;
      for (const w of t.split(' ')) {
        const g = document.createRange();
        g.setStart(n, i);
        g.setEnd(n, i + w.length);
        const b = g.getClientRects()[0] || { top: y == null ? 0 : y };
        if (y == null || Math.abs(b.top - y) > 8) {
          L.push([]);
          y = b.top;
        }
        L[L.length - 1].push(w);
        i += w.length + 1;
      }
      h.innerHTML = '';
      L.forEach((l, j) => {
        const e = document.createElement('span');
        e.className = 'l';
        e.textContent = l.join(' ') + (j < L.length - 1 ? ' ' : '');
        h.append(e);
      });
      o.L = [...h.children];
    });
  // headings stretch from narrow to wide, like the names in the splash
  heads.forEach((o) =>
    add(o.h, 1, 0.58, (p) =>
      o.L.forEach((l, j) => {
        const k = ease(Math.max(0, Math.min(1, p * 1.25 - j * 0.12)));
        l.style.fontStretch = 62 + 60 * k + '%';
      }),
    ),
  );
  const ph = q('.ph');
  ph.classList.add('mo');
  add(ph, 1.02, 0.42, (p) => {
    const k = 1 - ease(p);
    ph.style.transform = `translateY(${k * 90}px) rotate(${k * -13}deg)`;
  });
  qa('.clip figure img').forEach((e) => {
    e.classList.add('mo');
    add(e, 1.02, 0.5, (p) => {
      const k = 1 - ease(p);
      e.style.transform = `perspective(1100px) translateY(${k * 50}px) rotateX(${k * 26}deg) scale(${1 - k * 0.07})`;
      e.style.transformOrigin = '50% 100%';
    });
  });
  const ar = q('#arena'),
    ai = q('#arena img');
  add(ar, 1, 0.3, (p) => {
    const k = 1 - ease(p);
    ar.style.clipPath = k > 0.002 ? `inset(${k * 9}% ${k * 22}% round 18px)` : '';
    ai.style.transform = `scale(${1 + k * 0.28})`;
  });
  qa('.more li').forEach((e) => add(e, 1, 0.72, (p) => e.style.setProperty('--p', ease(p))));
  const dots = q('#net'),
    say = q('.say'),
    wide = matchMedia('(min-width:901px)');
  let tick = 0;
  const top = (e) => {
    let y = 0;
    while (e) {
      y += e.offsetTop;
      e = e.offsetParent;
    }
    return y;
  };
  const frame = () => {
    tick = 0;
    const H = innerHeight,
      Y = scrollY,
      T = M.map((m) => (top(m.e) - Y) / H),
      end = document.documentElement.scrollHeight - H - Y < 4;
    M.forEach((m, i) => {
      const p = end && T[i] < 1 ? 1 : Math.max(0, Math.min(1, (m.from - T[i]) / (m.from - m.to)));
      if (p !== m.last) {
        m.last = p;
        m.f(p);
      }
    });
    if (Y < H * 1.3) {
      dots.style.transform = `translateY(${Y * 0.35}px)`;
      say.style.transform = wide.matches ? `translateY(${Y * 0.28}px)` : '';
    }
  };
  const ask = () => {
    if (!tick) tick = requestAnimationFrame(frame);
  };
  let w0 = 0;
  const setup = () => {
    if (innerWidth == w0) return;
    w0 = innerWidth;
    split();
    M.forEach((m) => (m.last = -1));
    ask();
  };
  document.fonts
    .load('800 40px Archivo')
    .catch(() => {})
    .then(() => {
      setup();
      addEventListener('resize', () => {
        setup();
        ask();
      });
    });
  addEventListener('scroll', ask, { passive: true });
}
