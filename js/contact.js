import { $ } from './util.js';

// footer: copy the email address
try {
  const b = $('copy');
  if (b)
    b.onclick = () => {
      const t = 'Copy email';
      new Promise((ok, no) => {
        try {
          navigator.clipboard.writeText('olisemekaokpaleke08@gmail.com').then(ok, no);
        } catch (e) {
          no(e);
        }
      })
        .then(
          () => (b.textContent = 'Email copied'),
          () => (b.textContent = 'Couldn’t copy, use the email button'),
        )
        .finally(() => setTimeout(() => (b.textContent = t), 2400));
    };
} catch (e) {}
