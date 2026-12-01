// Интерфейс версии 2: появление панелей, вкладки, раскрытие опыта, счетчик раздела.
(function () {
  // Панели появляются, когда видны на экране
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("in"); });
  }, { threshold: .25 });
  document.querySelectorAll(".panel, .intro").forEach(el => io.observe(el));

  // Заголовок: буквы "намерзают" по одной (слова не разрываются при переносе)
  function splitTitle() {
    let i = 0;
    document.querySelectorAll(".title [data-i18n]:not(em)").forEach(el => {
      const words = el.textContent.split(" ");
      el.innerHTML = words.map(w => '<span class="w">' + [...w].map(ch => '<span class="c" style="--i:' + (i++) + '">' + ch + "</span>").join("") + "</span>").join(" ");
    });
    const em = document.querySelector(".title em");
    if (em) em.style.setProperty("--i", i);
    const t = document.querySelector(".title");
    t.classList.remove("play"); void t.offsetWidth;
    const veil = document.getElementById("veil");
    if (!veil || veil.classList.contains("gone")) t.classList.add("play"); // иначе - после заставки
  }
  splitTitle();
  document.addEventListener("langchange", splitTitle);

  // Вкладки в портфолио
  document.querySelectorAll(".tabs button").forEach(b => b.addEventListener("click", () => {
    const box = b.closest(".panel");
    box.querySelectorAll(".tabs button").forEach(x => x.setAttribute("aria-selected", String(x === b)));
    box.querySelectorAll(".tab").forEach(p => p.classList.toggle("on", p.dataset.pane === b.dataset.tab));
  }));

  // Кнопки Наверх / Вниз: сразу в самый верх или в самый низ страницы
  document.querySelectorAll("[data-jump]").forEach(b => b.addEventListener("click", () => {
    scrollTo({ top: b.dataset.jump === "top" ? 0 : document.documentElement.scrollHeight, behavior: "smooth" });
  }));

  // Опыт: линия времени. Нажал на отрезок - внизу должность и описание. По умолчанию - текущая работа.
  const segs = [...document.querySelectorAll(".tl-seg")];
  const card = document.querySelector(".tl-card");
  let cur = "1";
  function showJob(n, anim) {
    cur = n;
    const s = document.querySelector(`.tl-src [data-src="${n}"]`).children;
    card.querySelector(".tl-when").textContent = s[0].textContent;
    card.querySelector(".tl-co").textContent = s[1].textContent;
    card.querySelector(".tl-role").textContent = s[2].textContent;
    card.querySelector(".tl-d").textContent = s[3].textContent;
    segs.forEach(b => b.classList.toggle("on", b.dataset.job === n));
    if (anim) { card.classList.remove("swap"); void card.offsetWidth; card.classList.add("swap"); }
  }
  if (card) {
    segs.forEach(b => b.addEventListener("click", () => showJob(b.dataset.job, true)));
    // стрелки: 1 - самая свежая работа, 6 - самая ранняя
    card.querySelector(".tl-prev").addEventListener("click", () => showJob(String(Math.min(6, +cur + 1)), true));
    card.querySelector(".tl-next").addEventListener("click", () => showJob(String(Math.max(1, +cur - 1)), true));
    document.addEventListener("langchange", () => showJob(cur, false));
    showJob("1", false);
  }

  // Опыт: по клику раскрывается описание
  document.querySelectorAll(".job").forEach(b => b.addEventListener("click", () => b.parentElement.classList.toggle("open")));

  // Счетчик раздела, полоса прогресса и подсветка пункта меню
  const scenes = [...document.querySelectorAll(".scene")];
  const num = document.getElementById("secNum"), rail = document.getElementById("rail");
  const links = [...document.querySelectorAll(".nav a")], jumps = [...document.querySelectorAll("[data-jump]")];
  function upd() {
    const mid = scrollY + innerHeight / 2;
    let i = 0;
    scenes.forEach((s, k) => { if (s.offsetTop <= mid) i = k; });
    if (num.textContent !== String(i + 1).padStart(2, "0") && upd.ready) document.dispatchEvent(new CustomEvent("section", { detail: i }));
    upd.ready = true;
    num.textContent = String(i + 1).padStart(2, "0");
    const max = document.documentElement.scrollHeight - innerHeight;
    rail.style.width = (max > 0 ? scrollY / max * 100 : 0) + "%";
    // в самом верху прячем "Наверх", в самом низу - "Вниз"
    jumps.forEach(b => b.classList.toggle("off", b.dataset.jump === "top" ? scrollY < 60 : scrollY > max - 60));
    links.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + scenes[i].id));
  }
  // не чаще одного раза за кадр (на телефоне прокрутка присылает событий больше, чем кадров)
  let updQueued = false;
  addEventListener("scroll", () => { if (updQueued) return; updQueued = true; requestAnimationFrame(() => { updQueued = false; upd(); }); }, { passive: true });
  upd();

  // режим проверки: ?at=N - сразу к экрану N, без заставки
  const at = new URLSearchParams(location.search).get("at");
  if (at !== null) { document.getElementById("veil").remove(); document.querySelector(".title").classList.add("play"); document.querySelectorAll(".panel, .intro").forEach(el => el.classList.add("in"));
    scenes.forEach((s, k) => { if (k < +at) s.style.display = "none"; }); return; }

  const veil = document.getElementById("veil");
  const finish = () => { veil.classList.add("gone"); document.querySelector(".title").classList.add("play"); };

  // После переключения День/Ночь - без заставки и на том же месте страницы
  let quick = null;
  try { quick = sessionStorage.getItem("quick"); sessionStorage.removeItem("quick"); } catch (e) {}
  if (quick !== null) {
    veil.style.transition = "opacity .5s ease, visibility .5s"; finish();
    history.scrollRestoration = "manual";
    scrollTo(0, +quick || 0); addEventListener("load", () => scrollTo(0, +quick || 0));
    return;
  }

  // Заставка: точки слетаются в инициалы "НА", потом рассыпаются, и дымка рассеивается
  const vn = document.getElementById("veilNum"); if (vn) vn.remove();
  const css = getComputedStyle(document.documentElement);
  const C1 = css.getPropertyValue("--ink").trim() || "#2a2017", C2 = css.getPropertyValue("--accent").trim() || "#c2552c";
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cv = document.createElement("canvas"); veil.appendChild(cv);
  cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
  const touch = matchMedia("(pointer: coarse)").matches;
  const dpr = touch ? 1 : Math.min(devicePixelRatio || 1, 1.5), g = cv.getContext("2d"); // на телефоне - обычное разрешение, так легче
  const W = cv.width = innerWidth * dpr, H = cv.height = innerHeight * dpr;
  if (still || !g) { setTimeout(finish, 300); return; }

  function start() {
    // точки берем из нарисованного текста "НА"
    const fs = Math.min(innerWidth * .26, 190) * dpr;
    const off = document.createElement("canvas"); off.width = W; off.height = H;
    const o = off.getContext("2d");
    o.font = `700 ${fs}px Unbounded, "Segoe UI", Arial, sans-serif`; o.textAlign = "center"; o.textBaseline = "middle";
    o.fillText("НА", W / 2, H / 2);
    const data = o.getImageData(0, 0, W, H).data, step = Math.max(2, Math.round(fs / 52));
    let pts = [];
    for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (data[(y * W + x) * 4 + 3] > 128) pts.push([x, y]);
    // точек не больше ~1100 на телефоне и ~2200 на компьютере - иначе кадры "проседают"
    const MAX = touch ? 1100 : 2200;
    if (pts.length > MAX) { const keep = MAX / pts.length; pts = pts.filter(() => Math.random() < keep); }
    const P = pts.map(([x, y]) => {
      const a = Math.random() * 6.283, r = (.35 + Math.random() * .5) * Math.max(W, H), b = Math.random() * 6.283;
      return { x, y, sx: W / 2 + Math.cos(a) * r, sy: H / 2 + Math.sin(a) * r, d: Math.random() * .35,
        vx: Math.cos(b) * (20 + Math.random() * 50) * dpr, vy: (Math.sin(b) * 30 - 30 - Math.random() * 40) * dpr, // куда улетит при рассыпании
        c: Math.random() < .3 ? 1 : 0, s: (1.6 + Math.random() * 1.8) * dpr };
    });
    const t0 = performance.now(), IN = 1100, HOLD = 350, OUT = 1000;
    const easeOut = x => 1 - Math.pow(1 - x, 3), easeInOut = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    const cols = [C1, C2];
    (function frame(now) {
      const t = now - t0;
      g.clearRect(0, 0, W, H);
      // все точки одного цвета рисуем одним действием - это в разы быстрее, чем по одной
      const out = t > IN + HOLD ? easeInOut(Math.min(1, (t - IN - HOLD) / OUT)) : 0;
      g.globalAlpha = out ? 1 - out : Math.min(1, t / 500);
      for (let ci = 0; ci < 2; ci++) {
        g.fillStyle = cols[ci]; g.beginPath();
        for (const p of P) {
          if (p.c !== ci) continue;
          let x, y;
          if (!out) { const k = easeOut(Math.min(1, Math.max(0, (t / IN - p.d) / (1 - p.d)))); x = p.sx + (p.x - p.sx) * k; y = p.sy + (p.y - p.sy) * k; }
          else { x = p.x + p.vx * out * 2.2; y = p.y + p.vy * out * 2.2; } // плавно разлетаются в разные стороны, как песок от ветра
          g.rect(x, y, p.s, p.s);
        }
        g.fill();
      }
      // дымка тает, когда точки уже почти рассеялись - чтобы не грузить телефон двумя анимациями сразу
      if (out > .55 && !veil.classList.contains("gone")) finish();
      if (t < IN + HOLD + OUT) requestAnimationFrame(frame); else { if (!veil.classList.contains("gone")) finish(); cv.remove(); }
    })(t0);
  }
  // ждем шрифт (не дольше 0,7 секунды), чтобы буквы были в стиле сайта
  const fontReady = document.fonts && document.fonts.load ? document.fonts.load('700 100px "Unbounded"', "НА") : Promise.resolve();
  Promise.race([fontReady, new Promise(r => setTimeout(r, 700))]).then(start, start);
})();
