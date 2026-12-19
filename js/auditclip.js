import { $ } from './util.js';

// auditclip: the crop follows the speaker
{
  const B = [...$('pk').children],
    pick = (i) => {
      const x = i ? 280 : 48;
      B.forEach((b, j) => b.setAttribute('aria-pressed', i == j));
      $('crop').style.x = x + 'px';
      $('shade1').style.width = x + 'px';
      $('shade2').style.x = x + 152 + 'px';
    };
  B.forEach((b, i) => (b.onclick = () => pick(i)));
  pick(0);
}
