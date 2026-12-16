import { $ } from './util.js';

// inkreel: real videos
{
  const S = [
      ['titanic', 'Why the Titanic killed so many', 'Vox style, 55 seconds'],
      ['population', '8 billion of us', 'Vox style, 53 seconds'],
      ['pompeii', 'Pompeii, 79 AD', 'Cinematic style, 34 seconds'],
    ],
    v = $('vid'),
    pb = $('play'),
    U = {};
  let cur = 0;
  $('shots').innerHTML = S.map(
    (s) => `<li><button aria-pressed="false"><b>${s[1]}</b>${s[2]}</button></li>`,
  ).join('');
  const B = [...$('shots').querySelectorAll('button')],
    url = (k) => 'media/' + k + '.mp4';
  const show = (i) => {
      cur = i;
      v.pause();
      v.removeAttribute('src');
      v.controls = false;
      v.poster = 'media/' + S[i][0] + '.jpg';
      v.load();
      pb.hidden = false;
      B.forEach((b, j) => b.setAttribute('aria-pressed', i == j));
    },
    play = () => {
      v.src = url(S[cur][0]);
      v.controls = true;
      pb.hidden = true;
      v.play().catch(() => {
        pb.hidden = false;
      });
    };
  B.forEach(
    (b, i) =>
      (b.onclick = () => {
        show(i);
        play();
      }),
  );
  pb.onclick = play;
  v.onended = () => show(cur);
  v.onerror = () => {
    if (v.getAttribute('src')) {
      $('vmsg').textContent = 'This video can’t play here. Watch it on getinkreel.com instead.';
      show(cur);
    }
  };
  new IntersectionObserver((e) => {
    if (!e[0].isIntersecting) v.pause();
  }).observe(v);
  show(0);
}
