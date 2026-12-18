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

  // ---------- Живое "топо": линии рисует видеокарта, они медленно плывут вправо-вверх и плавно меняют форму ----------
  if (kind === "topo" && liveTopo()) return;
  function liveTopo() {
    const cv = document.createElement("canvas");
    const gl = cv.getContext("webgl2", { premultipliedAlpha: true, antialias: false });
    if (!gl) return false;
    const mobile = matchMedia("(pointer: coarse)").matches || innerWidth < 860;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const vs = `#version 300 es
      in vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;
    const fs = `#version 300 es
      precision highp float;
      uniform vec2 uRes; uniform float uT, uScroll; uniform vec3 uCol; out vec4 o;
      float h(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 x){ vec2 i = floor(x), f = fract(x), u = f * f * (3.0 - 2.0 * f);
        return mix(mix(h(i), h(i + vec2(1, 0)), u.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), u.x), u.y); }
      float fbm(vec2 x){ float v = 0.0, a = .5; mat2 r = mat2(.8, -.6, .6, .8);
        for (int k = 0; k < 3; k++){ v += a * n(x); x = r * x * 2.03; a *= .42; } return v; }
      void main(){
        vec2 uv = gl_FragCoord.xy / uRes.y;
        // медленный дрейф (вправо-вверх) + легкий сдвиг от прокрутки страницы
        vec2 p = uv * 1.35 + vec2(uT * .008, uT * .005 + uScroll * .14);
        // "дыхание": форма линий медленно перетекает
        vec2 w = vec2(fbm(p * .6 + uT * .004), fbm(p * .6 - uT * .0035 + 4.0));
        float v = fbm(p + .3 * w) * 24.0;
        float fw = fwidth(v);
        float d = min(fract(v), 1.0 - fract(v));
        float line = 1.0 - smoothstep(fw * .3, fw * 1.2, d);
        float major = step(mod(floor(v + .5), 4.0), .5);       // каждая 4-я линия чуть ярче
        float a = line * mix(.13, .26, major);
        o = vec4(uCol * a, a);
      }`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
    const v = sh(gl.VERTEX_SHADER, vs), f = sh(gl.FRAGMENT_SHADER, fs);
    if (!v || !f) return false;
    const pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
    gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(pr, "uRes"), uT = gl.getUniformLocation(pr, "uT"), uScroll = gl.getUniformLocation(pr, "uScroll");
    const c = acc.split(",").map(x => +x / 255); gl.uniform3f(gl.getUniformLocation(pr, "uCol"), c[0], c[1], c[2]);

    // На телефоне рисуем ОДИН раз чуть больше экрана, а движение делаем сдвигом картинки (это почти бесплатно).
    // На компьютере - живая анимация (линии еще и меняют форму).
    const big = mobile ? 1.3 : 1;
    cv.style.cssText = mobile ? "position:absolute;left:-15%;top:-15%;width:130%;height:130%;display:block" : "width:100%;height:100%;display:block";
    if (mobile && !still) cv.classList.add("drift");
    layer.appendChild(cv);
    // на компьютере - обычная четкость (1 пиксель холста = 1 точка экрана): линии тонкие, а нагрузка на видеокарту меньше
    const scale = mobile ? Math.min(devicePixelRatio || 1, 2) * .8 : 1;
    function fit() { cv.width = Math.round(innerWidth * big * scale); cv.height = Math.round(innerHeight * big * scale); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(uRes, cv.width, cv.height); }
    let lastW = 0;
    const onResize = () => { if (innerWidth === lastW && lastW) return; lastW = innerWidth; fit(); render(); };
    // старт с случайного места, чтобы рисунок каждый раз был немного другим
    const t0 = performance.now() - Math.random() * 60000;
    const step = 1000 / 20; let last = 0; // линии плывут медленно - 20 кадров в секунду глазу хватает
    function render() {
      gl.uniform1f(uT, (performance.now() - t0) / 1000);
      gl.uniform1f(uScroll, scrollY / Math.max(1, innerHeight));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    onResize(); addEventListener("resize", onResize);
    if (mobile) return true; // дальше двигает CSS (класс drift)
    if (still) { addEventListener("scroll", render, { passive: true }); return true; }
    (function loop(now) {
      requestAnimationFrame(loop);
      if (document.hidden || now - last < step) return;
      // компьютер не тянет (класс lite ставит app.js) - линии двигаются реже, но все так же плавно по смыслу
      if (root.classList.contains("lite") && now - last < 100) return;
      last = now; render();
    })(0);
    return true;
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
