// Русский текст берется прямо из index.html.
// Здесь только английский перевод: ключ = значение атрибута data-i18n.
const EN = {
  nav_about: "About",
  nav_exp: "Experience",
  nav_portfolio: "Portfolio",
  nav_contacts: "Contact",

  hero_loc: "Tashkent, Uzbekistan · remote and freelance",
  hero_name: "Nuriddin Akhmedov",
  hero_role: "Customer Service Specialist",
  h_l1: "Welcome",
  h_l2: "to my",
  h_l3a: "personal",
  h_l3: "portfolio",
  hero_lead: "I help companies build service that customers value: from the first inquiry to standards, team training and quality control.",
  hero_contact: "Get in touch",
  ch1_t: "Experience", ch1_s: "9 years on the front line: from operator to call center lead",
  ch2_t: "Portfolio", ch2_s: "How I review quality and moderate content",
  ch3_t: "Skills", ch3_s: "What I can do and how fast I learn",
  ch4_t: "Languages", ch4_s: "I speak with customers in their language",
  ch5_t: "Contact", ch5_s: "The next step is yours",
  hud_scroll: "scroll",
  jump_up: "Top",
  tl_now: "now",
  jump_down: "Bottom",
  music_by: "Music",
  snd_hint: "click anywhere to turn on music",
  hero_hint: "scroll down - I will show you what I can do",
  cv: "Download CV · PDF",
  stat_years: "years in customer service",
  stat_companies: "companies",
  stat_lang: "translation and localization",
  stat_langs: "languages",

  about_title: "About",
  about_p1: "Over 9 years in customer service across telecom, fintech, e-commerce and delivery companies. I have grown from operator to call center manager: resolving complex cases, launching a team from scratch, implementing service standards, moderating content and localizing customer communications. Today I am responsible for service quality at Yandex Eats.",
  about_p2: "Open to interesting opportunities: remote work and freelance.",

  exp_title: "Core expertise",
  ex1_t: "Quality audits",
  ex1_d: "Auditing customer communications against the scorecard, service standards and knowledge base; identifying recurring errors and areas for improvement.",
  ex2_t: "Feedback",
  ex2_d: "Delivering feedback and recommendations that raise the quality of the team's work.",
  ex3_t: "Standards and training",
  ex3_d: "Developing and implementing service standards; onboarding and training new staff.",
  ex4_t: "Content moderation",
  ex4_d: "Moderating content and enforcing platform policies.",
  ex5_t: "RU - UZ localization",
  ex5_d: "Translating texts between Russian and Uzbek: response templates and customer communications.",
  ex6_t: "Data handling",
  ex6_d: "CRM systems, admin panels, Google Sheets, Excel, reporting.",

  job_title: "Work experience",
  j1_when: "February 2024 - present",
  j1_role: "Quality Assurance Specialist",
  j1_d: "Quality assurance of communications with customers, partners and couriers: evaluating chats and calls against service standards, identifying systemic issues and preparing recommendations for the support team.",
  j2_when: "June 2023 - February 2024",
  j2_role: "Content Moderator",
  j2_d: "Moderating user-generated content in line with platform policies and localizing support response templates (RU-UZ).",
  j3_when: "February 2023 - April 2023",
  j3_role: "Call Center Team Lead",
  j3_d: "Launched a call center from scratch: built and trained the team, introduced service standards and monitored compliance.",
  j4_when: "August 2022 - February 2023",
  j4_role: "Senior Operator",
  j4_d: "Coordinated operators, resolved complex and escalated cases, maintained quality standards.",
  j5_when: "April 2021 - August 2022",
  j5_role: "Technical Support Specialist",
  j5_d: "Technical support for payment system customers: resolving payment and service issues.",
  j6_when: "February 2017 - October 2020",
  j6_role: "Operator, 1st Category",
  j6_d: "Handled citizens' inquiries submitted via government portals: the President of the Republic of Uzbekistan, the Ministry of Communications and the State Communications Inspectorate.",

  pf_title: "Portfolio",
  pf_lead: "Demo cases built on fictional data: they show my approach without any information about real customers or companies.",
  pf_demo: "demo",
  pf_hint: "View example",
  pf_process: "process",
  pf1_t: "Quality assurance",
  pf1_d: "A chat review against the scorecard: what went well, where the error is and how to fix it.",
  q_head: "Chat #QA-0417 · 40 min delay",
  q1: "Greeting and introduction",
  q2: "Identifying the issue",
  q3: "Knowledge base solution",
  q4: "Tone and empathy",
  q5: "Proper closing",
  q_total: "Total",
  q4n: "no empathy shown",
  was: "Before",
  was_t: "Your order is delayed. Please wait.",
  now: "Better",
  now_t: "I understand how frustrating waiting is. The courier will arrive in 10 minutes, and I have added a promo code to your account for the delay.",
  m_checked: "checked",
  q_rec: "Recommendation: for delays over 30 minutes, offer compensation per the knowledge base article right away, without waiting for the customer to ask.",
  pf3_t: "Content moderation",
  pf3_d: "Decisions from a moderation queue: each one is based on a specific platform rule.",
  m_head: "Moderation queue",
  m1: "Listing with the seller's phone number",
  m1r: "off-platform contacts are not allowed",
  m2: "Review with insults",
  m2r: "violates communication rules",
  m3: "Photo does not match the product",
  m3r: "misleads the buyer",
  m4: "Product card filled in correctly",
  m4r: "no violations",
  m_rej: "Rejected",
  m_del: "Removed",
  m_fix: "Needs changes",
  m_ok: "Approved",
  pf2_t: "How I work",
  pf2_d: "Five steps I follow to take service quality from review to results.",
  s1: "Sampling", s1d: "I select cases across channels, shifts and topics.",
  s2: "Evaluation", s2d: "I review them against the scorecard, standards and knowledge base.",
  s3: "Analysis", s3d: "I look for recurring errors, not one-off slips.",
  s4: "Feedback", s4d: "I explain the error and show how to do it right.",
  s5: "Follow-up", s5d: "I check that the improvement sticks.",

  sk_title: "Skills",
  sk1_t: "quality & service",
  sk1_1: "Chat and call audits",
  sk1_2: "Quality scorecards",
  sk1_3: "Feedback",
  sk1_4: "Service standards",
  sk1_5: "Training and onboarding",
  sk1_6: "Content moderation",
  sk2_t: "data & tools",
  sk2_2: "Admin panels",
  sk2_5: "Reporting",
  sk3_t: "tech",
  sk3_1: "Workstation setup",
  sk3_2: "Software and driver installation",
  sk3_3: "Remote support",
  t0: "What skills do you have?",
  sk1_7: "RU-UZ translation",
  t1: "skills for high-quality task delivery: available",
  t2: "required skill not found?",
  t3: "updating memory and learning...",
  t4: "skill installed. Ready for the task.",
  edu_q: "My diploma gave me the foundation, but my real school is the front line: every inquiry is a mini exam, and I have been passing them every day for 9+ years.",
  edu_q2: "Vocational degree + practice = top league of service",
  sk3_5: "System administration (in progress)",

  lng_title: "Languages",
  l_uz: "Uzbek", l_uz_l: "native",
  l_ru: "Russian", l_ru_l: "fluent, C1",
  l_kz: "Kazakh", l_kz_l: "upper intermediate, B2",
  l_en: "English", l_en_l: "elementary, A2",
  edu_title: "Education",
  edu1_t: "Tashkent Professional College of Communications",
  edu1_d: "Vocational degree · Telecommunications",
  edu2_t: "ilmuz course",
  edu2_d: "System administration",

  ct_title: "Contact",
  ct_h1: "Let's",
  ct_h2: "work",
  ct_h3: "together",
  ct_lead: "Open to interesting opportunities. Send me a message and I will reply within a day.",
  ct_email: "Email",
  ct_email_go: "Send an email",
  ct_tg_go: "Open chat in Telegram",
  ct_wa_go: "Open chat in WhatsApp",
  ct_tg: "Telegram",
  to_top: "Back to top ↑",
  dock_top: "Back to top",
  dock_ct: "Contact"
};

// Узбекский перевод (латиница). Ключи те же, что у EN.
const UZ = {
  hero_name: "Nuriddin Axmedov",
  hero_loc: "Toshkent, O‘zbekiston · masofaviy va frilans",
  ch1_t: "Tajriba", ch1_s: "Liniyada 9 yil: operatordan call-markaz rahbarigacha",
  ch2_t: "Portfolio", ch2_s: "Sifatni qanday tekshiraman va kontentni qanday moderatsiya qilaman",
  ch3_t: "Ko‘nikmalar", ch3_s: "Nimalarni bilaman va qanchalik tez o‘rganaman",
  ch4_t: "Tillar", ch4_s: "Mijozlar bilan ularning tilida gaplashaman",
  ch5_t: "Aloqa", ch5_s: "Keyingi qadam sizdan",
  jump_up: "Tepaga", jump_down: "Pastga", tl_now: "hozir",
  h_l1: "Xush kelibsiz!", h_l2: "Bu", h_l3a: "mening", h_l3: "portfoliom",
  hero_hint: "pastga aylantiring - nimalarni bilishimni ko‘rsataman",
  hero_contact: "Bog‘lanish",
  cv: "Rezyumeni yuklab olish · PDF",
  about_p1: "Telekom, fintex, e-commerce va yetkazib berish sohasidagi kompaniyalarda mijozlarga xizmat ko‘rsatish bo‘yicha 9 yildan ortiq tajriba. Operatordan call-markaz rahbarigacha bo‘lgan yo‘lni bosib o‘tdim: murakkab murojaatlarni hal qildim, jamoani noldan yig‘dim, standartlarni joriy qildim, kontentni moderatsiya qildim va mijozlar bilan muloqotni lokalizatsiya qildim. Hozir Yandex Eats’da xizmat ko‘rsatish sifati uchun javob beraman.",

  j1_when: "Fevral 2024 - hozirgacha",
  j1_role: "Sifat nazorati mutaxassisi (QA)",
  j1_d: "Mijozlar, hamkorlar va kuryerlar bilan muloqot sifatini nazorat qilish: chat va qo‘ng‘iroqlarni servis standartlari asosida baholash, tizimli xatolarni aniqlash va qo‘llab-quvvatlash jamoasi uchun tavsiyalar tayyorlash.",
  j2_when: "Iyun 2023 - fevral 2024",
  j2_role: "Kontent moderatori",
  j2_d: "Foydalanuvchi kontentini platforma qoidalariga muvofiq moderatsiya qilish va qo‘llab-quvvatlash javob shablonlarini lokalizatsiya qilish (RU-UZ).",
  j3_when: "Fevral 2023 - aprel 2023",
  j3_role: "Call-markaz rahbari (Team Lead)",
  j3_d: "Call-markazni noldan ishga tushirish: jamoani shakllantirish va o‘qitish, xizmat ko‘rsatish standartlarini joriy etish va ularga rioya qilinishini nazorat qilish.",
  j4_when: "Avgust 2022 - fevral 2023",
  j4_role: "Katta operator",
  j4_d: "Operatorlar ishini muvofiqlashtirish, murakkab va eskalatsiya qilingan murojaatlarni hal qilish, sifat standartlarini saqlash.",
  j5_when: "Aprel 2021 - avgust 2022",
  j5_role: "Texnik yordam mutaxassisi",
  j5_d: "To‘lov tizimi mijozlariga texnik yordam: to‘lovlar va servis ishlashi bo‘yicha savollarni hal qilish.",
  j6_when: "Fevral 2017 - oktabr 2020",
  j6_role: "1-toifali operator",
  j6_d: "Davlat portallari orqali kelib tushgan fuqarolar murojaatlarini ko‘rib chiqish: O‘zbekiston Respublikasi Prezidenti, Aloqa vazirligi va Davlat aloqa inspeksiyasi portallari.",

  pf_lead: "To‘qima ma’lumotlar asosidagi demo-keyslar: haqiqiy mijozlar va kompaniyalar haqidagi ma’lumotlarsiz ish yondashuvimni ko‘rsatadi.",
  pf1_t: "Sifat nazorati", pf3_t: "Kontent moderatsiyasi", pf2_t: "Qanday ishlayman",
  q_head: "Chat #QA-0417 · 40 daqiqa kechikish",
  q1: "Salomlashish va tanishtirish",
  q2: "Muammoni aniqlash",
  q3: "Bilimlar bazasi bo‘yicha yechim",
  q4: "Ohang va empatiya",
  q4n: "empatiya ko‘rsatilmagan",
  q5: "To‘g‘ri yakunlash",
  q_total: "Natija",
  was: "Edi",
  was_t: "Buyurtma kechikmoqda. Kuting.",
  now: "To‘g‘risi",
  now_t: "Kutish qanchalik yoqimsizligini tushunaman. Kuryer 10 daqiqada yetib keladi, kechikish uchun esa sizga promokod berdim.",
  m_head: "Moderatsiya navbati",
  m1: "Sotuvchining telefon raqami ko‘rsatilgan e’lon", m1r: "platformadan tashqari kontaktlar taqiqlangan",
  m2: "Haqoratli sharh", m2r: "muloqot qoidalari buzilgan",
  m3: "Rasm mahsulotga mos emas", m3r: "xaridorni chalg‘itadi",
  m4: "Mahsulot kartochkasi to‘g‘ri to‘ldirilgan", m4r: "qoidabuzarlik yo‘q",
  m_rej: "Rad etildi", m_del: "O‘chirildi", m_fix: "Qayta ishlashga", m_ok: "Tasdiqlandi",
  s1: "Tanlash", s1d: "Turli kanallar, smenalar va mavzulardan murojaatlarni olaman.",
  s2: "Baholash", s2d: "Sifat kartasi, standartlar va bilimlar bazasi bo‘yicha tekshiraman.",
  s3: "Tahlil", s3d: "Bir martalik xatolarni emas, takrorlanuvchi xatolarni izlayman.",
  s4: "Fikr-mulohaza", s4d: "Xatoni tushuntiraman va qanday qilish to‘g‘riligini ko‘rsataman.",
  s5: "Nazorat", s5d: "Natija ishda mustahkamlanganini tekshiraman.",

  t0: "Qanday ko‘nikmalarga egasiz?",
  sk1_t: "sifat va servis",
  sk1_1: "Chat va qo‘ng‘iroqlar auditi", sk1_2: "Sifatni baholash kartasi", sk1_3: "Fikr-mulohaza",
  sk1_4: "Xizmat ko‘rsatish standartlari", sk1_5: "O‘qitish va moslashtirish", sk1_6: "Kontent moderatsiyasi", sk1_7: "RU-UZ tarjima",
  sk2_t: "ma’lumotlar va vositalar", sk2_2: "Admin-panellar", sk2_5: "Hisobotlar",
  sk3_t: "texnika", sk3_1: "Ish joylarini sozlash", sk3_2: "Dastur va drayverlarni o‘rnatish", sk3_3: "Masofaviy yordam",
  sk3_5: "Tizim administratorligi (o‘rganyapman)",
  t1: "vazifalarni sifatli bajarish uchun ko‘nikmalar: mavjud",
  t3: "xotirani yangilayapman va o‘rganyapman...",

  l_uz: "O‘zbek tili", l_uz_l: "ona tili",
  l_ru: "Rus tili", l_ru_l: "erkin, C1",
  l_kz: "Qozoq tili", l_kz_l: "o‘rtadan yuqori, B2",
  l_en: "Ingliz tili", l_en_l: "boshlang‘ich, A2",

  ct_h1: "Keling,", ct_h2: "birga", ct_h3: "ishlaymiz",
  ct_lead: "Qiziqarli takliflarga ochiqman. Yozing - bir kun ichida javob beraman.",
  ct_email: "Pochta",
  music_by: "Musiqa",
  snd_hint: "istalgan joyni bosing - musiqa yoqiladi"
};

const META = {
  ru: { title: document.title },
  en: { title: "Nuriddin Akhmedov - Customer Service, QA, Moderation, Translation" },
  uz: { title: "Nuriddin Axmedov - mijozlarga xizmat, QA, moderatsiya, tarjima" }
};

const nodes = document.querySelectorAll("[data-i18n]");
const RU = {};
nodes.forEach(n => { RU[n.dataset.i18n] = n.textContent; });

function setLang(lang) {
  if (!META[lang]) lang = "ru";
  const dict = lang === "en" ? EN : lang === "uz" ? UZ : RU;
  nodes.forEach(n => {
    const v = dict[n.dataset.i18n];
    if (v) n.textContent = v;
  });
  document.documentElement.lang = lang;
  document.documentElement.dataset.lang = lang;
  document.title = META[lang].title;
  document.querySelectorAll("[data-set-lang]").forEach(b => {
    b.setAttribute("aria-pressed", String(b.dataset.setLang === lang));
  });
  try { localStorage.setItem("lang", lang); } catch (e) {}
  const cvBtn = document.getElementById("resumeBtn");
  if (cvBtn) cvBtn.setAttribute("href", (cvBtn.dataset.base || "") + (lang === "en" ? "resume-en.pdf" : "resume-ru.pdf"));
  document.dispatchEvent(new CustomEvent("langchange", { detail: lang }));
}

document.querySelectorAll("[data-set-lang]").forEach(b => {
  b.addEventListener("click", () => setLang(b.dataset.setLang));
});

let start = new URLSearchParams(location.search).get("lang");
if (!start) { try { start = localStorage.getItem("lang"); } catch (e) {} }
if (start === "en" || start === "uz") setLang(start);

// Кнопка резюме сама меняет файл по языку сайта (см. setLang): resume-ru.pdf / resume-en.pdf
