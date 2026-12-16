import * as THREE from 'three';
{
  const stage = document.getElementById('stage');
  const tagEl = document.getElementById('tag');
  const barEl = document.getElementById('bar');
  const crumbsEl = document.getElementById('crumbs');
  const jumpEl = document.getElementById('jump');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touchOnly = matchMedia('(hover: none)').matches;
  const VENUE = 'NORTHLIGHT ARENA';
  const SIGNATURE = 'Emeka'; // the name written on the scoreboard screens

  /* ---------- renderer, scene, camera ---------- */
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  stage.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05070b);
  scene.fog = new THREE.Fog(0x05070b, 120, 280);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 600);

  /* ---------- geometry helpers ---------- */
  const EXP = 4;
  function se(t, a, b) {
    const c = Math.cos(t),
      s = Math.sin(t);
    return [
      a * Math.sign(c) * Math.abs(c) ** (2 / EXP),
      b * Math.sign(s) * Math.abs(s) ** (2 / EXP),
    ];
  }
  function makeCurve(a, b) {
    const M = 900,
      xs = new Float32Array(M + 1),
      zs = new Float32Array(M + 1),
      cum = new Float32Array(M + 1);
    for (let i = 0; i <= M; i++) {
      const p = se((i / M) * Math.PI * 2, a, b);
      xs[i] = p[0];
      zs[i] = p[1];
      if (i) cum[i] = cum[i - 1] + Math.hypot(xs[i] - xs[i - 1], zs[i] - zs[i - 1]);
    }
    const L = cum[M];
    function at(u) {
      u = ((u % 1) + 1) % 1;
      const s = u * L;
      let lo = 0,
        hi = M;
      while (hi - lo > 1) {
        const m = (lo + hi) >> 1;
        if (cum[m] < s) lo = m;
        else hi = m;
      }
      const f = (s - cum[lo]) / (cum[hi] - cum[lo] || 1);
      let dx = xs[hi] - xs[lo],
        dz = zs[hi] - zs[lo];
      const d = Math.hypot(dx, dz) || 1;
      dx /= d;
      dz /= d;
      return {
        x: xs[lo] + (xs[hi] - xs[lo]) * f,
        z: zs[lo] + (zs[hi] - zs[lo]) * f,
        nx: -dz,
        nz: dx,
      };
    }
    return { L, at };
  }
  class Builder {
    constructor() {
      this.pos = [];
      this.uv = [];
      this.idx = [];
    }
    band(a1, b1, y1, a2, b2, y2, rep = 1, S = 420) {
      const c1 = makeCurve(a1, b1),
        c2 = makeCurve(a2, b2),
        base = this.pos.length / 3;
      for (let i = 0; i <= S; i++) {
        const u = i / S,
          p = c1.at(u),
          q = c2.at(u);
        this.pos.push(p.x, y1, p.z, q.x, y2, q.z);
        this.uv.push(u * rep, 0, u * rep, 1);
        if (i < S) {
          const k = base + i * 2;
          this.idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
        }
      }
      return this;
    }
    geo() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
      g.setIndex(this.idx);
      g.computeVertexNormals();
      return g;
    }
  }
  function textTexture(main, price) {
    const c = document.createElement('canvas');
    c.width = 2048;
    c.height = 128;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, '#3a3f49');
    g.addColorStop(1, '#262a31');
    x.fillStyle = g;
    x.fillRect(0, 0, 2048, 128);
    x.textBaseline = 'middle';
    x.font = '700 64px "Space Grotesk", sans-serif';
    x.fillStyle = '#f2f4f7';
    x.fillText(main, 60, 66);
    let w = x.measureText(main).width;
    x.font = '500 58px "Space Grotesk", sans-serif';
    x.fillStyle = '#c4cad4';
    x.fillText('FROM ' + price, 60 + w + 36, 66);
    x.font = '700 64px "Space Grotesk", sans-serif';
    x.fillStyle = '#f2f4f7';
    x.fillText(VENUE, 1180, 66);
    x.fillStyle = '#f6c27a';
    x.fillRect(1100, 60, 12, 12);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.anisotropy = 8;
    return t;
  }
  function courtTexture() {
    const c = document.createElement('canvas');
    c.width = 1400;
    c.height = 750;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 1400, 0);
    g.addColorStop(0, '#b98a57');
    g.addColorStop(0.5, '#d2a66e');
    g.addColorStop(1, '#b98a57');
    x.fillStyle = g;
    x.fillRect(0, 0, 1400, 750);
    for (let i = 0; i < 1400; i += 28) {
      x.fillStyle = i % 56 ? 'rgba(0,0,0,.035)' : 'rgba(255,255,255,.03)';
      x.fillRect(i, 0, 14, 750);
    }
    x.fillStyle = '#1d2a44';
    x.fillRect(0, 255, 290, 240);
    x.fillRect(1110, 255, 290, 240);
    x.strokeStyle = 'rgba(255,255,255,.9)';
    x.lineWidth = 5;
    x.strokeRect(10, 10, 1380, 730);
    x.beginPath();
    x.moveTo(700, 10);
    x.lineTo(700, 740);
    x.stroke();
    x.beginPath();
    x.arc(700, 375, 90, 0, Math.PI * 2);
    x.stroke();
    x.strokeRect(10, 255, 280, 240);
    x.strokeRect(1110, 255, 280, 240);
    x.beginPath();
    x.arc(60, 375, 340, -1.2, 1.2);
    x.stroke();
    x.beginPath();
    x.arc(1340, 375, 340, Math.PI - 1.2, Math.PI + 1.2);
    x.stroke();
    x.fillStyle = 'rgba(29,42,68,.85)';
    x.beginPath();
    x.arc(700, 375, 60, 0, Math.PI * 2);
    x.fill();
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }

  try {
    await Promise.race([
      Promise.all([
        document.fonts.load('700 64px "Space Grotesk"'),
        document.fonts.load('160px "Great Vibes"'),
      ]),
      new Promise((r) => setTimeout(r, 2000)),
    ]);
  } catch (err) {}

  /* ---------- materials ---------- */
  const concrete = new THREE.MeshStandardMaterial({
    color: 0x2b313c,
    roughness: 0.95,
    side: THREE.DoubleSide,
  });
  const riserMat = new THREE.MeshStandardMaterial({
    color: 0x1b2029,
    roughness: 0.95,
    side: THREE.DoubleSide,
  });
  const bandMats = [];
  function bandMat(main, price) {
    const m = new THREE.MeshBasicMaterial({
      map: textTexture(main, price),
      side: THREE.DoubleSide,
      color: 0x777b84,
    });
    bandMats.push(m);
    return m;
  }

  /* ---------- court + floor ---------- */
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 28),
    new THREE.MeshStandardMaterial({ color: 0x0d1118, roughness: 0.9 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.35;
  scene.add(floor);
  const court = new THREE.Mesh(
    new THREE.PlaneGeometry(28, 15),
    new THREE.MeshStandardMaterial({ map: courtTexture(), roughness: 0.55 }),
  );
  court.rotation.x = -Math.PI / 2;
  scene.add(court);
  for (const sx of [-1, 1]) {
    const stand = new THREE.Mesh(
      new THREE.BoxGeometry(0.25, 3.6, 0.25),
      new THREE.MeshStandardMaterial({ color: 0x111111 }),
    );
    stand.position.set(sx * 14.6, 1.8, 0);
    scene.add(stand);
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 1.05, 1.8),
      new THREE.MeshStandardMaterial({ color: 0xe8eef6, transparent: true, opacity: 0.55 }),
    );
    board.position.set(sx * 13.4, 3.4, 0);
    scene.add(board);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.12, 0.12), stand.material);
    arm.position.set(sx * 14.0, 3.4, 0);
    scene.add(arm);
  }
  // scoreboard: four screens showing an animated canvas
  const jc = document.createElement('canvas');
  jc.width = 1024;
  jc.height = 576;
  const jx = jc.getContext('2d');
  const jTex = new THREE.CanvasTexture(jc);
  jTex.colorSpace = THREE.SRGBColorSpace;
  jTex.anisotropy = 8;
  const screenMat = new THREE.MeshBasicMaterial({ map: jTex, toneMapped: false });
  const sb = new THREE.Group();
  sb.add(
    new THREE.Mesh(
      new THREE.BoxGeometry(8, 4.8, 8),
      new THREE.MeshStandardMaterial({ color: 0x0b0d12, roughness: 0.6 }),
    ),
  );
  for (const r of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 4.275), screenMat);
    s.position.set(Math.sin(r) * 4.02, 0, Math.cos(r) * 4.02);
    s.rotation.y = r;
    sb.add(s);
  }
  const ledMat = new THREE.MeshBasicMaterial({ color: 0xf6c27a, toneMapped: false });
  for (const y of [2.45, -2.45]) {
    const ring = new THREE.Mesh(new THREE.BoxGeometry(8.12, 0.12, 8.12), ledMat);
    ring.position.y = y;
    sb.add(ring);
  }
  sb.position.set(0, 18, 0);
  scene.add(sb);
  // LED dot overlay, drawn once
  const led = document.createElement('canvas');
  led.width = 1024;
  led.height = 576;
  {
    const l = led.getContext('2d');
    l.fillStyle = 'rgba(0,0,0,.28)';
    for (let y = 0; y < 576; y += 4) l.fillRect(0, y, 1024, 1);
    for (let x = 0; x < 1024; x += 4) l.fillRect(x, 0, 1, 576);
  }
  let jt = 0,
    jAcc = 0;
  const ease = (t) => 1 - (1 - t) ** 3;
  function jumbo(dt) {
    jt += dt;
    jAcc += dt;
    if (jAcc < 1 / 30) return;
    jAcc = 0;
    const W = 1024,
      H = 576,
      cyc = 15,
      t = jt % cyc;
    const bg = jx.createRadialGradient(W / 2, H * 0.45, 40, W / 2, H / 2, W * 0.7);
    bg.addColorStop(0, '#12306a');
    bg.addColorStop(1, '#030814');
    jx.globalAlpha = 1;
    jx.fillStyle = bg;
    jx.fillRect(0, 0, W, H);
    // drifting sparkles
    for (let i = 0; i < 40; i++) {
      const px = (i * 197 + jt * (12 + (i % 7) * 6)) % W,
        py = (i * 83) % H,
        a = 0.25 + 0.25 * Math.sin(jt * 2 + i);
      jx.fillStyle = `rgba(246,194,122,${a})`;
      jx.fillRect(px, py, 3, 3);
    }
    const fade = Math.min(1, t / 0.5, (cyc - t) / 0.5);
    jx.globalAlpha = fade;
    if (t < 9) {
      // signature written left to right, then a flourish and a shimmer
      jx.font = '210px "Great Vibes", cursive';
      jx.textBaseline = 'alphabetic';
      const tw = jx.measureText(SIGNATURE).width,
        left = (W - tw) / 2,
        base = H * 0.62;
      const p = ease(Math.min(1, Math.max(0, (t - 0.3) / 2.6)));
      jx.save();
      jx.beginPath();
      jx.rect(0, 0, left + p * (tw + 30), H);
      jx.clip();
      jx.shadowColor = 'rgba(246,194,122,.9)';
      jx.shadowBlur = 28;
      jx.fillStyle = '#fff7ea';
      jx.fillText(SIGNATURE, left, base);
      jx.restore();
      if (p > 0 && p < 1) {
        const g = jx.createRadialGradient(
          left + p * tw,
          base - 50,
          0,
          left + p * tw,
          base - 50,
          34,
        );
        g.addColorStop(0, 'rgba(255,255,255,1)');
        g.addColorStop(0.3, 'rgba(246,194,122,.8)');
        g.addColorStop(1, 'rgba(246,194,122,0)');
        jx.fillStyle = g;
        jx.fillRect(left + p * tw - 40, base - 90, 80, 80);
      }
      const q = ease(Math.min(1, Math.max(0, (t - 2.8) / 1.1)));
      if (q > 0) {
        jx.save();
        jx.strokeStyle = '#f6c27a';
        jx.lineWidth = 5;
        jx.lineCap = 'round';
        jx.shadowColor = 'rgba(246,194,122,.9)';
        jx.shadowBlur = 16;
        jx.setLineDash([900 * q, 900]);
        jx.beginPath();
        jx.moveTo(left + 10, base + 38);
        jx.bezierCurveTo(
          left + tw * 0.35,
          base + 70,
          left + tw * 0.7,
          base + 10,
          left + tw + 40,
          base + 30,
        );
        jx.stroke();
        jx.restore();
      }
      if (t > 4) {
        const sx = ((t - 4) / 1.6) * (W + 400) - 200;
        const sh = jx.createLinearGradient(sx - 120, 0, sx + 120, 0);
        sh.addColorStop(0, 'rgba(255,255,255,0)');
        sh.addColorStop(0.5, 'rgba(255,255,255,.85)');
        sh.addColorStop(1, 'rgba(255,255,255,0)');
        jx.save();
        jx.font = '210px "Great Vibes", cursive';
        jx.fillStyle = sh;
        jx.fillText(SIGNATURE, left, base);
        jx.restore();
      }
      jx.font = '600 30px "Space Grotesk", sans-serif';
      jx.textAlign = 'center';
      jx.fillStyle = `rgba(200,212,235,${Math.min(1, Math.max(0, (t - 3.4) / 0.8))})`;
      jx.fillText('WELCOME TO ' + VENUE, W / 2, H * 0.86);
      jx.textAlign = 'left';
    } else {
      // venue card, personal to the seat when you're sitting in one
      const k = ease(Math.min(1, (t - 9) / 0.8));
      jx.textAlign = 'center';
      jx.font = '700 96px "Space Grotesk", sans-serif';
      jx.fillStyle = '#ffffff';
      jx.fillText('NORTHLIGHT', W / 2, H * 0.36 + (1 - k) * 40);
      jx.font = '600 46px "Space Grotesk", sans-serif';
      jx.fillStyle = '#f6c27a';
      let line = 'FIND YOUR SEAT';
      if (mode === 'seat' && selSeat >= 0) {
        const st = seats[selSeat];
        line = sections[st.sec].tag + ' · ROW ' + st.row + ' · SEAT ' + st.num;
      } else if (mode === 'section' && selSec >= 0) line = sections[selSec].label.toUpperCase();
      jx.fillText(line, W / 2, H * 0.55 + (1 - k) * 40);
      jx.font = '500 32px Inter, sans-serif';
      jx.fillStyle = '#b8c4da';
      jx.fillText(
        mode === 'seat' ? 'ENJOY THE VIEW' : 'PICK A SECTION TO STEP INSIDE',
        W / 2,
        H * 0.68,
      );
      // ticker
      jx.fillStyle = 'rgba(246,194,122,.15)';
      jx.fillRect(0, H - 78, W, 54);
      jx.font = '600 30px "Space Grotesk", sans-serif';
      jx.fillStyle = '#f6c27a';
      jx.textAlign = 'left';
      const msg =
        'COURTSIDE FROM $1,450   ◆   PREMIER SUITES FROM $480   ◆   LOWER BOWL FROM $240   ◆   UPPER LEVEL FROM $65   ◆   ';
      const mw = jx.measureText(msg).width,
        off = -((jt * 140) % mw);
      jx.fillText(msg + msg, off, H - 41);
    }
    jx.globalAlpha = 1;
    jx.textAlign = 'left';
    jx.drawImage(led, 0, 0);
    jTex.needsUpdate = true;
  }

  /* ---------- tiers ---------- */
  const TIERS = [
    {
      key: 'lower',
      name: 'Lower bowl',
      start: 101,
      n: 24,
      rows: 14,
      a0: 17.6,
      b0: 11.6,
      h0: 0.55,
      dr: 0.92,
      dh: 0.42,
      gap: 0.62,
      price: '$240',
      color: 0x2f74d6,
      lit: 0x86bdff,
    },
    {
      key: 'suite',
      name: 'Premier suites',
      start: 1,
      n: 24,
      rows: 2,
      a0: 31.7,
      b0: 25.7,
      h0: 7.4,
      dr: 1.35,
      dh: 0.3,
      gap: 0.95,
      price: '$480',
      color: 0xd59a6a,
      lit: 0xffd6a6,
      scale: 1.25,
    },
    {
      key: 'upper',
      name: 'Upper level',
      start: 201,
      n: 30,
      rows: 18,
      a0: 37.2,
      b0: 31.2,
      h0: 11.9,
      dr: 0.88,
      dh: 0.55,
      gap: 0.62,
      price: '$65',
      color: 0x2f74d6,
      lit: 0x86bdff,
    },
  ];

  // treads, risers, fascia bands
  const tread = new Builder(),
    riser = new Builder();
  for (const T of TIERS) {
    if (T.key === 'suite') continue;
    for (let k = 0; k < T.rows; k++) {
      const a = T.a0 + k * T.dr,
        b = T.b0 + k * T.dr,
        y = T.h0 + k * T.dh - 0.05;
      tread.band(a - T.dr / 2, b - T.dr / 2, y, a + T.dr / 2, b + T.dr / 2, y);
      riser.band(a - T.dr / 2, b - T.dr / 2, y - T.dh, a - T.dr / 2, b - T.dr / 2, y);
    }
  }
  scene.add(new THREE.Mesh(tread.geo(), concrete));
  scene.add(new THREE.Mesh(riser.geo(), riserMat));
  const lastLower = TIERS[0].a0 + (TIERS[0].rows - 0.5) * TIERS[0].dr;
  const bands = [
    { a: 17.05, y1: 0, y2: 1.15, main: 'COURTSIDE', price: '$1,450', rep: 4 },
    { a: 31.0, y1: 6.0, y2: 7.3, main: 'LOWER BOWL', price: '$240', rep: 6 },
    { a: 36.4, y1: 10.4, y2: 11.7, main: 'PREMIER SUITES', price: '$480', rep: 7 },
    { a: 53.2, y1: 21.4, y2: 23.2, main: 'UPPER LEVEL', price: '$65', rep: 9 },
  ];
  for (const B of bands) {
    const g = new Builder().band(B.a, B.a - 6, B.y1, B.a, B.a - 6, B.y2, B.rep).geo();
    scene.add(new THREE.Mesh(g, bandMat(B.main, B.price)));
  }
  // walkway between lower bowl and suites, and suite level slab
  scene.add(
    new THREE.Mesh(
      new Builder().band(lastLower, lastLower - 6, TIERS[0].h0 + 13 * 0.42, 31.0, 25.0, 6.0).geo(),
      riserMat,
    ),
  );
  scene.add(
    new THREE.Mesh(
      new Builder().band(31.0, 25.0, 7.3, 35.2, 29.2, 7.3).geo(),
      new THREE.MeshStandardMaterial({ color: 0xbdb8b0, roughness: 0.8, side: THREE.DoubleSide }),
    ),
  );
  scene.add(
    new THREE.Mesh(new Builder().band(36.4, 30.4, 10.4, 36.4, 30.4, 11.85).geo(), riserMat),
  );

  // suite boxes
  const suiteC = makeCurve(33.4, 27.4);
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x8a3f18,
    emissive: 0x4a1c08,
    emissiveIntensity: 0.8,
    roughness: 0.8,
  });
  const divMat = new THREE.MeshStandardMaterial({
    color: 0xc98a58,
    emissive: 0x3a1a08,
    roughness: 0.7,
  });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x1a1d24, roughness: 0.9 });
  const stripMat = new THREE.MeshBasicMaterial({ color: 0xffe3bf });
  const suiteW = suiteC.L / TIERS[1].n;
  for (let i = 0; i < TIERS[1].n; i++) {
    const p = suiteC.at((i + 0.5) / TIERS[1].n),
      g = new THREE.Group();
    g.position.set(p.x, 7.3, p.z);
    g.rotation.y = Math.atan2(p.nx, p.nz);
    const back = new THREE.Mesh(new THREE.BoxGeometry(suiteW, 3, 0.2), wallMat);
    back.position.set(0, 1.5, -1.9);
    g.add(back);
    for (const sx of [-1, 1]) {
      const d = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3, 3.9), divMat);
      d.position.set((sx * suiteW) / 2, 1.5, 0);
      g.add(d);
    }
    const roof = new THREE.Mesh(new THREE.BoxGeometry(suiteW + 0.3, 0.25, 4.2), roofMat);
    roof.position.set(0, 3.1, 0);
    g.add(roof);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(suiteW * 0.8, 0.06, 0.2), stripMat);
    strip.position.set(0, 2.95, 1.6);
    g.add(strip);
    scene.add(g);
  }

  /* ---------- seats ---------- */
  const seats = []; // {sec,row,num,x,y,z,nx,nz,tier}
  const sections = [];
  TIERS.forEach((T, ti) => {
    const shift = 0.5 / T.n + 0.25;
    const secIds = [];
    for (let s = 0; s < T.n; s++) {
      const num = T.start + s;
      const label = T.key === 'suite' ? 'Suite ' + num : 'Section ' + num;
      const tag = T.key === 'suite' ? 'SUITE ' + num : 'SEC ' + num;
      sections.push({
        id: sections.length,
        num,
        label,
        tag,
        tier: ti,
        seats: [],
        center: null,
        n: null,
      });
      secIds.push(sections.length - 1);
    }
    for (let k = 0; k < T.rows; k++) {
      const a = T.a0 + k * T.dr,
        b = T.b0 + k * T.dr,
        y = T.h0 + k * T.dh;
      const C = makeCurve(a, b),
        seg = C.L / T.n,
        aisle = T.key === 'suite' ? 0.9 : 1.1;
      const count = Math.floor((seg - aisle) / T.gap);
      for (let s = 0; s < T.n; s++) {
        const sec = sections[secIds[s]];
        const u0 = s / T.n + shift,
          span = (count * T.gap) / C.L;
        for (let j = 0; j < count; j++) {
          const u = u0 + (seg / C.L - span) / 2 + ((j + 0.5) * T.gap) / C.L;
          const p = C.at(u);
          const id = seats.length;
          seats.push({
            sec: sec.id,
            row: k + 1,
            num: j + 1,
            x: p.x,
            y,
            z: p.z,
            nx: p.nx,
            nz: p.nz,
            tier: ti,
          });
          sec.seats.push(id);
        }
        if (k === Math.floor(T.rows / 2) || (T.rows === 2 && k === 0)) {
          const p = C.at(u0 + seg / C.L / 2);
          sec.center = new THREE.Vector3(p.x, y, p.z);
          sec.n = new THREE.Vector2(p.nx, p.nz);
        }
      }
    }
  });
  const cushGeo = new THREE.BoxGeometry(0.5, 0.1, 0.44);
  cushGeo.translate(0, 0.44, 0.04);
  const backGeo = new THREE.BoxGeometry(0.5, 0.55, 0.08);
  backGeo.rotateX(-0.14);
  backGeo.translate(0, 0.76, -0.2);
  const cush = new THREE.InstancedMesh(
    cushGeo,
    new THREE.MeshStandardMaterial({ roughness: 0.55 }),
    seats.length,
  );
  const back = new THREE.InstancedMesh(
    backGeo,
    new THREE.MeshStandardMaterial({ color: 0xd8dde6, roughness: 0.55 }),
    seats.length,
  );
  {
    const m = new THREE.Matrix4(),
      q = new THREE.Quaternion(),
      v = new THREE.Vector3(),
      sc = new THREE.Vector3(),
      up = new THREE.Vector3(0, 1, 0);
    seats.forEach((st, i) => {
      q.setFromAxisAngle(up, Math.atan2(st.nx, st.nz));
      const k = TIERS[st.tier].scale || 1;
      sc.set(k, k, k);
      m.compose(v.set(st.x, st.y, st.z), q, sc);
      cush.setMatrixAt(i, m);
      back.setMatrixAt(i, m);
    });
  }
  scene.add(cush, back);
  const COL = TIERS.map((T) => ({
    base: new THREE.Color(T.color),
    lit: new THREE.Color(T.lit),
    dim: new THREE.Color(T.color).multiplyScalar(0.45),
  }));
  const GOLD = new THREE.Color(0xffc34d);

  /* ---------- lights ---------- */
  const hemi = new THREE.HemisphereLight(0xa8b8d8, 0x0b0d12, 0.2);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 0);
  sun.position.set(10, 40, 20);
  scene.add(sun);
  const courtSpot = new THREE.SpotLight(0xfff1dc, 3, 0, 0.5, 0.7, 0);
  courtSpot.position.set(0, 30, 0);
  courtSpot.target.position.set(0, 0, 0);
  scene.add(courtSpot, courtSpot.target);
  const secSpot = new THREE.SpotLight(0xffe2b0, 0, 0, 0.32, 0.55, 0);
  scene.add(secSpot, secSpot.target);

  /* ---------- state ---------- */
  let mode = 'aerial',
    hoverSec = -1,
    selSec = -1,
    hoverSeat = -1,
    selSeat = -1;
  const orbit = { yaw: 0, pitch: 0.95, dist: 105 };
  const look = { yaw0: 0, pitch0: 0, dyaw: 0, dpitch: 0 };
  let tween = null;
  const camPos = new THREE.Vector3(),
    camLook = new THREE.Vector3();
  const UP = new THREE.Vector3(0, 1, 0);

  function desired() {
    const pos = new THREE.Vector3(),
      at = new THREE.Vector3();
    if (mode === 'aerial') {
      at.set(0, 5, 0);
      pos
        .set(
          Math.sin(orbit.yaw) * Math.cos(orbit.pitch),
          Math.sin(orbit.pitch),
          Math.cos(orbit.yaw) * Math.cos(orbit.pitch),
        )
        .multiplyScalar(orbit.dist)
        .add(at);
    } else if (mode === 'section') {
      const S = sections[selSec],
        T = TIERS[S.tier];
      const out = T.key === 'upper' ? 17 : T.key === 'suite' ? 12 : 13,
        rise = T.key === 'upper' ? 4 : T.key === 'suite' ? 1.2 : 5;
      pos.set(S.center.x + S.n.x * out, S.center.y + rise, S.center.z + S.n.y * out);
      at.set(S.center.x, S.center.y + (T.key === 'suite' ? 1.4 : 0.6), S.center.z);
    } else {
      const st = seats[selSeat],
        k = TIERS[st.tier].scale || 1;
      pos.set(st.x + st.nx * 0.02, st.y + 1.15 * k, st.z + st.nz * 0.02);
      const yaw = look.yaw0 + look.dyaw,
        pitch = look.pitch0 + look.dpitch;
      at.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).add(
        pos,
      );
    }
    return { pos, at };
  }
  function startTween() {
    if (reduced) {
      tween = null;
      return;
    }
    tween = { t: 0, fromPos: camPos.clone(), fromLook: camLook.clone() };
  }

  function paint() {
    for (let i = 0; i < seats.length; i++) {
      const st = seats[i],
        C = COL[st.tier];
      let c;
      if (mode === 'aerial') c = st.sec === hoverSec ? C.lit : C.dim;
      else if (mode === 'section') c = st.sec === selSec ? (i === hoverSeat ? GOLD : C.lit) : C.dim;
      else c = C.base;
      cush.setColorAt(i, c);
      back.setColorAt(i, c);
    }
    cush.instanceColor.needsUpdate = true;
    back.instanceColor.needsUpdate = true;
  }
  function aimSpot(secId) {
    if (secId < 0) return;
    const S = sections[secId];
    secSpot.position.set(S.center.x + S.n.x * 10, S.center.y + 28, S.center.z + S.n.y * 10);
    secSpot.target.position.copy(S.center);
    secSpot.angle = TIERS[S.tier].key === 'upper' ? 0.3 : 0.26;
  }

  /* ---------- UI ---------- */
  function crumb(label, fn) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.onclick = fn;
    return b;
  }
  function sep() {
    const s = document.createElement('span');
    s.className = 'sep';
    s.textContent = '›';
    s.setAttribute('aria-hidden', 'true');
    return s;
  }
  function here(t) {
    const s = document.createElement('span');
    s.className = 'here';
    s.textContent = t;
    s.setAttribute('aria-current', 'page');
    return s;
  }
  function ui() {
    crumbsEl.replaceChildren();
    if (mode === 'aerial') crumbsEl.append(here('All sections'));
    else {
      crumbsEl.append(crumb('All sections', toAerial), sep());
      const S = sections[selSec];
      if (mode === 'section') crumbsEl.append(here(S.label));
      else {
        const st = seats[selSeat];
        crumbsEl.append(
          crumb(S.label, () => toSection(selSec)),
          sep(),
          here('Row ' + st.row + ', seat ' + st.num),
        );
      }
    }
    barEl.replaceChildren();
    const info = document.createElement('div');
    info.className = 'info';
    const b = document.createElement('b'),
      sp = document.createElement('span');
    info.append(b, sp);
    const btns = document.createElement('div');
    btns.className = 'btns';
    if (mode === 'aerial') {
      if (hoverSec >= 0) {
        const S = sections[hoverSec],
          T = TIERS[S.tier];
        b.textContent = S.label;
        sp.textContent =
          T.name + ' · from ' + T.price + (touchOnly ? '' : ' · click to look closer');
      } else {
        b.textContent = 'Find your seat';
        sp.textContent = touchOnly
          ? 'Tap a section to step closer. Drag to turn the arena.'
          : 'Hover a section to light it, click to step closer. Drag to turn.';
      }
    } else if (mode === 'section') {
      const S = sections[selSec],
        T = TIERS[S.tier];
      if (hoverSeat >= 0) {
        const st = seats[hoverSeat];
        b.textContent = S.label + ' · Row ' + st.row + ', seat ' + st.num;
        sp.textContent = T.name + ' · ' + T.price + (touchOnly ? '' : ' · click to sit here');
      } else {
        b.textContent = S.label;
        sp.textContent =
          T.name +
          ' · from ' +
          T.price +
          ' · ' +
          (touchOnly ? 'tap' : 'pick') +
          ' a seat to see your view';
      }
      btns.append(crumb('All sections', toAerial));
      btns.lastChild.className = 'btn';
    } else {
      const st = seats[selSeat],
        S = sections[st.sec],
        T = TIERS[S.tier];
      b.textContent = S.label + ' · Row ' + st.row + ', seat ' + st.num;
      sp.textContent = T.name + ' · ' + T.price + ' · drag to look around';
      const o = crumb('Other seats', () => toSection(selSec));
      o.className = 'btn';
      const a = crumb('All sections', toAerial);
      a.className = 'btn';
      const h = crumb('Hold seat', () => {
        h.textContent = 'Held (demo)';
        h.disabled = true;
      });
      h.className = 'btn cta';
      btns.append(o, a, h);
    }
    barEl.append(info, btns);
  }
  function toAerial() {
    mode = 'aerial';
    hoverSec = -1;
    hoverSeat = -1;
    startTween();
    paint();
    ui();
    jumpEl.value = '';
  }
  function toSection(id) {
    mode = 'section';
    selSec = id;
    hoverSeat = -1;
    hoverSec = -1;
    aimSpot(id);
    startTween();
    paint();
    ui();
    jumpEl.value = String(id);
  }
  function toSeat(i) {
    mode = 'seat';
    selSeat = i;
    hoverSeat = -1;
    const st = seats[i],
      k = TIERS[st.tier].scale || 1;
    const dx = -st.x,
      dy = 1.2 - (st.y + 1.15 * k),
      dz = -st.z;
    look.yaw0 = Math.atan2(dx, dz);
    look.pitch0 = Math.atan2(dy, Math.hypot(dx, dz));
    look.dyaw = 0;
    look.dpitch = 0;
    startTween();
    paint();
    ui();
  }
  // section list
  TIERS.forEach((T, ti) => {
    const og = document.createElement('optgroup');
    og.label = T.name;
    sections
      .filter((S) => S.tier === ti)
      .forEach((S) => {
        const o = document.createElement('option');
        o.value = S.id;
        o.textContent = S.label;
        og.append(o);
      });
    jumpEl.append(og);
  });
  jumpEl.addEventListener('change', () => {
    if (jumpEl.value === '') toAerial();
    else toSection(+jumpEl.value);
  });

  /* ---------- pointer ---------- */
  const ray = new THREE.Raycaster(),
    ndc = new THREE.Vector2();
  function pick(cx, cy) {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects([cush, back], false)[0];
    return hit ? hit.instanceId : -1;
  }
  let down = null,
    pending = null;
  stage.addEventListener('pointerdown', (e) => {
    down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: false };
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', (e) => {
    if (down) {
      const dx = e.clientX - down.lx,
        dy = e.clientY - down.ly;
      down.lx = e.clientX;
      down.ly = e.clientY;
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) down.moved = true;
      if (down.moved) {
        if (mode === 'aerial') {
          orbit.yaw -= dx * 0.005;
          orbit.pitch = Math.min(1.4, Math.max(0.4, orbit.pitch + dy * 0.004));
        } else if (mode === 'seat') {
          look.dyaw = Math.max(-1.7, Math.min(1.7, look.dyaw + dx * 0.004));
          look.dpitch = Math.max(-0.8, Math.min(0.6, look.dpitch + dy * 0.003));
        }
      }
      return;
    }
    if (e.pointerType === 'mouse') pending = { x: e.clientX, y: e.clientY };
  });
  stage.addEventListener('pointerup', (e) => {
    const d = down;
    down = null;
    if (!d || d.moved || tween) return;
    const id = pick(e.clientX, e.clientY);
    if (mode === 'aerial') {
      if (id >= 0) toSection(seats[id].sec);
    } else if (mode === 'section') {
      if (id >= 0) {
        if (seats[id].sec === selSec) toSeat(id);
        else toSection(seats[id].sec);
      }
    }
  });
  stage.addEventListener('pointerleave', () => {
    if (mode === 'aerial' && hoverSec >= 0) {
      hoverSec = -1;
      paint();
      ui();
    }
    if (mode === 'section' && hoverSeat >= 0) {
      hoverSeat = -1;
      paint();
      ui();
    }
  });
  stage.addEventListener(
    'wheel',
    (e) => {
      if (mode !== 'aerial') return;
      e.preventDefault();
      orbit.dist = Math.min(160, Math.max(55, orbit.dist * (1 + e.deltaY * 0.001)));
    },
    { passive: false },
  );
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (mode === 'seat') toSection(selSec);
      else if (mode === 'section') toAerial();
    }
  });
  function hover() {
    if (!pending || tween) return;
    const id = pick(pending.x, pending.y);
    pending = null;
    if (mode === 'aerial') {
      const s = id >= 0 ? seats[id].sec : -1;
      if (s !== hoverSec) {
        hoverSec = s;
        aimSpot(s);
        paint();
        ui();
      }
      stage.classList.toggle('pointing', s >= 0);
    } else if (mode === 'section') {
      const s = id >= 0 && seats[id].sec === selSec ? id : -1;
      if (s !== hoverSeat) {
        hoverSeat = s;
        paint();
        ui();
      }
      stage.classList.toggle('pointing', id >= 0);
    } else stage.classList.remove('pointing');
  }

  /* ---------- loop ---------- */
  function resize() {
    const w = stage.clientWidth,
      h = stage.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.9 ? 62 : 50;
    if (w / h < 0.9 && mode === 'aerial') orbit.dist = Math.max(orbit.dist, 150);
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(stage);
  resize();
  const lerp = (c, t, k) => c + (t - c) * k;
  const tmp = new THREE.Vector3();
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    hover();
    const D = desired();
    if (tween) {
      tween.t = Math.min(1, tween.t + dt / 1.5);
      const e = tween.t < 0.5 ? 4 * tween.t ** 3 : 1 - (-2 * tween.t + 2) ** 3 / 2;
      camPos.lerpVectors(tween.fromPos, D.pos, e);
      camLook.lerpVectors(tween.fromLook, D.at, e);
      if (tween.t >= 1) tween = null;
    } else {
      camPos.copy(D.pos);
      camLook.copy(D.at);
    }
    camera.position.copy(camPos);
    camera.lookAt(camLook);
    // lighting: night for the map, house lights for the seat view
    const house = mode === 'seat',
      k = 1 - Math.pow(0.02, dt);
    hemi.intensity = lerp(hemi.intensity, house ? 1.25 : mode === 'section' ? 0.32 : 0.2, k);
    sun.intensity = lerp(sun.intensity, house ? 1.6 : 0, k);
    const spotOn = (mode === 'aerial' && hoverSec >= 0) || mode === 'section';
    secSpot.intensity = lerp(secSpot.intensity, spotOn ? 9 : 0, k * 1.5);
    const bandV = lerp(bandMats[0].color.r, house ? 1 : 0.47, k);
    for (const m of bandMats) m.color.setScalar(bandV);
    jumbo(dt);
    const near = mode === 'seat' ? 0.05 : 0.6;
    if (camera.near !== near) {
      camera.near = near;
      camera.updateProjectionMatrix();
    }
    // floating tag
    let tagText = '',
      tagAt = null;
    if (mode === 'aerial' && hoverSec >= 0) {
      tagText = sections[hoverSec].tag;
      tagAt = sections[hoverSec].center;
    } else if (mode === 'section' && hoverSeat >= 0) {
      const st = seats[hoverSeat];
      tagText = 'ROW ' + st.row + ' · SEAT ' + st.num;
      tagAt = tmp.set(st.x, st.y + 1.1, st.z);
    }
    if (tagAt && !tween) {
      const v = tagAt.clone().project(camera);
      tagEl.hidden = false;
      tagEl.textContent = tagText;
      tagEl.style.left = ((v.x + 1) / 2) * stage.clientWidth + 'px';
      tagEl.style.top = ((1 - v.y) / 2) * stage.clientHeight + 'px';
    } else tagEl.hidden = true;
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  // start high above, then settle into the aerial view
  camPos.set(0, 170, 60);
  camLook.set(0, 0, 0);
  paint();
  ui();
  startTween();
  document.getElementById('loading').remove();
  requestAnimationFrame(frame);
}
