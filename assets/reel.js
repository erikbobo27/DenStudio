/* Den Studio hero: the light-sensing cells of the retina.
   One long, slow shot. A small set of retinal ganglion cells contain melanopsin, a pigment that measures
   ambient light and reports it to the brain's master clock. The longer the visitor watches, the brighter and
   cooler the light becomes, like a sunrise: the photoreceptor mosaic wakes up, the melanopsin cells glow,
   and signals travel out along their axons toward the body clock. Drawn in code, no video files. */
(() => {
  const cv = document.getElementById("field"); if (!cv) return;
  const x = cv.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const RAMP = 50;        // seconds of watching from night to full daylight
  let W = 0, H = 0, dpr = 1, visible = true, running = false, watched = 0, last = 0, layer = null, cells = [], signals = [];

  let seed = 77; const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const mk = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };
  const kel = u => { const a = [255, 156, 74], b = [255, 226, 184], c = [207, 227, 255], m = u < .5 ? [a, b, u * 2] : [b, c, (u - .5) * 2]; return m[0].map((v, i) => Math.round(v + (m[1][i] - v) * m[2])); };
  const smooth = t => t * t * (3 - 2 * t);

  /* static layer: the photoreceptor mosaic plus the melanopsin cells' dendrites, slightly larger than the
     screen so the slow push-in never shows an edge */
  function build() {
    seed = 77;
    const w = Math.ceil(W * 1.3), h = Math.ceil(H * 1.3), c = mk(w, h), g = c.getContext("2d");
    g.fillStyle = "#05070a"; g.fillRect(0, 0, w, h);
    const s = Math.max(w, h) / 78;
    for (let j = 0; j * s * .87 < h + s; j++) for (let i = 0; i * s < w + s; i++) {
      const px = (i + (j % 2) * .5) * s + (rnd() - .5) * s * .22, py = j * s * .87 + (rnd() - .5) * s * .15;
      const cone = rnd() < .14, r = s * (cone ? .44 : .3 + rnd() * .08), v = cone ? 70 : 38 + rnd() * 26;
      const grd = g.createRadialGradient(px - r * .3, py - r * .3, 0, px, py, r);
      grd.addColorStop(0, `rgba(${v + 40},${v + 48},${v + 60},.95)`); grd.addColorStop(1, `rgba(${v * .5},${v * .55},${v * .65},.9)`);
      g.fillStyle = grd; g.beginPath(); g.arc(px, py, r, 0, 6.283); g.fill();
    }
    // soften the mosaic a touch so it reads as tissue, not a grid
    const soft = mk(w, h), sg = soft.getContext("2d"); sg.filter = "blur(1.2px)"; sg.drawImage(c, 0, 0);
    g.globalAlpha = .6; g.drawImage(soft, 0, 0); g.globalAlpha = 1;

    cells = [];
    const n = Math.max(5, Math.round(w / 260));
    for (let k = 0; k < n; k++) {
      const cx = w * (.42 + rnd() * .55), cy = h * (.12 + rnd() * .76), den = [];
      for (let a = 0; a < 5 + (rnd() * 3 | 0); a++) {
        let qx = cx, qy = cy, ang = rnd() * 6.283; const p = [[qx, qy]];
        for (let j = 0; j < 22; j++) { ang += (rnd() - .5) * .45; qx += Math.cos(ang) * s * .85; qy += Math.sin(ang) * s * .85; p.push([qx, qy]); }
        den.push(p);
      }
      // the axon heads left, toward the optic nerve and the brain's clock
      let ax = cx, ay = cy; const axon = [[ax, ay]];
      for (let j = 0; j < 80 && ax > -40; j++) { ax -= s * 1.1; ay += Math.sin(j * .18 + k) * s * .35 + (h * .5 - ay) * .015; axon.push([ax, ay]); }
      cells.push({ cx, cy, den, axon, ph: rnd() * 6.283 });
    }
    layer = c;
  }

  const along = (p, u) => { const f = u * (p.length - 1), i = Math.min(p.length - 2, f | 0), k = f - i; return [p[i][0] + (p[i + 1][0] - p[i][0]) * k, p[i][1] + (p[i + 1][1] - p[i][1]) * k]; };

  function frame(now) {
    const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now;
    if (!reduce) watched += dt;
    const I = reduce ? .75 : smooth(Math.min(1, watched / RAMP)), s = now / 1000;
    const [r, g, b] = kel(I), lw = layer.width, lh = layer.height;
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.fillStyle = "#07090A"; x.fillRect(0, 0, W, H);

    // slow push-in over the whole ramp, with a faint drift
    const z = 1 + I * .16;
    x.save(); x.translate(W / 2, H / 2); x.scale(z, z);
    x.translate(-lw / 2 + Math.sin(s * .05) * W * .01, -lh / 2 + Math.cos(s * .04) * H * .01);

    // the mosaic wakes up as light rises
    x.globalAlpha = .28 + I * .72; x.drawImage(layer, 0, 0); x.globalAlpha = 1;
    // the light itself: a pool that widens, brightens and cools
    const wideL = W > 980, lx = lw * (wideL ? .72 : .5), ly = lh * (wideL ? .45 : .7), LR = Math.max(lw, lh) * (.25 + I * .55);
    x.globalCompositeOperation = "soft-light";
    let pool = x.createRadialGradient(lx, ly, 0, lx, ly, LR); pool.addColorStop(0, `rgba(${r},${g},${b},${.35 + I * .6})`); pool.addColorStop(1, `rgba(${r},${g},${b},0)`);
    x.fillStyle = pool; x.fillRect(0, 0, lw, lh);
    x.globalCompositeOperation = "screen";
    pool = x.createRadialGradient(lx, ly, 0, lx, ly, LR * .8); pool.addColorStop(0, `rgba(${r},${g},${b},${.04 + I * .2})`); pool.addColorStop(1, `rgba(${r},${g},${b},0)`);
    x.fillStyle = pool; x.fillRect(0, 0, lw, lh);
    x.globalCompositeOperation = "source-over";

    // melanopsin cells: dendrites and axons brighten with the light
    x.lineCap = "round"; x.lineJoin = "round";
    for (const c of cells) {
      const glow = I * (.75 + .25 * Math.sin(s * 1.3 + c.ph));
      x.strokeStyle = `rgba(${200 + I * 30},${215 + I * 20},${235},${.18 + glow * .55})`; x.lineWidth = 1.5;
      for (const p of c.den) { x.beginPath(); p.forEach(([a, bb], i) => i ? x.lineTo(a, bb) : x.moveTo(a, bb)); x.stroke(); }
      x.strokeStyle = `rgba(${r},${g},${b},${.08 + glow * .35})`; x.lineWidth = 2;
      x.beginPath(); c.axon.forEach(([a, bb], i) => i ? x.lineTo(a, bb) : x.moveTo(a, bb)); x.stroke();
      const R = 16 + glow * 46, soma = x.createRadialGradient(c.cx, c.cy, 0, c.cx, c.cy, R);
      soma.addColorStop(0, `rgba(${r},${g},${b},${.25 + glow * .75})`); soma.addColorStop(1, `rgba(${r},${g},${b},0)`);
      x.fillStyle = soma; x.beginPath(); x.arc(c.cx, c.cy, R, 0, 6.283); x.fill();
      x.fillStyle = `rgba(240,246,255,${.35 + glow * .6})`; x.beginPath(); x.arc(c.cx, c.cy, 3.5, 0, 6.283); x.fill();
    }
    // signals: more of them, and faster, as the light grows; they run in along dendrites and out along the axon
    if (!reduce) {
      const want = Math.round(4 + I * 70);
      while (signals.length < want) { const c = cells[(Math.random() * cells.length) | 0]; signals.push({ c, d: c.den[(Math.random() * c.den.length) | 0], u: 0, stage: 0, v: .25 + Math.random() * .3 }); }
      for (let i = signals.length - 1; i >= 0; i--) {
        const p = signals[i]; p.u += dt * p.v * (.6 + I * 1.4);
        if (p.u >= 1) { if (p.stage === 0) { p.stage = 1; p.u = 0; p.v *= .55; } else { signals.splice(i, 1); continue; } }
        const [px, py] = p.stage === 0 ? along(p.d, 1 - p.u) : along(p.c.axon, p.u), rad = 7 + I * 6;
        const halo = x.createRadialGradient(px, py, 0, px, py, rad); halo.addColorStop(0, `rgba(${r},${g},${b},${.35 + I * .55})`); halo.addColorStop(1, `rgba(${r},${g},${b},0)`);
        x.fillStyle = halo; x.beginPath(); x.arc(px, py, rad, 0, 6.283); x.fill();
      }
      if (signals.length > want + 10) signals.length = want + 10;
    }
    x.restore();

    // blend into the page: dark toward the headline, and fading into the sections above and below
    const wide = W > 980;
    const side = wide ? x.createLinearGradient(0, 0, W * .74, 0) : x.createLinearGradient(0, 0, 0, H * .62);
    side.addColorStop(0, "rgba(7,9,10,.95)"); side.addColorStop(.55, "rgba(7,9,10,.85)"); side.addColorStop(.85, "rgba(7,9,10,.3)"); side.addColorStop(1, "rgba(7,9,10,0)");
    x.fillStyle = side; x.fillRect(0, 0, wide ? W * .74 : W, wide ? H : H * .62);
    const top = x.createLinearGradient(0, 0, 0, H * .22); top.addColorStop(0, "rgba(7,9,10,1)"); top.addColorStop(1, "rgba(7,9,10,0)");
    x.fillStyle = top; x.fillRect(0, 0, W, H * .22);
    const b0 = wide ? .62 : .84, bot = x.createLinearGradient(0, H * b0, 0, H); bot.addColorStop(0, "rgba(7,9,10,0)"); bot.addColorStop(1, "rgba(7,9,10,1)");
    x.fillStyle = bot; x.fillRect(0, H * b0, W, H * (1 - b0) + 1);

    // a quiet readout of what the cells are sensing
    const lux = Math.round(Math.pow(10, .7 + I * 3.3)), K = Math.round(1800 + I * 4700);
    x.font = '500 11px "IBM Plex Mono", monospace'; x.textAlign = "right";
    const rx = W - Math.max(24, (W - 1240) / 2 + 24), ry = wide ? H * .78 : H - 110;
    x.fillStyle = "#9FBFAE"; x.fillText("RETINA · MELANOPSIN CELLS", rx, ry);
    x.fillStyle = `rgba(${r},${g},${b},.95)`; x.fillText(`${lux.toLocaleString("en-US")} LUX   ${K} K`, rx, ry + 20);
    x.fillStyle = "rgba(200,210,206,.7)"; x.font = '400 12px Inter, system-ui, sans-serif'; x.fillText("The light sensors that set your body clock", rx, ry + 40);
    x.textAlign = "left";

    if (!reduce && visible) requestAnimationFrame(frame); else { running = false; last = 0; }
  }

  function size() {
    dpr = Math.min(1.5, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; build(); signals = [];
  }
  const start = () => { if (!running) { running = true; last = 0; requestAnimationFrame(frame); } };
  size(); start();
  addEventListener("resize", () => { size(); start(); });
  // the light only grows while the hero is on screen
  if ("IntersectionObserver" in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) start(); }).observe(cv);
})();
