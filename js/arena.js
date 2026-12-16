import { $ } from './util.js';

// stadium: loads only when opened
{
  const box = $('arena'),
    o = $('aopen'),
    c = $('aclose');
  o.onclick = () => {
    const f = document.createElement('iframe');
    f.title = '3D arena seat picker';
    f.src = 'arena/index.html';
    box.append(f);
    box.classList.add('open');
    c.hidden = false;
    c.focus();
  };
  c.onclick = () => {
    box.querySelector('iframe').remove();
    box.classList.remove('open');
    c.hidden = true;
    o.focus();
  };
}
