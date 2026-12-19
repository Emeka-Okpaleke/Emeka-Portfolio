import { $, calm, seed, R, fit } from './util.js';

// hero: dots link to their nearest neighbours around the pointer
{
  const c = $('net');
  let x,
    w,
    h,
    P = [],
    m = null,
    vis = true;
  const set = () => {
    [x, w, h] = fit(c);
    seed(11);
    P = Array.from({ length: Math.round((w * h) / 5200) }, () => ({
      a: R() * w,
      b: R() * h,
      s: R() * 6.3,
      v: 0.3 + R() * 0.5,
      r: 1.8 + R() * 2.4,
      k: R(),
    }));
    const b = c.getBoundingClientRect(),
      t = document.querySelector('.say').getBoundingClientRect();
    P = P.filter(
      (p) =>
        !(
          p.a > t.left - b.left - 22 &&
          p.b > t.top - b.top - 22 &&
          p.a < t.right - b.left + 14 &&
          p.b < t.bottom - b.top + 14
        ),
    );
  };
  const draw = (t) => {
    x.clearRect(0, 0, w, h);
    const q = P.map((p) => [
      p.a + Math.sin(t * p.v + p.s) * 12,
      p.b + Math.cos(t * p.v * 0.8 + p.s) * 12,
      p,
    ]);
    const f = m || [
        w * 0.76 + Math.cos(t * 0.35) * w * 0.13,
        h * 0.8 + Math.sin(t * 0.5) * h * 0.09,
      ],
      n = q
        .map((p) => [Math.hypot(p[0] - f[0], p[1] - f[1]), p])
        .sort((a, b) => a[0] - b[0])
        .slice(0, 16);
    x.lineWidth = 1.6;
    x.strokeStyle = '#0d2417';
    for (let i = 0; i < n.length; i++) {
      const [A] = [n[i][1]];
      n.map((o) => [Math.hypot(o[1][0] - A[0], o[1][1] - A[1]), o[1]])
        .sort((a, b) => a[0] - b[0])
        .slice(1, 4)
        .forEach((o) => {
          x.globalAlpha = 0.75;
          x.beginPath();
          x.moveTo(A[0], A[1]);
          x.lineTo(o[1][0], o[1][1]);
          x.stroke();
        });
    }
    x.globalAlpha = 1;
    const near = new Set(n.map((o) => o[1][2]));
    for (const [a, b, p] of q) {
      const on = near.has(p);
      x.fillStyle = on ? (p.k < 0.3 ? '#ffca3a' : '#0d2417') : p.k < 0.5 ? '#7fe0a9' : '#23a65d';
      x.beginPath();
      x.arc(a, b, on ? p.r + 3 : p.r, 0, 7);
      x.fill();
    }
  };
  set();
  document.fonts.ready.then(set);
  const loop = (t) => {
    if (vis) draw(t / 1000);
    if (!calm) requestAnimationFrame(loop);
  };
  calm ? draw(0) : requestAnimationFrame(loop);
  addEventListener('resize', () => {
    set();
    draw(0);
  });
  const H = c.parentNode;
  H.addEventListener('pointermove', (e) => {
    const r = c.getBoundingClientRect();
    m = [e.clientX - r.left, e.clientY - r.top];
  });
  H.addEventListener('pointerleave', () => (m = null));
  new IntersectionObserver((e) => (vis = e[0].isIntersecting)).observe(c);
}
