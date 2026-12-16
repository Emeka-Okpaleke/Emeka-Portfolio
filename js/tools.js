import { $ } from './util.js';

// tools
{
  const M = {
      EnvisionIt: 'Python,NestJS,Embeddings,RAG,Prompt evaluation,Docker,CI/CD,AWS',
      Inkreel: 'TypeScript,Next.js,Claude API,Supabase,Modal,Cloudflare R2,Paystack,PostHog',
      AuditClip: 'Python,Whisper,Groq,Tauri,OpenCV,FFmpeg',
      GoalPaddy: 'React Native',
      Orizon: 'TypeScript,Next.js,PostgreSQL,Supabase',
    },
    A =
      'TypeScript,Python,Claude API,Embeddings,RAG,Prompt evaluation,Next.js,React Native,NestJS,PostgreSQL,Supabase,Whisper,Groq,OpenCV,FFmpeg,Tauri,AWS,Modal,Cloudflare R2,Docker,CI/CD,Paystack,PostHog,Three.js'.split(
        ',',
      );
  $('sk').innerHTML = A.map((a) => `<li>${a}</li>`).join('');
  $('pj').innerHTML = Object.keys(M)
    .map((k) => `<button aria-pressed="false">${k}</button>`)
    .join('');
  const B = [...$('pj').children];
  const sel = (b, on) => {
    B.forEach((e) => e.setAttribute('aria-pressed', on && e == b));
    $('sk').classList.toggle('f', on);
    const l = M[b.textContent].split(',');
    [...$('sk').children].forEach((e) => e.classList.toggle('y', on && l.includes(e.textContent)));
  };
  B.forEach((b) => (b.onclick = () => sel(b, b.getAttribute('aria-pressed') != 'true')));
  sel(B[0], true);
}
