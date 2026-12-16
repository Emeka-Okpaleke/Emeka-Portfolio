import { $, calm } from './util.js';

// experience: scrolling draws the line from job to job
{
  const E = $('experience'),
    L = [...$('jl').children],
    svg = $('jsvg'),
    base = svg.querySelector('.base'),
    ln = svg.querySelector('.ln'),
    N = [
      [40, 400],
      [168, 262],
      [296, 330],
      [424, 168],
      [552, 236],
      [680, 74],
    ],
    NM = ['Figur Africa', 'Stardelite', 'Truparse', 'EnvisionIt', 'Skills2Evolve', 'Arno'];
  let d = 'M' + N[0];
  for (let i = 0; i < 5; i++) {
    const p = N[i - 1] || N[i],
      a = N[i],
      b = N[i + 1],
      q = N[i + 2] || b;
    d += `C${a[0] + (b[0] - p[0]) / 5},${a[1] + (b[1] - p[1]) / 5} ${b[0] - (q[0] - a[0]) / 5},${b[1] - (q[1] - a[1]) / 5} ${b}`;
  }
  base.setAttribute('d', d);
  ln.setAttribute('d', d);
  const len = ln.getTotalLength(),
    at = N.map((n) => {
      let lo = 0,
        hi = len;
      for (let i = 0; i < 24; i++) {
        const m = (lo + hi) / 2;
        ln.getPointAtLength(m).x < n[0] ? (lo = m) : (hi = m);
      }
      return lo;
    });
  ln.style.strokeDasharray = len + ' ' + len;
  $('jn').innerHTML = N.map((n, i) => {
    const up = i % 2 || i == 5;
    return `<g class="nd" tabindex="0" role="button" aria-label="${NM[i]}"><rect x="${n[0] - 56}" y="${n[1] - (up ? 54 : 24)}" width="112" height="80" fill="transparent"/><circle cx="${n[0]}" cy="${n[1]}" r="10"/><text x="${n[0]}" y="${n[1] + (up ? -30 : 44)}" text-anchor="${i == 0 ? 'start' : i == 5 ? 'end' : 'middle'}" ${i == 0 ? 'dx="-12"' : i == 5 ? 'dx="14"' : ''}>${NM[i]}</text></g>`;
  }).join('');
  const G = [...$('jn').children];
  let cur = -1,
    q = 0;
  const room = () => E.offsetHeight - innerHeight,
    paint = () => {
      q = 0;
      if (E.classList.contains('list')) return;
      const p = Math.max(0, Math.min(5, (-E.getBoundingClientRect().top / room()) * 5.6 - 0.3)),
        i = Math.min(4, Math.floor(p)),
        f = Math.max(0, Math.min(1, (p - i - 0.2) / 0.6)),
        e = f * f * (3 - 2 * f),
        l = at[i] + (at[i + 1] - at[i]) * e,
        pt = ln.getPointAtLength(l);
      ln.style.strokeDashoffset = len - l;
      $('jd').setAttribute('cx', pt.x);
      $('jd').setAttribute('cy', pt.y);
      const k = i + (e >= 0.5 ? 1 : 0);
      G.forEach((g, j) => {
        g.classList.toggle('hit', l >= at[j] - 4);
        g.classList.toggle('now', j == k);
      });
      if (k != cur) {
        cur = k;
        L.forEach((o, j) => {
          o.className = j == k ? 'on' : j < k ? 'past' : '';
        });
      }
    };
  const req = () => {
    if (!q) q = requestAnimationFrame(paint);
  };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  const jump = (i) =>
    scrollTo({
      top: E.getBoundingClientRect().top + scrollY + ((i + 0.3) / 5.6) * room(),
      behavior: 'smooth',
    });
  G.forEach((g, i) => {
    g.onclick = () => jump(i);
    g.onkeydown = (e) => {
      if (e.key == 'Enter' || e.key == ' ') {
        e.preventDefault();
        jump(i);
      }
    };
  });
  const list = (on) => {
    E.classList.toggle('list', on);
    $('jall').textContent = on ? 'Show the career line' : 'Show as a list';
    $('jall').setAttribute('aria-pressed', on);
    paint();
  };
  $('jall').onclick = () => {
    list(!E.classList.contains('list'));
    E.scrollIntoView();
  };
  list(calm);
}
