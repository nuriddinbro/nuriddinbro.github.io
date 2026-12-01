// Дополнения: кнопка День/Ночь, блик на стекле за курсором, кнопка "Написать" на телефоне.
(function () {
  const root = document.documentElement;
  const T = {
    ru: { day: "Дневная тема", night: "Ночная тема", write: "Написать" },
    en: { day: "Light theme", night: "Dark theme", write: "Message" },
    uz: { day: "Kunduzgi mavzu", night: "Tungi mavzu", write: "Yozish" }
  };
  const tr = k => (T[root.lang] || T.ru)[k];

  // ---------- День / Ночь ----------
  const lang = document.querySelector(".hud-top .lang");
  if (lang) {
    const isNight = root.getAttribute("data-theme") === "night";
    const sun = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>';
    const moon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';
    const b = document.createElement("button");
    b.type = "button"; b.className = "theme-btn";
    b.innerHTML = isNight ? sun : moon; // показываем, НА что переключит
    const label = () => { const t = tr(isNight ? "day" : "night"); b.title = t; b.setAttribute("aria-label", t); };
    label(); document.addEventListener("langchange", label);
    lang.before(b);
    b.addEventListener("click", () => {
      const next = isNight ? "paper" : "night";
      try { localStorage.setItem("theme", next); sessionStorage.setItem("quick", String(scrollY)); } catch (e) {}
      // убираем ?theme= из адреса, иначе он перебьет выбор
      const u = new URL(location.href); u.searchParams.delete("theme");
      root.classList.add("theme-out");
      setTimeout(() => { if (u.href === location.href) location.reload(); else location.replace(u.href); }, 360);
    });
  }

  // ---------- Блик на стекле: светлое пятно следует за курсором ----------
  if (matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".panel").forEach(p => p.addEventListener("pointermove", e => {
      const r = p.getBoundingClientRect();
      p.style.setProperty("--gx", (e.clientX - r.left) + "px");
      p.style.setProperty("--gy", (e.clientY - r.top) + "px");
    }, { passive: true }));
  }

  // ---------- Кнопка "Написать" (видна на телефоне, кроме первого экрана и раздела контактов) ----------
  const tg = document.querySelector('.contacts a[href*="t.me"]');
  if (tg) {
    const a = document.createElement("a");
    a.className = "tg-fab"; a.href = tg.href; a.target = "_blank"; a.rel = "noopener";
    a.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.4 4.2 2.9 11.3c-1.2.5-1.2 1.2-.2 1.5l4.7 1.5 1.8 5.6c.2.6.4.8.8.8.4 0 .6-.2.9-.4l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.8-1.3-1.5zM8.6 14 18.4 7.8c.5-.3.9-.1.5.2l-8.1 7.3-.3 3.4L8.6 14z"/></svg><span></span>';
    const txt = () => { a.querySelector("span").textContent = tr("write"); };
    txt(); document.addEventListener("langchange", txt);
    document.body.appendChild(a);
    const hero = document.getElementById("s0"), contacts = document.getElementById("s5");
    const vis = new Map();
    const io = new IntersectionObserver(es => {
      es.forEach(e => vis.set(e.target, e.isIntersecting));
      a.classList.toggle("show", !vis.get(hero) && !vis.get(contacts));
    }, { threshold: .15 });
    if (hero) io.observe(hero);
    if (contacts) io.observe(contacts);
  }
})();
