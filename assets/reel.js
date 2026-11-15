/* PhilaBio hero reel: a fast-cut sequence of micrographs where plant biology, human biology and light meet.
   Every frame is drawn in code (no video files): leaf stomata breathing, a neuron firing, chloroplasts streaming,
   a water droplet on a leaf, fungal hyphae growing between roots, and the light-sensing cells of the retina
   that set the body clock. Each shot gets a slow push-in, shallow depth of field, grain and a microscope HUD. */
(() => {
  const cv = document.getElementById("field"); if (!cv) return;
  const x = cv.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SHOT = 2.9, CUT = .22;
  let W = 0, H = 0, dpr = 1, visible = true, running = false, t0 = performance.now();

  /* ---------- helpers ---------- */
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const mk = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };
  const blurCopy = (src, px) => { const c = mk(src.width, src.height), g = c.getContext("2d"); g.filter = `blur(${px}px)`; g.drawImage(src, 0, 0); return c; };
  /* depth of field: sharp in a soft oval, falling off to a blurred copy */
  function dof(sharp, px, cx = .55, cy = .5, r = .42) {
    const out = mk(sharp.width, sharp.height), g = out.getContext("2d");
    g.drawImage(blurCopy(sharp, px), 0, 0);
    const m = mk(sharp.width, sharp.height), mg = m.getContext("2d");
    mg.drawImage(sharp, 0, 0); mg.globalCompositeOperation = "destination-in";
    const rr = Math.max(sharp.width, sharp.height) * r, grd = mg.createRadialGradient(sharp.width * cx, sharp.height * cy, rr * .35, sharp.width * cx, sharp.height * cy, rr);
    grd.addColorStop(0, "#000"); grd.addColorStop(1, "rgba(0,0,0,0)"); mg.fillStyle = grd; mg.fillRect(0, 0, m.width, m.height);
    g.drawImage(m, 0, 0); return out;
  }
  const kel = u => { const a = [255, 156, 74], b = [255, 226, 184], c = [207, 227, 255], m = u < .5 ? [a, b, u * 2] : [b, c, (u - .5) * 2]; return m[0].map((v, i) => Math.round(v + (m[1][i] - v) * m[2])); };
  const ease = t => 1 - Math.pow(1 - t, 3);

  /* ---------- shots ---------- */
  // Each shot: build(w, h) prepares static layers once; draw(g, w, h, t, s) paints a frame (t = 0..1 through the shot).
  const SHOTS = [
    { mag: "×400", name: "Leaf epidermis · stomata", note: "How a leaf breathes", bar: "20 µm",
      build(w, h) {
        seed = 21; const c = mk(w, h), g = c.getContext("2d");
        g.fillStyle = "#16201a"; g.fillRect(0, 0, w, h);
        // jigsaw pavement cells on a jittered grid
        const sz = Math.max(w, h) / 11, pts = [];
        for (let j = -1; j < h / sz + 2; j++) for (let i = -1; i < w / sz + 2; i++) pts.push([(i + (j % 2) * .5 + (rnd() - .5) * .5) * sz, (j * .87 + (rnd() - .5) * .45) * sz]);
        for (const [px, py] of pts) {
          const r = sz * (.5 + rnd() * .12), n = 7, ph = rnd() * 6;
          const tone = 34 + rnd() * 18, grd = g.createRadialGradient(px, py, 0, px, py, r);
          grd.addColorStop(0, `rgb(${tone + 30},${tone + 62},${tone + 36})`); grd.addColorStop(1, `rgb(${tone + 8},${tone + 30},${tone + 14})`);
          g.fillStyle = grd; g.strokeStyle = "rgba(200,232,190,.55)"; g.lineWidth = Math.max(1.2, sz * .035);
          g.beginPath();
          for (let k = 0; k <= 60; k++) { const a = k / 60 * 6.283, rr = r * (1 + .13 * Math.sin(a * n + ph) + .05 * Math.sin(a * 3 + ph * 2)); g[k ? "lineTo" : "moveTo"](px + Math.cos(a) * rr, py + Math.sin(a) * rr * .9); }
          g.closePath(); g.fill(); g.stroke();
        }
        this.st = []; for (let k = 0; k < 5; k++) this.st.push([w * (.38 + rnd() * .55), h * (.15 + rnd() * .7), rnd() * 3.14, sz * (.42 + rnd() * .12), rnd() * 6]);
        return dof(c, 5, .66, .5, .45);
      },
      draw(g, w, h, t, s) {
        for (const [px, py, a, L, ph] of this.st) {
          const open = .35 + .65 * (Math.sin(s * 2.4 + ph) * .5 + .5);
          g.save(); g.translate(px, py); g.rotate(a);
          g.fillStyle = "rgba(10,14,11,.9)"; g.beginPath(); g.ellipse(0, 0, L * .55, L * .12 * open + 1, 0, 0, 6.283); g.fill();
          for (const sgn of [-1, 1]) {
            const grd = g.createLinearGradient(0, sgn * L * .1, 0, sgn * L * .42);
            grd.addColorStop(0, "rgba(120,186,104,.95)"); grd.addColorStop(1, "rgba(60,112,58,.95)");
            g.fillStyle = grd; g.beginPath(); g.ellipse(0, sgn * (L * .2 + L * .1 * open), L * .62, L * .2, 0, 0, 6.283); g.fill();
            g.fillStyle = "rgba(170,230,140,.5)"; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc((k - 2) * L * .2, sgn * (L * .22 + L * .1 * open), L * .045, 0, 6.283); g.fill(); }
          }
          g.restore();
        }
      } },
    { mag: "×600", name: "Neuron · fluorescence", note: "Electrical signals in the brain", bar: "50 µm",
      build(w, h) {
        seed = 5; const c = mk(w, h), g = c.getContext("2d");
        g.fillStyle = "#04070a"; g.fillRect(0, 0, w, h);
        // out-of-focus neighbours
        const far = mk(w, h), fg = far.getContext("2d");
        for (let k = 0; k < 9; k++) this.tree(fg, w * rnd(), h * rnd(), Math.min(w, h) * (.18 + rnd() * .12), "rgba(90,150,200,.35)", 4);
        g.drawImage(blurCopy(far, 9), 0, 0);
        this.segs = []; const cx = w * .64, cy = h * .52;
        this.tree(g, cx, cy, Math.min(w, h) * .3, null, 6, this.segs);
        this.cx = cx; this.cy = cy; return c;
      },
      tree(g, cx, cy, R, col, depth, out) {
        const go = (x0, y0, a, len, d) => {
          const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len;
          if (out) out.push([x0, y0, x1, y1, d]);
          g.strokeStyle = col || `rgba(140,205,255,${.9 - d * .1})`; g.lineWidth = Math.max(.7, 4 - d * .6); g.lineCap = "round";
          if (!col) { g.shadowColor = "rgba(120,200,255,.9)"; g.shadowBlur = 10; }
          g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + (rnd() - .5) * len * .3, (y0 + y1) / 2 + (rnd() - .5) * len * .3, x1, y1); g.stroke();
          g.shadowBlur = 0;
          if (!col && d > 2) { g.fillStyle = "rgba(200,235,255,.7)"; for (let k = 0; k < 3; k++) { const u = rnd(); g.beginPath(); g.arc(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, 1.3, 0, 6.283); g.fill(); } }
          if (d < depth) { const k = rnd() < .75 ? 2 : 1; for (let j = 0; j < k; j++) go(x1, y1, a + (k === 1 ? 0 : (j - .5) * (.6 + rnd() * .5)) + (rnd() - .5) * .3, len * (.68 + rnd() * .14), d + 1); }
        };
        const n = 7; for (let j = 0; j < n; j++) go(cx, cy, j / n * 6.283 + rnd() * .5, R * (j === 0 ? .55 : .3), 0);
        const grd = g.createRadialGradient(cx, cy, 0, cx, cy, R * .12);
        grd.addColorStop(0, col ? col : "rgba(235,248,255,1)"); grd.addColorStop(1, col ? "rgba(0,0,0,0)" : "rgba(120,200,255,.2)");
        g.fillStyle = grd; g.beginPath(); g.arc(cx, cy, R * .12, 0, 6.283); g.fill();
      },
      draw(g, w, h, t, s) {
        // action potentials travelling out along dendrites
        const segs = this.segs;
        for (let k = 0; k < 26; k++) {
          const seg = segs[(k * 37 + Math.floor(s * 3)) % segs.length], u = (s * 1.6 + k * .23) % 1;
          const px = seg[0] + (seg[2] - seg[0]) * u, py = seg[1] + (seg[3] - seg[1]) * u, [r, gg, b] = kel(.5 + (k % 5) * .1);
          const grd = g.createRadialGradient(px, py, 0, px, py, 12); grd.addColorStop(0, `rgba(${r},${gg},${b},.85)`); grd.addColorStop(1, `rgba(${r},${gg},${b},0)`);
          g.fillStyle = grd; g.beginPath(); g.arc(px, py, 12, 0, 6.283); g.fill();
        }
        const beat = Math.pow(Math.sin(s * 3) * .5 + .5, 6);
        const grd = g.createRadialGradient(this.cx, this.cy, 0, this.cx, this.cy, 90);
        grd.addColorStop(0, `rgba(255,226,184,${.15 + beat * .5})`); grd.addColorStop(1, "rgba(255,226,184,0)");
        g.fillStyle = grd; g.beginPath(); g.arc(this.cx, this.cy, 90, 0, 6.283); g.fill();
      } },
    { mag: "×1000", name: "Chloroplasts · streaming", note: "Turning light into energy", bar: "10 µm",
      build(w, h) {
        seed = 9; const c = mk(w, h), g = c.getContext("2d");
        const bg = g.createLinearGradient(0, 0, w, h); bg.addColorStop(0, "#1d2a12"); bg.addColorStop(1, "#2b3417"); g.fillStyle = bg; g.fillRect(0, 0, w, h);
        const cw = Math.max(w, h) / 4.2, ch = cw * .42; this.cells = [];
        for (let j = -1; j * ch < h + ch; j++) { const off = (j % 2) * cw * .45; for (let i = -1; i * cw < w + cw; i++) {
          const cx0 = i * cw + off, cy0 = j * ch; this.cells.push([cx0 + 6, cy0 + 6, cw - 12, ch - 12]);
          g.fillStyle = "rgba(150,170,90,.22)"; g.strokeStyle = "rgba(225,240,170,.55)"; g.lineWidth = 3;
          g.beginPath(); g.roundRect(cx0 + 6, cy0 + 6, cw - 12, ch - 12, ch * .3); g.fill(); g.stroke();
        } }
        return dof(c, 4, .6, .5, .5);
      },
      draw(g, w, h, t, s) {
        for (let ci = 0; ci < this.cells.length; ci++) {
          const [x0, y0, cw, ch] = this.cells[ci], per = 2 * (cw + ch) - ch * 1.6, n = 15;
          for (let k = 0; k < n; k++) {
            let d = ((k / n) + s * .05 * (ci % 2 ? 1 : -1) + ci * .13) % 1; if (d < 0) d += 1; d *= per;
            const inset = ch * .17, iw = cw - inset * 2, ih = ch - inset * 2; let px, py;
            if (d < iw) { px = x0 + inset + d; py = y0 + inset; } else if ((d -= iw) < ih) { px = x0 + cw - inset; py = y0 + inset + d; }
            else if ((d -= ih) < iw) { px = x0 + cw - inset - d; py = y0 + ch - inset; } else { d -= iw; px = x0 + inset; py = y0 + ch - inset - Math.min(d, ih); }
            const grd = g.createRadialGradient(px - 2, py - 2, 0, px, py, ch * .11);
            grd.addColorStop(0, "rgba(170,225,90,.95)"); grd.addColorStop(1, "rgba(60,120,30,.9)");
            g.fillStyle = grd; g.beginPath(); g.ellipse(px, py, ch * .11, ch * .075, (k + ci) % 3, 0, 6.283); g.fill();
          }
        }
      } },
    { mag: "×40", name: "Water droplet · leaf surface", note: "Transpiration and humidity", bar: "1 mm",
      build(w, h) {
        seed = 31; const c = mk(w, h), g = c.getContext("2d");
        const bg = g.createLinearGradient(0, 0, w, h); bg.addColorStop(0, "#1e3a22"); bg.addColorStop(1, "#0d1c10"); g.fillStyle = bg; g.fillRect(0, 0, w, h);
        // midrib and veins
        g.strokeStyle = "rgba(190,230,150,.5)"; g.lineCap = "round";
        const vein = (x0, y0, a, len, wd, d) => { const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len; g.lineWidth = wd; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
          if (d < 4) for (let k = 1; k < 5; k++) { const u = k / 5, bx = x0 + (x1 - x0) * u, by = y0 + (y1 - y0) * u; vein(bx, by, a + (k % 2 ? .9 : -.9) + (rnd() - .5) * .3, len * .35, wd * .55, d + 1); } };
        vein(-w * .1, h * 1.1, -.75, Math.hypot(w, h) * 1.1, 14, 0);
        // fine surface texture
        for (let k = 0; k < 2500; k++) { g.fillStyle = `rgba(${rnd() < .5 ? "200,240,170" : "5,15,8"},${.05 + rnd() * .06})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
        this.bg = c;
        this.drops = [[w * .66, h * .47, Math.min(w, h) * .17], [w * .86, h * .22, Math.min(w, h) * .07], [w * .48, h * .78, Math.min(w, h) * .05], [w * .9, h * .72, Math.min(w, h) * .09]];
        this.bokeh = []; for (let k = 0; k < 16; k++) this.bokeh.push([rnd() * w, rnd() * h, 10 + rnd() * 40, rnd() * 6]);
        return dof(c, 7, .7, .45, .3);
      },
      draw(g, w, h, t, s) {
        for (const [px, py, r] of this.drops) {
          // the droplet acts as a lens: the leaf behind it appears flipped and magnified
          g.save(); g.beginPath(); g.arc(px, py, r, 0, 6.283); g.clip();
          g.translate(px, py); g.scale(-1.5, -1.5); g.drawImage(this.bg, px - r, py - r, r * 2, r * 2, -r, -r, r * 2, r * 2); g.restore();
          const rim = g.createRadialGradient(px, py, r * .6, px, py, r); rim.addColorStop(0, "rgba(0,0,0,0)"); rim.addColorStop(1, "rgba(0,10,4,.55)");
          g.fillStyle = rim; g.beginPath(); g.arc(px, py, r, 0, 6.283); g.fill();
          const hi = g.createRadialGradient(px - r * .35, py - r * .4, 0, px - r * .35, py - r * .4, r * .35); hi.addColorStop(0, "rgba(255,250,235,.95)"); hi.addColorStop(1, "rgba(255,250,235,0)");
          g.fillStyle = hi; g.beginPath(); g.arc(px - r * .35, py - r * .4, r * .35, 0, 6.283); g.fill();
          g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(px + r * .15, py + r * 1.02, r * .8, r * .14, 0, 0, 6.283); g.fill();
        }
        for (const [bx, by, br, ph] of this.bokeh) {
          const [r, gg, b] = kel(.35 + (ph % 1) * .3), a = .08 + .06 * Math.sin(s * 1.2 + ph);
          g.fillStyle = `rgba(${r},${gg},${b},${a})`; g.beginPath(); g.arc(bx + Math.sin(s * .4 + ph) * 12, by - s * 8 % h, br, 0, 6.283); g.fill();
        }
      } },
    { mag: "×200", name: "Hyphae · root network", note: "Fungi trading nutrients with roots", bar: "100 µm",
      build(w, h) {
        seed = 44; const c = mk(w, h), g = c.getContext("2d");
        g.fillStyle = "#120d08"; g.fillRect(0, 0, w, h);
        for (let k = 0; k < 140; k++) { const r = 4 + rnd() * 30; g.fillStyle = `rgba(${90 + rnd() * 60},${60 + rnd() * 40},${30 + rnd() * 20},${.12 + rnd() * .2})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, r, r * (.5 + rnd() * .5), rnd() * 3, 0, 6.283); g.fill(); }
        // a root crossing the frame
        g.strokeStyle = "rgba(220,190,140,.75)"; g.lineWidth = Math.min(w, h) * .06; g.lineCap = "round";
        g.beginPath(); g.moveTo(w * .35, -20); g.bezierCurveTo(w * .55, h * .3, w * .5, h * .6, w * .8, h + 20); g.stroke();
        this.paths = [];
        for (let k = 0; k < 46; k++) {
          let px = w * (.45 + rnd() * .35), py = h * rnd(), a = rnd() * 6.283; const p = [[px, py]];
          for (let j = 0; j < 60; j++) { a += (rnd() - .5) * .5; px += Math.cos(a) * 9; py += Math.sin(a) * 9; p.push([px, py]); }
          this.paths.push(p);
        }
        return dof(blurCopy(c, 1.2), 6, .62, .5, .42);
      },
      draw(g, w, h, t, s) {
        const grow = Math.min(1, .25 + t * 1.1);
        g.lineCap = "round"; g.lineJoin = "round";
        for (let k = 0; k < this.paths.length; k++) {
          const p = this.paths[k], n = Math.max(2, Math.floor(p.length * grow));
          g.strokeStyle = "rgba(240,236,220,.55)"; g.lineWidth = 1.3; g.beginPath();
          for (let j = 0; j < n; j++) g[j ? "lineTo" : "moveTo"](p[j][0], p[j][1]); g.stroke();
          const [tx, ty] = p[n - 1], grd = g.createRadialGradient(tx, ty, 0, tx, ty, 8);
          grd.addColorStop(0, "rgba(255,226,184,.9)"); grd.addColorStop(1, "rgba(255,226,184,0)"); g.fillStyle = grd; g.beginPath(); g.arc(tx, ty, 8, 0, 6.283); g.fill();
        }
      } },
    { mag: "×800", name: "Retina · melanopsin cells", note: "The light sensors that set your body clock", bar: "20 µm",
      build(w, h) {
        seed = 77; const c = mk(w, h), g = c.getContext("2d");
        g.fillStyle = "#06080b"; g.fillRect(0, 0, w, h);
        const s = Math.max(w, h) / 70;
        for (let j = 0; j * s * .87 < h + s; j++) for (let i = 0; i * s < w + s; i++) {
          const px = (i + (j % 2) * .5) * s + (rnd() - .5) * s * .2, py = j * s * .87, r = s * (.3 + rnd() * .12), v = 32 + rnd() * 34;
          g.fillStyle = `rgba(${v},${v + 10},${v + 25},.85)`; g.beginPath(); g.arc(px, py, r, 0, 6.283); g.fill();
        }
        // a few intrinsically photosensitive ganglion cells, with their long sparse dendrites
        this.ip = [];
        for (let k = 0; k < 4; k++) {
          const px = w * (.45 + rnd() * .5), py = h * (.15 + rnd() * .7); this.ip.push([px, py]);
          g.strokeStyle = "rgba(200,230,255,.55)"; g.lineWidth = 1.6;
          for (let a = 0; a < 5; a++) { let qx = px, qy = py, ang = rnd() * 6.283; g.beginPath(); g.moveTo(qx, qy); for (let j = 0; j < 14; j++) { ang += (rnd() - .5) * .5; qx += Math.cos(ang) * s * .9; qy += Math.sin(ang) * s * .9; g.lineTo(qx, qy); } g.stroke(); }
        }
        return dof(c, 4, .65, .5, .45);
      },
      draw(g, w, h, t, s) {
        // the light sweeping across shifts from daylight to evening warmth
        const [r, gg, b] = kel(1 - t);
        g.globalCompositeOperation = "soft-light"; g.fillStyle = `rgba(${r},${gg},${b},.55)`; g.fillRect(0, 0, w, h); g.globalCompositeOperation = "source-over";
        for (const [px, py] of this.ip) {
          const pulse = .4 + .6 * (Math.sin(s * 2 + px) * .5 + .5), R = 30 + pulse * 18;
          const grd = g.createRadialGradient(px, py, 0, px, py, R); grd.addColorStop(0, `rgba(${r},${gg},${b},${.85 * pulse})`); grd.addColorStop(1, `rgba(${r},${gg},${b},0)`);
          g.fillStyle = grd; g.beginPath(); g.arc(px, py, R, 0, 6.283); g.fill();
        }
        g.font = '500 11px "IBM Plex Mono", monospace'; g.fillStyle = `rgba(${r},${gg},${b},.95)`;
        g.fillText(Math.round(6500 - t * 4700) + " K", w - 96, 34);
      } }
  ];

  /* ---------- grain and vignette, made once ---------- */
  const grain = mk(256, 256); { const g = grain.getContext("2d"), d = g.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 26; } g.putImageData(d, 0, 0); }
  let layers = [], built = -1;
  function size() {
    dpr = Math.min(1.5, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; layers = []; built = -1;
  }
  const layerFor = i => { if (!layers[i]) layers[i] = SHOTS[i].build(Math.ceil(W * 1.15), Math.ceil(H * 1.15)); return layers[i]; };

  function frame(now) {
    const s = Math.max(0, now - t0) / 1000, idx = reduce ? 0 : Math.floor(s / SHOT) % SHOTS.length, t = reduce ? .5 : (s % SHOT) / SHOT, shot = SHOTS[idx];
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const L = layerFor(idx); if (!reduce && built !== idx) { built = idx; setTimeout(() => layerFor((idx + 1) % SHOTS.length), 60); }
    const lw = L.width, lh = L.height;
    // push-in, with a small punch on each cut
    const punch = t < CUT / SHOT ? (1 - t / (CUT / SHOT)) * .05 : 0, z = 1 + ease(t) * .09 + punch;
    x.save(); x.translate(W / 2, H / 2); x.scale(z, z); x.translate(-lw / 2 + (idx % 2 ? -1 : 1) * t * W * .02, -lh / 2);
    x.drawImage(L, 0, 0); shot.draw(x, lw, lh, t, s); x.restore();
    // cut flash
    if (!reduce && t < CUT / SHOT) { const f = 1 - t / (CUT / SHOT); x.fillStyle = `rgba(235,240,236,${f * f * .5})`; x.fillRect(0, 0, W, H); }
    // grain, vignette
    x.globalAlpha = .9; x.fillStyle = x.createPattern(grain, "repeat"); x.save(); x.translate((Math.random() * 256) | 0, (Math.random() * 256) | 0); x.fillRect(-256, -256, W + 512, H + 512); x.restore(); x.globalAlpha = 1;
    const vg = x.createRadialGradient(W * .65, H * .5, Math.min(W, H) * .3, W * .65, H * .5, Math.max(W, H) * .8); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.65)");
    x.fillStyle = vg; x.fillRect(0, 0, W, H);
    // keep the headline readable
    const wide = W > 980, fade = wide ? x.createLinearGradient(0, 0, W * .74, 0) : x.createLinearGradient(0, 0, 0, H * .8);
    fade.addColorStop(0, "rgba(7,9,10,.95)"); fade.addColorStop(.55, "rgba(7,9,10,.88)"); fade.addColorStop(.8, "rgba(7,9,10,.4)"); fade.addColorStop(1, "rgba(7,9,10,0)");
    x.fillStyle = fade; x.fillRect(0, 0, wide ? W * .74 : W, wide ? H : H * .8);
    // microscope HUD
    hud(shot, idx, t, wide);
    if (!reduce && visible) requestAnimationFrame(frame); else running = false;
  }
  function hud(shot, idx, t, wide) {
    const pad = 22, x1 = wide ? W * .6 : pad, y1 = wide ? pad : H - 320, x2 = W - pad, y2 = H - pad, L = 18;
    x.strokeStyle = "rgba(228,234,231,.55)"; x.lineWidth = 1;
    for (const [cx, cy, sx, sy] of [[x1, y1, 1, 1], [x2, y1, -1, 1], [x1, y2, 1, -1], [x2, y2, -1, -1]]) { x.beginPath(); x.moveTo(cx, cy + sy * L); x.lineTo(cx, cy); x.lineTo(cx + sx * L, cy); x.stroke(); }
    x.font = '500 11px "IBM Plex Mono", monospace'; x.textBaseline = "alphabetic";
    const tx = x1 + 14;
    x.fillStyle = "rgba(228,234,231,.9)"; x.fillText(`${String(idx + 1).padStart(2, "0")} / ${String(SHOTS.length).padStart(2, "0")}   ${shot.mag}`, tx, y1 + 30);
    x.font = '400 12px Inter, system-ui, sans-serif'; const bw = Math.max(x.measureText(shot.note).width, shot.name.length * 7.2) + 20;
    x.fillStyle = "rgba(7,9,10,.72)"; x.fillRect(tx - 10, y2 - 50, bw, 44); x.fillRect(tx - 10, y1 + 14, 120, 24);
    x.font = '500 11px "IBM Plex Mono", monospace';
    x.fillStyle = "rgba(228,234,231,.9)"; x.fillText(`${String(idx + 1).padStart(2, "0")} / ${String(SHOTS.length).padStart(2, "0")}   ${shot.mag}`, tx, y1 + 30);
    x.fillStyle = "#9FBFAE"; x.fillText(shot.name.toUpperCase(), tx, y2 - 34);
    x.fillStyle = "rgba(200,210,206,.75)"; x.font = '400 12px Inter, system-ui, sans-serif'; x.fillText(shot.note, tx, y2 - 16);
    // scale bar
    x.fillStyle = "rgba(228,234,231,.9)"; x.fillRect(x2 - 110, y2 - 22, 80, 2);
    x.font = '400 11px "IBM Plex Mono", monospace'; x.fillText(shot.bar, x2 - 110, y2 - 30);
    // shot progress in the circadian ramp
    const grd = x.createLinearGradient(x1, 0, x2, 0); grd.addColorStop(0, "#FF9C4A"); grd.addColorStop(.5, "#FFE2B8"); grd.addColorStop(1, "#CFE3FF");
    x.fillStyle = "rgba(228,234,231,.12)"; x.fillRect(x1, y2 + 6, x2 - x1, 2); x.fillStyle = grd; x.fillRect(x1, y2 + 6, (x2 - x1) * t, 2);
  }
  const start = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
  size(); start();
  addEventListener("resize", () => { size(); start(); });
  if ("IntersectionObserver" in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) start(); }).observe(cv);
})();
