export const $ = (i) => document.getElementById(i);
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let sd = 11;
// small seeded random generator, so the dots look the same on every visit
export const seed = (n) => {
  sd = n;
};
export const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
export const G = () => (R() + R() + R() + R() - 2) * 0.9;
export const fit = (c) => {
  const d = Math.min(2, devicePixelRatio || 1),
    w = c.clientWidth,
    h = c.clientHeight;
  c.width = w * d;
  c.height = h * d;
  const x = c.getContext('2d');
  x.setTransform(d, 0, 0, d, 0, 0);
  return [x, w, h];
};
