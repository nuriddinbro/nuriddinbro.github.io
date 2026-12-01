// Фон страницы под 3D-сценой (для светлых тем). Вариант задается в index.html: <html data-bg="...">
//   aura  - теплые пятна света медленно плывут (только CSS, здесь ничего не рисуем)
//   topo  - линии как на топографической карте (рисуются один раз в картинку)
//   dunes - песчаные дюны внизу экрана и мягкое солнце
//   grid  - сетка из точек, как в блокноте (только CSS)
(function () {
  const root = document.documentElement, kind = root.getAttribute("data-bg");
  if (kind !== "topo" && kind !== "dunes") return;
  const layer = document.createElement("div");
  layer.className = "bgfx";
  document.body.prepend(layer);
  const css = getComputedStyle(root);
  const acc = (css.getPropertyValue("--acc").trim() || "194,85,44");

  // плавный шум (для неровных линий)
  const hash = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
  const noise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), w = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w;
  };
  const fbm = (x, y) => { let v = 0, amp = .5; for (let o = 0; o < 4; o++) { v += amp * noise(x, y); x *= 2.03; y *= 2.03; amp *= .5; } return v; };

  function topo(g, W, H, k) {
    const S = 7 * k, cols = Math.ceil(W / S) + 1, rows = Math.ceil(H / S) + 1, f = new Float32Array(cols * rows);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) f[j * cols + i] = fbm(i * S / (420 * k) + 3.1, j * S / (420 * k) + 7.7);
    g.lineWidth = 1 * k; g.lineJoin = "round";
    const L = 16;
    for (let l = 1; l < L; l++) {
      const lv = .2 + l * .04;
      g.lineWidth = (l % 4 === 0 ? 1.4 : 1) * k;
      g.strokeStyle = `rgba(${acc},${l % 4 === 0 ? .34 : .18})`;
      g.beginPath();
      for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
        const a = f[j * cols + i], b = f[j * cols + i + 1], c = f[(j + 1) * cols + i + 1], d = f[(j + 1) * cols + i];
        const x = i * S, y = j * S, p = [];
        const e = (v1, v2) => (lv - v1) / (v2 - v1);
        if ((a < lv) !== (b < lv)) p.push([x + S * e(a, b), y]);
        if ((b < lv) !== (c < lv)) p.push([x + S, y + S * e(b, c)]);
        if ((d < lv) !== (c < lv)) p.push([x + S * e(d, c), y + S]);
        if ((a < lv) !== (d < lv)) p.push([x, y + S * e(a, d)]);
        if (p.length >= 2) { g.moveTo(p[0][0], p[0][1]); g.lineTo(p[1][0], p[1][1]); }
        if (p.length === 4) { g.moveTo(p[2][0], p[2][1]); g.lineTo(p[3][0], p[3][1]); }
      }
      g.stroke();
    }
  }

  function dunes(g, W, H, k) {
    // мягкое солнце
    const sx = W * .72, sy = H * .5, sr = Math.min(W, H) * .36;
    const sun = g.createRadialGradient(sx, sy, 0, sx, sy, sr * 1.6);
    sun.addColorStop(0, "rgba(255,226,196,.95)"); sun.addColorStop(.45, "rgba(246,190,150,.45)"); sun.addColorStop(1, "rgba(246,190,150,0)");
    g.fillStyle = sun; g.fillRect(0, 0, W, H);
    // слои дюн: дальние светлее, ближние темнее
    const layers = [
      [.62, 46, "rgba(232,205,170,.55)", 1.3], [.7, 60, "rgba(224,188,148,.55)", 2.1],
      [.8, 70, "rgba(214,170,126,.5)", 3.7], [.9, 64, "rgba(200,150,106,.45)", 5.2]
    ];
    layers.forEach(([base, amp, col, sd]) => {
      g.beginPath(); g.moveTo(0, H);
      for (let x = 0; x <= W; x += 8 * k) {
        const t = x / W;
        const y = H * base - (Math.sin(t * 4.1 + sd) * .55 + Math.sin(t * 7.3 + sd * 2) * .25 + (noise(t * 2.2 + sd, sd) - .5) * .9) * amp * k;
        g.lineTo(x, y);
      }
      g.lineTo(W, H); g.closePath();
      const gr = g.createLinearGradient(0, H * base - amp * k, 0, H);
      gr.addColorStop(0, col); gr.addColorStop(1, "rgba(190,140,96,.25)");
      g.fillStyle = gr; g.fill();
      // светлый гребень
      g.strokeStyle = "rgba(255,246,232,.5)"; g.lineWidth = 1.2 * k; g.stroke();
    });
  }

  let timer;
  function draw() {
    const k = Math.min(devicePixelRatio || 1, 1.5), W = Math.round(innerWidth * k), H = Math.round(innerHeight * k);
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const g = c.getContext("2d");
    (kind === "topo" ? topo : dunes)(g, W, H, k);
    layer.style.backgroundImage = `url(${c.toDataURL("image/png")})`;
  }
  draw();
  let lastW = innerWidth;
  addEventListener("resize", () => { if (innerWidth === lastW) return; lastW = innerWidth; clearTimeout(timer); timer = setTimeout(draw, 300); });
})();
