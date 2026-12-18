// Версия 3: ночная сцена.
// В центре - фигура из тысяч мягких светящихся точек (как звездная пыль), вокруг - тонкие орбиты, туманности и звезды.
// Прокрутка (родная, без перехвата): песок срывается шлейфом, как на ветру, и собирается в форму раздела:
// кристалл -> кольцо -> двойная спираль -> куб -> планета с кольцом -> снова кристалл.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const isMobile = matchMedia("(max-width: 860px)").matches || matchMedia("(pointer: coarse)").matches;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
// Цветовые варианты сайта (выбираются в index.html: data-theme на <html>)
// c0/c1 - основной цвет точек (внутри/снаружи), c2/c3 - редкие точки другого оттенка
const PALETTES = {
  night: { bg: "#070b16", c0: "#73a8ff", c1: "#d9edff", c2: "#ffffff", c3: "#a894ff", alpha: 1, ring: "#7fa8ff", snow: "#9cc4ff", snowOp: .55, far: "#16213a", edge: "#6f95d8", edgeOp: .2 },
  frost: { bg: "#dde4ea", c0: "#8fb3cc", c1: "#2a7fae", c2: "#4f6b80", c3: "#1c9ad0", alpha: .95, ring: "#1c86b5", snow: "#ffffff", snowOp: .85, far: "#f4f7f9", edge: "#ffffff", edgeOp: .45 },
  white: { bg: "#f4f5f7", c0: "#a3b0c7", c1: "#3557c9", c2: "#5a6273", c3: "#2f5bff", alpha: .9, ring: "#2f5bff", snow: "#aeb7c8", snowOp: .5, far: "#ffffff", edge: "#c9d0dc", edgeOp: .5 },
  paper: { bg: "#efe8dc", c0: "#d0ad8e", c1: "#b5562e", c2: "#7a6350", c3: "#e0703c", alpha: .95, ring: "#c2552c", snow: "#ffffff", snowOp: .8, far: "#f8f3ea", edge: "#ffffff", edgeOp: .5, clear: true },
  lilac: { bg: "#ebe8f4", c0: "#b3a6dc", c1: "#5d41d0", c2: "#7a6f9c", c3: "#d65a94", alpha: .95, ring: "#6a4ce0", snow: "#ffffff", snowOp: .85, far: "#f8f6fd", edge: "#ffffff", edgeOp: .5 }
};
const THEME = PALETTES[document.documentElement.dataset.theme] ? document.documentElement.dataset.theme : "night";
const PAL = PALETTES[THEME], LIGHT = THEME !== "night";
// цвет для шейдера "как есть" (без пересчета цветового пространства)
const v3 = h => new THREE.Vector3(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);
const FOG = new THREE.Color(PAL.bg);

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" });
} catch (e) { renderer = null; }
if (renderer) init();

function init() {
  let dpr = Math.min(devicePixelRatio || 1, isMobile ? 1 : 1.25);
  renderer.setPixelRatio(dpr);
  renderer.setSize(innerWidth, innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.domElement.id = "scene";
  document.body.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = PAL.clear ? null : FOG.clone(); // clear: фон сцены прозрачный, виден фон страницы из CSS
  scene.fog = new THREE.FogExp2(FOG, .03);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), .04).texture;

  const camera = new THREE.PerspectiveCamera(34, innerWidth / innerHeight, .1, 100);

  // Свет: мягкий рассеянный + ключевой сверху-справа (дает объем песчинкам)
  if (LIGHT) {
    scene.add(new THREE.HemisphereLight("#ffffff", "#9fb0bf", 1.1));
    const key = new THREE.DirectionalLight("#ffffff", 3.2); key.position.set(4, 6, 5); scene.add(key);
  } else {
    scene.add(new THREE.HemisphereLight("#8fb0ff", "#070b16", .7));
    const key = new THREE.DirectionalLight("#bcd4ff", 1.6); key.position.set(4, 6, 5); scene.add(key);
    const rim = new THREE.DirectionalLight("#7f6bff", .8); rim.position.set(-6, -2, -4); scene.add(rim);
  }

  const rnd = (a, b) => a + Math.random() * (b - a);
  const N = isMobile ? 3200 : 14000; // на телефоне меньше точек - плавнее

  // ---------- Формы из песка: у каждой песчинки своя точка в каждой форме ----------
  // шапка - шар, опыт - силуэт, портфолио - щит с галочкой, навыки - гарнитура, языки - Сатурн, контакты - конверт
  function make(gen) { const a = new Float32Array(N * 3); for (let i = 0; i < N; i++) a.set(gen(i), i * 3); return a; }
  const shellIn = (x, y, z, k) => { const d = Math.pow(Math.random(), 2.2) * k, l = Math.hypot(x, y, z) || 1; return [x * (1 - d / l), y * (1 - d / l), z * (1 - d / l)]; };
  const ball = (R, k) => { const u = rnd(-1, 1), a = rnd(0, 6.283), s = Math.sqrt(1 - u * u); return shellIn(R * s * Math.cos(a), R * u, R * s * Math.sin(a), k); };
  const jit = (p, r) => [p[0] + rnd(-r, r), p[1] + rnd(-r, r), p[2] + rnd(-r, r)];
  function polyline(pts) { // случайная точка на ломаной
    const lens = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); lens.push(l); tot += l; }
    return () => { let r = Math.random() * tot, i = 0; while (r > lens[i] && i < lens.length - 1) { r -= lens[i]; i++; } const t = r / lens[i];
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t, (pts[i][2] || 0) + ((pts[i + 1][2] || 0) - (pts[i][2] || 0)) * t]; };
  }
  // шар
  const fSphere = make(() => ball(1.55, .32));
  // щит с галочкой: заполненный щит + объемная галочка поверх
  const shW = y => y > .55 ? 1.35 - (y - .55) * .22 : 1.35 * Math.sqrt(Math.max(0, (y + 1.85) / 2.4));
  const check = polyline([[-.7, .05, .22], [-.15, -.55, .22], [.85, .75, .22]]);
  const fShield = make(() => {
    if (Math.random() < .3) return jit(check(), .1);
    let x, y; do { y = rnd(-1.85, 1.75); x = rnd(-1.4, 1.4); } while (Math.abs(x) > shW(y));
    const edge = 1 - Math.abs(x) / Math.max(.01, shW(y));
    return [x, y, rnd(-.12, .12) + Math.sqrt(Math.max(0, edge)) * .12];
  });
  // гарнитура: дуга + две чашки + микрофон
  const mic = polyline([[-1.5, -.55, .25], [-1.15, -1.2, .45], [-.45, -1.5, .5]]);
  const fHeadset = make(() => {
    const r = Math.random();
    if (r < .38) { const a = rnd(0, Math.PI), b = rnd(0, 6.283), t = .16 * Math.sqrt(Math.random()); return [Math.cos(a) * (1.5 + Math.cos(b) * t), Math.sin(a) * 1.45 + .05 + Math.sin(b) * t, Math.cos(b) * t * .8]; }
    if (r < .86) { const sd = Math.random() < .5 ? -1 : 1, a = rnd(0, 6.283), rr = .55 * Math.sqrt(Math.random()); return [sd * (1.5 + rnd(-.22, .22)), -.15 + Math.sin(a) * rr, Math.cos(a) * rr]; }
    if (r < .97) return jit(mic(), .06);
    return jit([-.45, -1.5, .5], .15);
  });
  // Сатурн: шар + плоское кольцо
  const fSaturn = make(i => {
    if (i % 3 === 0) { const a = rnd(0, 6.283), r = Math.sqrt(rnd(1.75 * 1.75, 2.55 * 2.55)); return [Math.cos(a) * r, rnd(-.035, .035), Math.sin(a) * r]; }
    return ball(1.25, .28);
  });
  // конверт: плотная рамка + клапан (V) + нижние линии, все объемное
  const ew = 1.75, eh = 1.15;
  const frame = polyline([[-ew, eh], [ew, eh], [ew, -eh], [-ew, -eh], [-ew, eh]]);
  const flap = polyline([[-ew, eh, .1], [0, -.15, .2], [ew, eh, .1]]);
  const low1 = polyline([[-ew, -eh], [-.45, .2]]), low2 = polyline([[ew, -eh], [.45, .2]]);
  const fEnvelope = make(() => {
    const r = Math.random();
    if (r < .38) return jit(frame(), .08);
    if (r < .68) return jit(flap(), .08);
    if (r < .8) return jit(Math.random() < .5 ? low1() : low2(), .06);
    return [rnd(-ew, ew), rnd(-eh, eh), rnd(-.06, .06)];
  });
  const forms = [fSphere, fSphere, fShield, fHeadset, fSaturn, fEnvelope];
  // силуэт (из фото без фона) подставляется, когда картинка загрузится
  (async () => {
    try {
      const img = new Image(); img.src = new URL("../sil.png", import.meta.url).href; await img.decode();
      const W = 110, H = Math.round(W * img.height / img.width);
      const c = document.createElement("canvas"); c.width = W; c.height = H;
      const g = c.getContext("2d"); g.drawImage(img, 0, 0, W, H);
      const d = g.getImageData(0, 0, W, H).data, cells = [];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 140) cells.push([x, y]);
      if (!cells.length) return;
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      cells.forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
      const sc = 3.9 / (y1 - y0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      forms[1] = make(() => {
        const [x, y] = cells[(Math.random() * cells.length) | 0];
        const px = (x + Math.random() - cx) * sc, py = -(y + Math.random() - cy) * sc;
        const bulge = Math.sqrt(Math.max(0, 1 - (px / 1.25) ** 2)) * .42;
        return [px, py, rnd(-bulge, bulge)];
      });
      aF[1].array.set(forms[1]); aF[1].needsUpdate = true; // силуэт загружен - один раз обновляем
    } catch (e) {}
  })();

  // ---------- Светящиеся точки: Points + шейдер, который двигает их на видеокарте ----------
  const geo = new THREE.BufferGeometry();
  // все 6 фигур загружаются в видеокарту один раз - дальше только смешиваются (без лагов)
  const aF = forms.map(fm => new THREE.BufferAttribute(fm.slice(), 3));
  const seed = new Float32Array(N), dir = new Float32Array(N * 3), tint = new Float32Array(N);
  for (let i = 0; i < N; i++) { seed[i] = Math.random(); const u = rnd(-1, 1), a = rnd(0, 6.283), s = Math.sqrt(1 - u * u); dir.set([s * Math.cos(a), u, s * Math.sin(a)], i * 3); tint[i] = Math.random(); }
  geo.setAttribute("position", new THREE.BufferAttribute(fSphere.slice(), 3));
  aF.forEach((at, k) => geo.setAttribute("aF" + k, at));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
  geo.setAttribute("aDir", new THREE.BufferAttribute(dir, 3));
  geo.setAttribute("aTint", new THREE.BufferAttribute(tint, 1));

  const U = {
    uTime: { value: 0 }, uMix: { value: 0 }, uIntro: { value: reduce ? 1 : 0 },
    uWind: { value: 0 }, uWindDir: { value: new THREE.Vector3(0, 1, 0) },
    uEx: { value: 0 }, uMouse: { value: new THREE.Vector3(99, 99, 99) }, uHover: { value: 0 },
    uW: { value: [1, 0, 0, 0, 0, 0] }, uView: { value: new THREE.Vector3(0, 0, -1) },
    uTrail: { value: Array.from({ length: 16 }, () => new THREE.Vector4(99, 99, 99, 99)) },
    uSize: { value: isMobile ? .06 : .05 }, uScale: { value: 1000 }, uObj: { value: 1 },
    uC0: { value: v3(PAL.c0) }, uC1: { value: v3(PAL.c1) }, uC2: { value: v3(PAL.c2) }, uC3: { value: v3(PAL.c3) }, uAlpha: { value: PAL.alpha }, uLight: { value: LIGHT ? 1 : 0 }
  };
  // ночью точки светятся (складываются), на светлом фоне - обычные мягкие точки
  const mat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: LIGHT ? THREE.NormalBlending : THREE.AdditiveBlending,
    defines: { TRAIL: isMobile ? 0 : 16 }, // след курсора нужен только мышке; на телефоне его не считаем
    vertexShader: `
      attribute vec3 aF0; attribute vec3 aF1; attribute vec3 aF2; attribute vec3 aF3; attribute vec3 aF4; attribute vec3 aF5;
      attribute float aSeed; attribute vec3 aDir; attribute float aTint;
      uniform float uW[6]; uniform vec4 uTrail[16]; uniform vec3 uView;
      uniform float uTime, uMix, uIntro, uWind, uEx, uHover, uSize, uScale, uObj, uAlpha, uLight; uniform vec3 uWindDir, uMouse;
      uniform vec3 uC0, uC1, uC2, uC3;
      varying vec3 vCol; varying float vA;
      void main() {
      float m = uMix;
      vec3 shape = aF0 * uW[0] + aF1 * uW[1] + aF2 * uW[2] + aF3 * uW[3] + aF4 * uW[4] + aF5 * uW[5];
      vec3 p = shape;
      float bump = pow(sin(m * 3.14159), 2.0);
      vec3 n3 = vec3(sin(uTime * .7 + aSeed * 31.0), cos(uTime * .6 + aSeed * 17.0), sin(uTime * .5 + aSeed * 11.0));
      p += n3 * (0.002 + bump * (0.22 + aSeed * .5)) + normalize(p + vec3(.0001)) * bump * (.2 + aSeed * .35);
      // ветер: легкие песчинки срываются и тянутся шлейфом
      float w = uWind * smoothstep(.3, 1.0, aSeed);
      p += uWindDir * w * (0.5 + aSeed * 1.8) + n3 * w * .3;
      // клик: песок разлетается
      p += normalize(p + vec3(.0001)) * uEx * (.4 + aSeed * .9) + n3 * uEx * .3;
      // курсор: песчинки расступаются
      // расстояние считаем "как на экране" (вдоль взгляда не учитываем) - курсор достает и до середины фигуры
      vec3 dm = p - uMouse; dm -= dot(dm, uView) * uView; float dd = length(dm);
      p += normalize(dm + vec3(.0001)) * pow(smoothstep(.75, .0, dd), 2.0) * .1 * uHover;
      // след курсора: песчинки вдоль пути разлетаются и плавно оседают
      for (int k = 0; k < TRAIL; k++) {
        vec4 tp = uTrail[k];
        float age = tp.w - aSeed * .06;                                   // почти без задержки
        float rise = 1.0 - pow(1.0 - clamp(age / .5, 0.0, 1.0), 3.0);     // сразу реагирует, мягко тормозит
        float env = rise * (1.0 - smoothstep(.6, 2.9, age));
        vec3 dv = p - tp.xyz; dv -= dot(dv, uView) * uView; float dk = length(dv);
        float kk = env * pow(smoothstep(.95, .0, dk), 2.5);
        p += normalize(dv + vec3(.0001)) * kk * .23 - uView * kk * .16;
      }
      // появление: песок слетается из облака
      p = mix(aDir * (4.0 + aSeed * 5.0), p, uIntro);
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      // размер точки зависит от расстояния (ближе - крупнее), у каждой свой
      // большинство точек мелкие и тихие, редкие - крупные яркие "звезды"
      float big = pow(aSeed, 6.0);
      // на светлом фоне точки мельче (без ореола, иначе выглядят как пятна)
      gl_PointSize = max(1.5, uSize * mix(.5 + big * 2.2, .3 + big * .9, uLight) * uScale * uObj / -mv.z);
      // цвет: снаружи ярче, внутри тише; основа - ледяной голубой, часть точек белые, часть сиреневые
      float shade = smoothstep(.25, 1.0, clamp(length(shape) / 1.6, 0.0, 1.0));
      vec3 ice = mix(uC0, uC1, shade);
      vCol = aTint < .62 ? ice : (aTint < .88 ? uC2 : uC3);
      // мягкое мерцание, как у звезд
      float tw = .7 + .3 * sin(uTime * (1.2 + aSeed * 2.4) + aSeed * 60.0);
      vA = min(1.0, (.16 + .34 * shade + big * .5) * tw * uAlpha);
      }`,
    fragmentShader: `
      varying vec3 vCol; varying float vA; uniform float uLight;
      void main() {
        float d = length(gl_PointCoord - .5) * 2.0;
        if (d > 1.0) discard;
        float glow = pow(1.0 - d, 2.4);                // мягкий ореол
        float core = smoothstep(.35, .0, d) * .8;      // яркая серединка
        float disc = smoothstep(1.0, .55, d);          // светлый фон: аккуратная мягкая точка
        gl_FragColor = vec4(vCol, min(1.0, mix(glow + core, disc, uLight) * vA));
      }`
  });
  const sand = new THREE.Points(geo, mat);
  sand.frustumCulled = false;
  const crystal = new THREE.Group();
  crystal.add(sand);
  scene.add(crystal);

  // Тонкие светящиеся орбиты вокруг
  const ringMat = new THREE.MeshBasicMaterial({ color: PAL.ring, transparent: true, opacity: LIGHT ? .35 : .22, blending: LIGHT ? THREE.NormalBlending : THREE.AdditiveBlending, depthWrite: false });
  const rings = [[2.45, .006, .35, .1], [2.95, .004, -.25, .5], [3.5, .003, .1, -.4]].map(([r, tube, rx, rz]) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 6, 160), ringMat);
    m.rotation.set(Math.PI / 2 + rx, 0, rz); crystal.add(m); return m;
  });

  // Где кристалл на экране (напротив панели) и как стоит камера
  const side = [1, -1, 1, -1, 1, -1];
  const camA = [0, .38, -.32, .28, -.36, .1];
  const camE = [.06, .2, -.06, .36, .1, .04];
  const camR = [8.2, 7.6, 7.8, 8.2, 7.4, 8];

  // ---------- Снег ----------
  const sprite = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const g = c.getContext("2d"); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(.4, "rgba(255,255,255,.5)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  const SN = isMobile ? 160 : 1400;
  const snowP = new Float32Array(SN * 3), snowS = new Float32Array(SN);
  for (let i = 0; i < SN; i++) { snowP.set([rnd(-14, 14), rnd(-8, 8), rnd(-14, 6)], i * 3); snowS[i] = rnd(.2, 1); }
  const snowGeo = new THREE.BufferGeometry(); snowGeo.setAttribute("position", new THREE.BufferAttribute(snowP, 3));
  scene.add(new THREE.Points(snowGeo, new THREE.PointsMaterial({ map: sprite, color: PAL.snow, size: LIGHT ? .07 : .06, transparent: true, opacity: PAL.snowOp, depthWrite: false, blending: LIGHT ? THREE.NormalBlending : THREE.AdditiveBlending, fog: true })));

  // ---------- Глубина фона ----------
  const farGroup = new THREE.Group(); scene.add(farGroup);
  // далекие звезды (только ночью)
  const STN = LIGHT ? 0 : isMobile ? 500 : 1600, stP = new Float32Array(STN * 3);
  for (let k = 0; k < STN; k++) { const u = rnd(-1, 1), a = rnd(0, 6.283), s = Math.sqrt(1 - u * u), r = rnd(35, 60); stP.set([s * Math.cos(a) * r, u * r * .6, s * Math.sin(a) * r], k * 3); }
  const stGeo = new THREE.BufferGeometry(); stGeo.setAttribute("position", new THREE.BufferAttribute(stP, 3));
  farGroup.add(new THREE.Points(stGeo, new THREE.PointsMaterial({ map: sprite, color: "#cfe0ff", size: .22, transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })));
  // светлые темы: кристаллы как тонкое стекло - полупрозрачные грани и тонкий контур цвета темы
  const farMat = LIGHT ? new THREE.MeshStandardMaterial({ color: PAL.far, roughness: .12, metalness: 0, flatShading: true, envMapIntensity: 1.3, transparent: true, opacity: .26, depthWrite: false })
    : new THREE.MeshStandardMaterial({ color: PAL.far, roughness: .35, metalness: .2, flatShading: true, envMapIntensity: .35 });
  const farEdge = new THREE.LineBasicMaterial({ color: LIGHT ? PAL.ring : PAL.edge, transparent: true, opacity: LIGHT ? .32 : PAL.edgeOp, fog: true });
  const FAR = isMobile ? 5 : 22, far = [];
  for (let k = 0; k < FAR; k++) {
    const g = Math.random() < .5 ? new THREE.OctahedronGeometry(rnd(.25, .8)) : new THREE.IcosahedronGeometry(rnd(.25, .7), 0);
    g.scale(1, LIGHT ? rnd(1.05, 1.5) : rnd(1.2, 2.2), 1); // на светлом фоне - не "столбы", а аккуратные кристаллы
    const m = new THREE.Mesh(g, farMat);
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), farEdge));
    m.position.set(rnd(-16, 16), rnd(-5, 6), rnd(-24, -7));
    m.rotation.set(rnd(0, 3), rnd(0, 3), rnd(0, 3));
    farGroup.add(m);
    far.push({ m, y: m.position.y, sp: rnd(.1, .35), ph: rnd(0, 6) });
  }
  // облака: шум рисуется ОДИН раз в картинку, дальше картинка просто медленно плывет (почти без нагрузки)
  const cloudTex = (() => {
    const S = 256, c = document.createElement("canvas"); c.width = S; c.height = S;
    const g = c.getContext("2d"), img = g.createImageData(S, S);
    const h = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
    const n = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), w = yf * yf * (3 - 2 * yf);
      const X = v => ((v % 8) + 8) % 8; // бесшовно по краям
      const a = h(X(xi), X(yi)), b = h(X(xi + 1), X(yi)), cc = h(X(xi), X(yi + 1)), d = h(X(xi + 1), X(yi + 1));
      return a + (b - a) * u + (cc - a) * w + (a - b - cc + d) * u * w; };
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      let v = 0, amp = .5, fx = x / S * 8, fy = y / S * 8;
      for (let o = 0; o < 4; o++) { v += amp * n(fx * (1 << o), fy * (1 << o)); amp *= .5; }
      const al = Math.max(0, Math.min(1, (v - .42) / .38)) * 255, i = (y * S + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = 255; img.data[i + 3] = al;
    }
    g.putImageData(img, 0, 0);
    const tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; return tx;
  })();
  const cloudMat = (sd, op) => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, blending: LIGHT ? THREE.NormalBlending : THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uSeed: { value: sd }, uOp: { value: op }, uTex: { value: cloudTex }, uLight: { value: LIGHT ? 1 : 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      varying vec2 vUv; uniform float uTime, uSeed, uOp, uLight; uniform sampler2D uTex;
      void main(){
        float c = texture2D(uTex, vUv * vec2(1.8, .8) + vec2(uTime * .006 + uSeed, uSeed * .37)).a;
        float edge = smoothstep(0.0, .25, vUv.x) * smoothstep(1.0, .75, vUv.x) * smoothstep(0.0, .3, vUv.y) * smoothstep(1.0, .6, vUv.y);
        // ночью - сине-сиреневая туманность, на светлом фоне - белые облака
        vec3 col = mix(mix(vec3(.22, .36, .95), vec3(.5, .3, .9), fract(uSeed * .73)), vec3(1.0), uLight);
        gl_FragColor = vec4(col, c * edge * uOp * mix(.24, 1.0, uLight));
      }`
  });  const clouds = (isMobile ? (LIGHT ? [] : [[-9, .55, 1.3]]) : [[-9, .55, 1.3], [-15, .45, 7.7], [-4.5, .28, 3.1]]).map(([z, op, sd]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(46, 16), cloudMat(sd, op));
    m.position.set(0, -2.5 + sd * .3, z); scene.add(m); return m;
  });
  const rayMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec2 vUv; uniform float uTime;
      void main(){ float a = smoothstep(0.0, .5, vUv.x) * smoothstep(1.0, .5, vUv.x) * pow(vUv.y, 1.6);
        a *= .5 + .5 * sin(uTime * .35 + vUv.x * 3.0); gl_FragColor = vec4(1.0, 1.0, 1.0, a * .16); }`
  });
  // лучи света - только в светлых вариантах и на компьютере
  const rays = (LIGHT && !isMobile ? [[-3, 1.4, .18], [1.5, 2.4, -.12], [5, 1.8, .22], [8, 2.8, -.05]] : []).map(([x, w, rot]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 18), rayMat);
    m.position.set(x, 4, -10); m.rotation.z = rot + .35; scene.add(m); return m;
  });

  // ---------- Рендер ----------
  // рисуем сразу на экран (без лишнего прохода обработки)

  let lastW = 0, lastH = 0;
  function resize() {
    if (innerWidth === lastW && Math.abs(innerHeight - lastH) < 140 && lastW) return; // адресная строка на телефоне
    lastW = innerWidth; lastH = innerHeight;
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    setScale();
    renderer.render(scene, camera);
  }
  // сколько пикселей занимает 1 единица сцены на расстоянии 1 (для размера точек)
  function setScale() { U.uScale.value = renderer.domElement.height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))); }
  resize(); addEventListener("resize", resize);

  // ---------- Прокрутка -> положение в истории (0..5) ----------
  const scenes = [...document.querySelectorAll(".scene")];
  function progress() {
    const y = scrollY + innerHeight / 2;
    const mids = scenes.map(s => s.offsetTop + s.offsetHeight / 2);
    if (y <= mids[0]) return 0;
    for (let i = 0; i < mids.length - 1; i++) if (y < mids[i + 1]) return i + (y - mids[i]) / (mids[i + 1] - mids[i]);
    return mids.length - 1;
  }

  // ---------- Мышь и клик ----------
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(9, 9), plane = new THREE.Plane(), hitP = new THREE.Vector3(), wp = new THREE.Vector3();
  let hover = false, hoverAmt = 0, ex = 0, exV = 0, lastMove = 0;
  addEventListener("pointermove", e => {
    ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    mouse.tx = e.clientX / innerWidth - .5; mouse.ty = e.clientY / innerHeight - .5;
    lastMove = performance.now();
  }, { passive: true });
  const overUI = el => el && el.closest && el.closest("a, button, .panel, .hud, .intro > *, input");
  const hitCrystal = () => { ray.setFromCamera(ndc, camera); crystal.getWorldPosition(wp); return ray.ray.distanceToPoint(wp) < 1.75 * crystal.scale.x; };
  const boom = () => { exV += 3.6; document.dispatchEvent(new CustomEvent("crystal")); };
  addEventListener("pointerdown", e => { if (!overUI(e.target) && hover) boom(); });
  addEventListener("touchend", e => {
    const tch = e.changedTouches[0]; if (!tch || overUI(e.target)) return;
    ndc.set(tch.clientX / innerWidth * 2 - 1, -(tch.clientY / innerHeight) * 2 + 1);
    if (hitCrystal()) boom();
  }, { passive: true });

  // ---------- Цикл ----------
  const clock = new THREE.Clock();
  let prog = progress(), intro = 0, wind = 0, lastProg = prog, trI = 0, level = 0, frames = 0, ftime = 0, progV = 0, rotY = 0, windSign = 1;
  const trAge = new Array(16).fill(99);
  const sm = x => x * x * x * (x * (x * 6 - 15) + 10); // очень плавная кривая (без рывков в начале и в конце)
  const invQ = new THREE.Quaternion(), wdir = new THREE.Vector3();
  const dbg = new URLSearchParams(location.search);

  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
    const dbgAt = dbg.has("at");
    intro = dbgAt ? 1 : Math.min(1, intro + dt * .4);
    if (dbgAt) prog = +dbg.get("at"); else { const tg = progress(); progV += ((tg - prog) * 10 - progV * 6.3) * dt; prog += progV * dt; if (Math.abs(tg - prog) < .0005 && Math.abs(progV) < .001) { prog = tg; progV = 0; } }
    mouse.x += (mouse.tx - mouse.x) * .05; mouse.y += (mouse.ty - mouse.y) * .05;
    const wideNow = camera.aspect > 1.1;

    // какая пара форм и насколько перетекла
    const i = Math.min(Math.floor(prog), forms.length - 2), f = sm(Math.min(1, prog - i));
    for (let k = 0; k < 6; k++) U.uW.value[k] = 0;
    U.uW.value[i] += 1 - f; U.uW.value[i + 1] += f;
    U.uMix.value = f;
    U.uTime.value = reduce ? 0 : t;
    U.uIntro.value = 1 - Math.pow(1 - intro, 3);

    // ветер от скорости прокрутки: песок срывается шлейфом
    const vel = dt > 0 ? (prog - lastProg) / dt : 0; lastProg = prog;
    // на телефоне прокрутка рывками (палец, инерция) - ветер слабее и нарастает медленнее, чтобы песок не "дергался"
    wind += (Math.min(isMobile ? .22 : .45, Math.abs(vel) * (isMobile ? .3 : .6)) - wind) * Math.min(1, dt * (isMobile ? .5 : .9));
    U.uWind.value = reduce ? 0 : wind;
    const sideNow = side[i] + (side[i + 1] - side[i]) * f;
    windSign += ((vel >= 0 ? 1 : -1) - windSign) * Math.min(1, dt * 1.2);
    wdir.set(-sideNow * .55, windSign, .25).normalize();
    invQ.copy(crystal.quaternion).invert(); wdir.applyQuaternion(invQ);
    U.uWindDir.value.lerp(wdir, Math.min(1, dt * 2)).normalize();

    // клик: упругая "пружина" возвращает песок на место
    exV += (-ex * 18 - exV * 8) * dt; ex = Math.max(0, ex + exV * dt);
    U.uEx.value = ex;

    // курсор над кристаллом: песчинки расступаются вокруг точки курсора
    const h = hitCrystal();
    if (h !== hover) { hover = h; document.dispatchEvent(new CustomEvent("crystalhover", { detail: h })); }
    hoverAmt += ((hover && performance.now() - lastMove < 600 ? 1 : 0) - hoverAmt) * Math.min(1, dt * 4);
    U.uHover.value = hoverAmt;
    // след курсора по шару: новые точки, старые плавно "гаснут"
    const tr = U.uTrail.value;
    for (let k = 0; k < 16; k++) { trAge[k] = Math.min(99, trAge[k] + dt); tr[k].w = trAge[k]; }
    crystal.getWorldPosition(wp);
    plane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(hitP).negate(), wp);
    { const vd = camera.getWorldDirection(new THREE.Vector3()); invQ.copy(crystal.quaternion).invert(); U.uView.value.copy(vd.applyQuaternion(invQ)).normalize(); }
    if (ray.ray.intersectPlane(plane, hitP)) {
      const loc = crystal.worldToLocal(hitP.clone());
      U.uMouse.value.lerp(loc, Math.min(1, dt * 9));
      const lastT = tr[trI];
      const moved = performance.now() - lastMove < 120;
      if (hover && moved && Math.hypot(loc.x - lastT.x, loc.y - lastT.y, loc.z - lastT.z) > .065) { trI = (trI + 1) % 16; tr[trI].set(loc.x, loc.y, loc.z, 0); trAge[trI] = 0; }
    }

    // положение и вращение
    const e = U.uIntro.value;
    // в шапке - крупно, в разделах с панелями - чуть меньше, чтобы был ровный отступ от текста
    const inHero = 1 - Math.min(1, prog);
    crystal.scale.setScalar((.75 + .25 * e) * (wideNow ? .8 + .2 * inHero : .52));
    U.uObj.value = crystal.scale.x;
    // фигура смотрит на зрителя (на камеру) и лишь мягко покачивается; при перетекании делает пол-оборота
    const camAz = camA[i] + (camA[i + 1] - camA[i]) * f;
    const rotTarget = camAz + (reduce ? 0 : Math.sin(t * .25) * .32) + Math.sin(f * Math.PI) * .7 + mouse.x * .35;
    rotY += (rotTarget - rotY) * Math.min(1, dt * 2.4);
    crystal.rotation.y = rotY;
    crystal.rotation.x = mouse.y * .18;
    const wide = camera.aspect > 1.1;
    const viewW = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.length() * camera.aspect;
    crystal.position.x = wide ? sideNow * Math.min(viewW * .25, 3.6) : 0;
    crystal.position.y = wide ? 0 : (2.05 - Math.min(1, prog) * .45); // на телефоне - выше, над текстом
    rings.forEach((r, k) => { r.rotation.z += dt * (.05 + k * .03) * (k % 2 ? -1 : 1); });

    // камера
    const L = arr => arr[i] + (arr[i + 1] - arr[i]) * f;
    const a = L(camA) + mouse.x * .12, el = L(camE) - mouse.y * .08, r = L(camR) + (1 - e) * 4;
    camera.position.set(Math.sin(a) * Math.cos(el) * r, Math.sin(el) * r, Math.cos(a) * Math.cos(el) * r);
    camera.lookAt(0, crystal.position.y * .5, 0); // камера смотрит прямо - фигура стоит в своей половине экрана, не у текста

    // фон
    if (!reduce) {
      far.forEach(o => { o.m.position.y = o.y + Math.sin(t * o.sp + o.ph) * .4; o.m.rotation.y += dt * o.sp * .3; });
      clouds.forEach(c => { c.material.uniforms.uTime.value = t; });
      rayMat.uniforms.uTime.value = t;
      const p = snowGeo.attributes.position.array;
      for (let k = 0; k < SN; k++) { p[k * 3 + 1] -= dt * .25 * snowS[k]; p[k * 3] += Math.sin(t * .5 + k) * dt * .05; if (p[k * 3 + 1] < -8) p[k * 3 + 1] = 8; }
      snowGeo.attributes.position.needsUpdate = true;
    }
    farGroup.rotation.y = prog * .12 + mouse.x * .06;
    clouds.forEach((c, k) => { c.position.x = -prog * (.6 + k * .3) + mouse.x * (k + 1) * .4; });

    renderer.render(scene, camera);

    // автоподстройка под слабый компьютер: если кадры долгие (меньше ~45 в секунду) - облегчаем по шагам
    //   шаг 1: обычная четкость сцены; шаг 2: меньше песчинок, без облаков и лучей, без размытия под стеклом (класс lite)
    if (t > 2.5 && level < 2 && !document.hidden) {
      frames++; ftime += dt;
      if (frames >= 90) {
        if (ftime / frames > .022) {
          if (level === 0 && renderer.getPixelRatio() > 1) { renderer.setPixelRatio(1); setScale(); level = 1; }
          else {
            level = 2; document.documentElement.classList.add("lite");
            geo.setDrawRange(0, Math.round(N * .6));
            clouds.forEach(c => c.visible = false); rays.forEach(r => r.visible = false);
          }
        }
        frames = 0; ftime = 0;
      }
    }
  });
}
