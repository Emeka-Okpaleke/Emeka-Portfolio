import { $, calm, seed, R, G, fit } from './util.js';

// dedupe: 150 originals, 850 near-copies
{
  const c = $('dots');
  seed(29);
  const T = Array.from({ length: 9 }, (_, i) => [
      0.1 + (i % 3) * 0.4 + G() * 0.06,
      0.17 + Math.floor(i / 3) * 0.33 + G() * 0.05,
    ]),
    O = [];
  for (let i = 0; i < 150; i++) {
    const t = T[i % 9];
    O.push({ x: t[0] + G() * 0.13, y: t[1] + G() * 0.12, s: 72 + R() * 15.4, o: 1 });
  }
  O.forEach((o, i) => {
    let b = 1e9;
    O.forEach((p, j) => {
      const d = Math.hypot(o.x - p.x, (o.y - p.y) * 0.7);
      if (j < i && d < b) {
        b = d;
        o.to = p;
      }
    });
  });
  const D = [...O];
  for (let i = 0; i < 850; i++) {
    const o = O[Math.floor(R() ** 1.7 * 150)],
      s = 88 + R() * 11.5,
      a = R() * 6.283,
      d = 0.008 + (100 - s) * 0.0042;
    D.push({ x: o.x + Math.cos(a) * d * 0.7, y: o.y + Math.sin(a) * d * 1.25, s, to: o });
  }
  D.forEach((d) => (d.m = 0));
  let th = 100,
    run = 0,
    raf = 0,
    user = false;
  const step = () => {
    raf = 0;
    const [x, w, h] = ctx;
    let mov = false;
    x.clearRect(0, 0, w, h);
    for (const d of D) {
      const g = d.to && d.s >= th ? 1 : 0;
      if (calm) d.m = g;
      else if (Math.abs(g - d.m) > 0.004) {
        d.m += (g - d.m) * 0.13;
        mov = true;
      } else d.m = g;
    }
    const X = (v) => 18 + Math.max(0, Math.min(1, v)) * (w - 36),
      Y = (v) => 14 + Math.max(0, Math.min(1, v)) * (h - 28);
    for (const pass of [0, 1])
      for (const d of D) {
        if (!!d.o != !!pass) continue;
        if (d.m > 0.99) continue;
        const a = d.x + (d.to ? (d.to.x - d.x) * d.m : 0),
          b = d.y + (d.to ? (d.to.y - d.y) * d.m : 0);
        x.globalAlpha = 1 - d.m * 0.7;
        x.fillStyle = d.o ? (d.m > 0 ? '#e2452f' : '#0d2417') : '#35c274';
        x.beginPath();
        x.arc(X(a), Y(b), d.o ? 4.6 : 3.1, 0, 7);
        x.fill();
      }
    x.globalAlpha = 1;
    if (mov) raf = requestAnimationFrame(step);
  };
  let ctx = fit(c);
  const upd = () => {
    const bad = O.filter((d) => d.to && d.s >= th).length,
      rep = D.length - 150 - D.filter((d) => !d.o && d.s < th).length;
    $('kept').textContent = (1000 - rep - bad).toLocaleString('en');
    $('gone').textContent = rep;
    $('bad').textContent = bad;
    $('bad').style.color = bad ? '#c2321d' : '';
    $('tv').textContent = th + '% alike';
    try {
      for (const li of document.querySelectorAll('#ex li')) {
        const sv = Number(li.getAttribute('data-s')),
          hit = sv < 100 && sv >= th,
          dif = li.hasAttribute('data-o');
        li.classList.toggle('x', hit && !dif);
        li.classList.toggle('bad', hit && dif);
      }
    } catch (err) {}
    $('msg').textContent =
      th >= 100
        ? 'Dark dots are original items. Green dots are near-copies of them.'
        : bad
          ? 'Too loose. Items that mean different things are now being merged.'
          : rep >= 850
            ? 'This is the sweet spot: every repeat is gone and every original is kept.'
            : 'Too strict. Reworded copies are still getting through. Keep sliding left.';
    $('run').textContent = th <= 88 ? 'Start again' : 'Remove repeats';
    if (!raf) raf = requestAnimationFrame(step);
  };
  const go = (to) => {
    cancelAnimationFrame(run);
    const t0 = performance.now(),
      a = th;
    if (calm) {
      th = to;
      $('th').value = th;
      return upd();
    }
    const f = (t) => {
      const k = Math.min(1, (t - t0) / 1900);
      th = Math.round(a + (to - a) * k);
      $('th').value = th;
      upd();
      if (k < 1) run = requestAnimationFrame(f);
    };
    run = requestAnimationFrame(f);
  };
  $('th').oninput = (e) => {
    user = true;
    cancelAnimationFrame(run);
    th = +e.target.value;
    upd();
  };
  $('run').onclick = () => {
    user = true;
    go(th <= 88 ? 100 : 88);
  };
  addEventListener('resize', () => {
    ctx = fit(c);
    upd();
  });
  upd();
  new IntersectionObserver(
    (e, o) => {
      if (e[0].isIntersecting) {
        o.disconnect();
        setTimeout(() => user || go(88), 900);
      }
    },
    { threshold: 0.6 },
  ).observe(c);
}
