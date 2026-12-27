(function () {
  "use strict";

  var isApplying = false;
  var STORAGE_KEY = "benaa_academy_state_v1";

  var DICT = {
    ar: {
      title: "أكاديمية بناء — بناء الإنسان",
      sub: "منصة تعليمية شاملة • PWA • مجانية + خطط اختيارية",
      langBtn: "English",
      roleBtn: "الدور: طالب",
      heroHeading: "تعلّم بعمق، واحفظ بإتقان، وتابع تقدّمك من أي جهاز",
      heroDesc: "محتوى أساسي مجاني للجميع مع باقات اختيارية للمتابعة المباشرة وتقارير أولياء الأمور.",
      tracksHeading: "المسارات التعليمية",
      copySummary: "نسخ ملخص التقدم",
      savedLabel: "الإنجاز المحفوظ:",
      openCourse: "فتح المسار",
      freeWord: "مجاني",
      lessonsWord: "دروس",
      quickBtn: "اختبار سريع (+10 نقاط)",
      certBtn: "إصدار شهادة إنجاز",
      progressLabel: "نسبة الإنجاز العام",
      pointsLabel: "النقاط المكتسبة",
      quizTitle: "الاختبار السريع (+10 نقاط)",
      qLabel: "سؤال سريع:",
      qText: "ما أفضل طريقة لتثبيت الحفظ اليومي؟",
      optOk: "ورد ثابت ومراجعة منتظمة",
      optBad: "الحفظ العشوائي",
      okMsg: "أحسنت! تمت إضافة +10 نقاط.",
      badMsg: "جرّب الخيار الآخر.",
      quranHifzHeading: "القرآن الكريم — حفظ ومراجعة منظمة",
      lesson1Tab: "الدرس 1: خطة الحفظ",
      openVideoExt: "فتح الفيديو خارجيًا",
      refsLabel: "المراجع والروابط:",
      mushaf: "مصحف المدينة النبوية",
      completeLesson: "إتمام الدرس (+نقاط)",
      liveHeading: "البث المباشر و Zoom",
      liveDesc: "Zoom يوميًا 6:00 و9:00 مساءً — يمكن ربط غرفة Jitsi أو Meet أو Zoom.",
      enterLive: "دخول البث المباشر",
      saveLink: "حفظ الرابط",
      certTitle: "شهادة إنجاز — أكاديمية بناء",
      certBody: "يشهد هذا الملخص بإتمام المتعلم لجزء من خطته التعليمية في أكاديمية بناء.",
      certRolePrefix: "الدور:",
      certPointsPrefix: "النقاط:",
      certClose: "إغلاق",
      certPrint: "طباعة الشهادة",
      copiedMsg: "تم نسخ ملخص التقدم بنجاح."
    },
    en: {
      title: "Benaa Academy — Building the Human",
      sub: "Comprehensive learning platform • PWA • Free + optional plans",
      langBtn: "العربية",
      roleBtn: "Role: Student",
      heroHeading: "Learn deeply, memorize with mastery, and track progress from any device",
      heroDesc: "Free core content for everyone with optional plans for live coaching and parent reports.",
      tracksHeading: "Learning Tracks",
      copySummary: "Copy Progress Summary",
      savedLabel: "Saved Progress:",
      openCourse: "Open Track",
      freeWord: "Free",
      lessonsWord: "lessons",
      quickBtn: "Quick Quiz (+10 pts)",
      certBtn: "Issue Certificate",
      progressLabel: "Overall Progress",
      pointsLabel: "Points Earned",
      quizTitle: "Quick Quiz (+10 pts)",
      qLabel: "Quick Question:",
      qText: "What is the best way for daily memorization?",
      optOk: "Steady portion & regular review",
      optBad: "Random cramming",
      okMsg: "Great! +10 points added.",
      badMsg: "Try the other option.",
      quranHifzHeading: "Holy Quran — Structured Memorization & Review",
      lesson1Tab: "Lesson 1: Memorization Plan",
      openVideoExt: "Open video externally",
      refsLabel: "References & links:",
      mushaf: "Madinah Mushaf",
      completeLesson: "Complete lesson (+pts)",
      liveHeading: "Live & Zoom",
      liveDesc: "Daily at 6:00 PM & 9:00 PM — connect Jitsi, Meet, or Zoom.",
      enterLive: "Join live session",
      saveLink: "Save link",
      certTitle: "Certificate of Completion — Benaa Academy",
      certBody: "This summary confirms the learner's progress in Benaa Academy.",
      certRolePrefix: "Role:",
      certPointsPrefix: "Points:",
      certClose: "Close",
      certPrint: "Print Certificate",
      copiedMsg: "Progress summary copied successfully."
    }
  };

  var COURSE_MAP = {
    "quran-hifz": { title: "Holy Quran" },
    "quran-tajweed": { title: "Tajweed & Recitation" },
    "ruqyah-guide": { title: "Ruqyah & Remembrance" },
    "curr-gulf": { title: "Gulf Curricula" },
    "curr-arab": { title: "Arab Curricula" },
    "english-academy": { title: "English Academy" },
    "programming-tech": { title: "Programming & Tech" },
    "kids-cartoon": { title: "Kids Corner" }
  };

  var ROLES = {
    ar: ["طالب", "معلم", "ولي أمر"],
    en: ["Student", "Teacher", "Parent"]
  };

  function byId(id) { return document.getElementById(id); }
  function normText(str) { return String(str || "").replace(/\s+/g, " ").trim(); }

  function readState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) { return {}; }
  }

  function writeState(patch) {
    try {
      var st = readState();
      Object.keys(patch).forEach(function (k) { st[k] = patch[k]; });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch (_) {}
  }

  function getRoleIndex() {
    var idx = Number(readState().roleIndex);
    return idx === 1 || idx === 2 ? idx : 0;
  }

  function setRoleIndex(idx) {
    var safeIdx = ((Number(idx) % 3) + 3) % 3;
    writeState({ roleIndex: safeIdx });
    return safeIdx;
  }

  function applyRole(lang, idx) {
    var btnRole = byId("btn-role");
    if (!btnRole) return;
    var activeLang = lang === "en" ? "en" : "ar";
    var roleName = (ROLES[activeLang][idx] || ROLES[activeLang][0]);
    var nextText = (activeLang === "en" ? "Role: " : "الدور: ") + roleName;
    if (btnRole.textContent !== nextText) btnRole.textContent = nextText;
    btnRole.setAttribute("data-role-index", String(idx));
  }
  function saveOriginalTexts() {
    document.querySelectorAll("#courses-grid .card, .course-card").forEach(function (card, idx) {
      if (card.dataset.origAr) return;
      var h = card.querySelector("h3");
      var p = card.querySelector("p");
      var meta = card.querySelector(".course-meta, .meta");
      var keys = Object.keys(COURSE_MAP);
      var matchedKey = keys.find(function (k) {
        return card.innerHTML.indexOf(k) !== -1;
      }) || keys[idx];

      card.dataset.courseKey = matchedKey || "";
      card.dataset.origAr = JSON.stringify({
        h: h ? h.textContent : "",
        p: p ? p.textContent : "",
        meta: meta ? meta.innerHTML : ""
      });
    });
  }

  function translateCourses(lang) {
    saveOriginalTexts();
    var d = DICT[lang] || DICT.ar;

    document.querySelectorAll("#courses-grid .card, .course-card").forEach(function (card) {
      var h = card.querySelector("h3");
      var p = card.querySelector("p");
      var meta = card.querySelector(".course-meta, .meta");
      var btn = card.querySelector(".btn, button, a");
      var key = card.dataset.courseKey;

      if (lang === "en" && key && COURSE_MAP[key]) {
        if (h && h.textContent !== COURSE_MAP[key].title) h.textContent = COURSE_MAP[key].title;
        if (meta) {
          var spans = meta.querySelectorAll("span");
          if (spans[0] && spans[0].textContent !== d.freeWord) spans[0].textContent = d.freeWord;
          if (spans[1]) {
            var m = (spans[1].textContent || "").match(/\d+/);
            var nextMeta = (m ? m[0] + " " : "") + d.lessonsWord;
            if (spans[1].textContent !== nextMeta) spans[1].textContent = nextMeta;
          }
        }
      } else if (card.dataset.origAr) {
        try {
          var orig = JSON.parse(card.dataset.origAr);
          if (h && orig.h && h.textContent !== orig.h) h.textContent = orig.h;
          if (p && orig.p && p.textContent !== orig.p) p.textContent = orig.p;
          if (meta && orig.meta && meta.innerHTML !== orig.meta) meta.innerHTML = orig.meta;
        } catch (_) {}
      }

      if (btn && /فتح المسار|open track/i.test(normText(btn.textContent)) && btn.textContent !== d.openCourse) {
        btn.textContent = d.openCourse;
      }
    });
  }

  function translateLessonPanel(lang) {
    var panel = byId("lessons-panel");
    if (!panel) return;
    var d = DICT[lang] || DICT.ar;

    panel.querySelectorAll("h2, h3, p, a, button, span, label").forEach(function (el) {
      if (el.children.length > 0) return;
      var txt = normText(el.textContent);
      var next = null;

      if (txt === normText(DICT.ar.quranHifzHeading) || txt === normText(DICT.en.quranHifzHeading)) {
        next = d.quranHifzHeading;
      } else if (txt === normText(DICT.ar.lesson1Tab) || txt === normText(DICT.en.lesson1Tab)) {
        next = d.lesson1Tab;
      } else if (/فتح الفيديو خارجيًا|open video externally/i.test(txt)) {
        next = d.openVideoExt;
      } else if (/المراجع والروابط|references & links/i.test(txt)) {
        next = d.refsLabel;
      } else if (/مصحف المدينة النبوية|madinah mushaf/i.test(txt)) {
        next = d.mushaf;
      } else if (/إتمام الدرس|complete lesson/i.test(txt)) {
        next = d.completeLesson;
      } else if (/البث المباشر و\s*zoom|live & zoom/i.test(txt)) {
        next = d.liveHeading;
      } else if (/zoom يوميًا|6:00 و\s*9:00|daily at 6:00 pm/i.test(txt)) {
        next = d.liveDesc;
      } else if (/دخول البث المباشر|join live session/i.test(txt)) {
        next = d.enterLive;
      } else if (/حفظ الرابط|save link/i.test(txt)) {
        next = d.saveLink;
      }

      if (next && el.textContent !== next) el.textContent = next;
    });
  }

  function translateCertificateAndSummary(lang) {
    var d = DICT[lang] || DICT.ar;
    var roleName = (ROLES[lang] || ROLES.ar)[getRoleIndex()];
    var ptsEl = byId("points-val");
    var pts = ptsEl ? normText(ptsEl.textContent) : "0";

    document.querySelectorAll(".modal, .certificate, #certificate-modal, [id*='cert'], [class*='cert']").forEach(function (box) {
      box.querySelectorAll("h1, h2, h3, p, button, span, strong").forEach(function (el) {
        if (el.children.length > 0) return;
        var txt = normText(el.textContent);
        if (/شهادة إنجاز|certificate of completion/i.test(txt) && el.textContent !== d.certTitle) {
          el.textContent = d.certTitle;
        } else if (/يشهد هذا الملخص|this summary confirms/i.test(txt) && el.textContent !== d.certBody) {
          el.textContent = d.certBody;
        } else if (/^إغلاق$|^close$/i.test(txt) && el.textContent !== d.certClose) {
          el.textContent = d.certClose;
        } else if (/طباعة الشهادة|print certificate/i.test(txt) && el.textContent !== d.certPrint) {
          el.textContent = d.certPrint;
        } else if (/^(الدور:|role:)/i.test(txt)) {
          var nextRole = d.certRolePrefix + " " + roleName;
          if (el.textContent !== nextRole) el.textContent = nextRole;
        } else if (/^(النقاط:|points:)/i.test(txt)) {
          var nextPts = d.certPointsPrefix + " " + pts;
          if (el.textContent !== nextPts) el.textContent = nextPts;
        }
      });
    });
  }

  function translatePage(lang) {
    if (isApplying) return;
    isApplying = true;
    try {
      var d = DICT[lang] || DICT.ar;
      var brandTitle = document.querySelector(".brand-title");
      var brandSub = document.querySelector(".brand-sub");
      var btnLang = byId("btn-lang") || byId("btn-l");
      var heroH2 = document.querySelector(".hero h2");
      var heroP = document.querySelector(".hero p");
      var sectionTitle = document.querySelector(".section-title");
      var lessonsTitle = byId("lessons-title");

      if (brandTitle && brandTitle.textContent !== d.title) brandTitle.textContent = d.title;
      if (brandSub && brandSub.textContent !== d.sub) brandSub.textContent = d.sub;
      if (btnLang && btnLang.textContent !== d.langBtn) btnLang.textContent = d.langBtn;
      applyRole(lang, getRoleIndex());
      if (heroH2 && heroH2.textContent !== d.heroHeading) heroH2.textContent = d.heroHeading;
      if (heroP && heroP.textContent !== d.heroDesc) heroP.textContent = d.heroDesc;

      if (sectionTitle && /المسارات التعليمية|learning tracks/i.test(normText(sectionTitle.textContent))) {
        if (sectionTitle.textContent !== d.tracksHeading) sectionTitle.textContent = d.tracksHeading;
      }

      document.querySelectorAll("button, a").forEach(function (el) {
        var txt = normText(el.textContent);
        if (/نسخ ملخص التقدم|copy progress summary/i.test(txt) && el.textContent !== d.copySummary) {
          el.textContent = d.copySummary;
        } else if (/اختبار سريع|quick quiz/i.test(txt) && el.textContent !== d.quickBtn) {
          el.textContent = d.quickBtn;
        } else if (/إصدار شهادة إنجاز|issue certificate/i.test(txt) && el.textContent !== d.certBtn) {
          el.textContent = d.certBtn;
        }
      });

      document.querySelectorAll(".card, section, div, p, span, h3").forEach(function (el) {
        if (el.children.length > 0) return;
        var txt = normText(el.textContent);
        if (/الإنجاز المحفوظ:|saved progress:/i.test(txt)) {
          var m = txt.match(/(\d+)\s*$/);
          var nextSaved = d.savedLabel + " " + (m ? m[1] : "0");
          if (el.textContent !== nextSaved) el.textContent = nextSaved;
        } else if (/نسبة الإنجاز العام|overall progress/i.test(txt) && el.textContent !== d.progressLabel) {
          el.textContent = d.progressLabel;
        } else if (/النقاط المكتسبة|points earned/i.test(txt) && el.textContent !== d.pointsLabel) {
          el.textContent = d.pointsLabel;
        }
      });

      if (lessonsTitle && /اختبار|quiz/i.test(lessonsTitle.textContent || "") && lessonsTitle.textContent !== d.quizTitle) {
        lessonsTitle.textContent = d.quizTitle;
      }

      translateCourses(lang);
      translateLessonPanel(lang);
      translateCertificateAndSummary(lang);
    } finally {
      isApplying = false;
    }
  }
  function applyLang(lang) {
    var activeLang = lang === "en" ? "en" : "ar";
    document.documentElement.lang = activeLang;
    document.documentElement.dir = activeLang === "ar" ? "rtl" : "ltr";
    translatePage(activeLang);
    writeState({ lang: activeLang });
  }

  function toggleTheme() {
    var root = document.documentElement;
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    document.body.classList.toggle("dark", next === "dark");
    try { localStorage.setItem("benaa_theme", next); } catch (_) {}
  }

  function openQuickQuizSafe() {
    var panel = byId("lessons-panel");
    var titleEl = byId("lessons-title");
    var listEl = byId("lessons-list");
    var lang = document.documentElement.lang === "en" ? "en" : "ar";
    var d = DICT[lang];

    if (panel) {
      panel.style.display = "block";
      panel.hidden = false;
    }
    if (titleEl) titleEl.textContent = d.quizTitle;

    var target = listEl || panel;
    if (!target) return;

    target.innerHTML =
      '<div class="card" id="benaa-quick-quiz" style="margin-top:12px">' +
        "<p><strong>" + d.qLabel + "</strong> " + d.qText + "</p>" +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">' +
          '<button type="button" class="btn q-opt" data-ok="1">' + d.optOk + "</button>" +
          '<button type="button" class="btn q-opt" data-ok="0">' + d.optBad + "</button>" +
        "</div>" +
        '<p id="q-feedback" style="margin-top:10px;font-weight:600"></p>' +
      "</div>";

    if (panel) panel.scrollIntoView({ behavior: "smooth", block: "start" });

    target.querySelectorAll(".q-opt").forEach(function (opt) {
      opt.addEventListener("click", function () {
        var ok = opt.getAttribute("data-ok") === "1";
        var fb = byId("q-feedback");
        if (!fb) return;
        if (ok) {
          var ptsEl = byId("points-val");
          var current = ptsEl ? Number(ptsEl.textContent) || 0 : 0;
          var nextPts = current + 10;
          if (ptsEl) ptsEl.textContent = String(nextPts);
          writeState({ points: nextPts });
          fb.textContent = d.okMsg;
        } else {
          fb.textContent = d.badMsg;
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    saveOriginalTexts();
    var savedTheme = null;
    try { savedTheme = localStorage.getItem("benaa_theme"); } catch (_) {}
    if (savedTheme === "dark" || savedTheme === "light") {
      document.documentElement.setAttribute("data-theme", savedTheme);
      document.body.classList.toggle("dark", savedTheme === "dark");
    }

    var savedLang = readState().lang;
    var activeLang = savedLang === "en" || document.documentElement.lang === "en" ? "en" : "ar";
    document.documentElement.lang = activeLang;
    document.documentElement.dir = activeLang === "ar" ? "rtl" : "ltr";
    applyRole(activeLang, getRoleIndex());
    if (activeLang === "en") {
      translatePage("en");
    }
  });

  document.addEventListener("click", function (e) {
    var target = e.target && e.target.closest ? e.target.closest("button, a") : null;
    if (!target) return;

    var id = target.id || "";
    var text = normText(target.textContent);

    if (id === "btn-role" || target.closest("#btn-role")) {
      e.preventDefault();
      var currentLang = document.documentElement.lang === "en" ? "en" : "ar";
      var nextIdx = setRoleIndex(getRoleIndex() + 1);
      applyRole(currentLang, nextIdx);
      return;
    }

    if (id === "btn-lang" || id === "btn-l" || /english|العربية/i.test(text)) {
      e.preventDefault();
      var nextLang = document.documentElement.lang === "en" ? "ar" : "en";
      applyLang(nextLang);
      return;
    }

    if (id === "btn-theme" || target.closest('[aria-label*="theme" i]')) {
      e.preventDefault();
      toggleTheme();
      return;
    }

    if (id === "btn-quick" || target.hasAttribute("data-quick-quiz") || /اختبار سريع|quick quiz/i.test(text)) {
      e.preventDefault();
      openQuickQuizSafe();
      return;
    }

    if (document.documentElement.lang === "en" && target.closest("#lessons-panel")) {
      setTimeout(function () {
        translateLessonPanel("en");
      }, 0);
    }

    if (document.documentElement.lang === "en" && /إصدار شهادة|issue certificate|نسخ ملخص|copy progress/i.test(text)) {
      setTimeout(function () {
        translateCertificateAndSummary("en");
      }, 80);
    }
  }, true);
})();
(() => {
  const PLAN_KEY = "benaa_selected_plan_v1";
  const CURRENCY_KEY = "benaa_currency_v1";
  const CURRENCIES = ["EGP", "SAR", "AED", "QAR"];

  const CONTACT_CFG = {
    whatsappMain: "201115848902",
    whatsappSecond: "201221448214",
    walletNumber: "01115848902",
    instapayUrl: "https://ipn.eg/S/abnomer1212/instapay/5nzhiF",
    instapayHandle: "abnomer1212@instapay",
    showPaymentsNow: false // اجعلها true مستقبلًا لإظهار المحفظة وإنستاباي
  };

  const PLANS = [
    {
      id: "free",
      recommended: false,
      badge: { ar: "الباقة الأساسية", en: "Starter" },
      name: { ar: "مجاني (للجميع)", en: "Free" },
      prices: {
        EGP: { ar: "مجاني", en: "Free" },
        SAR: { ar: "مجاني", en: "Free" },
        AED: { ar: "مجاني", en: "Free" },
        QAR: { ar: "مجاني", en: "Free" }
      },
      features: {
        ar: ["الوصول للمسارات المجانية الأساسية", "اختبارات سريعة وتجميع نقاط", "خزينة مراجعة أساسية"],
        en: ["Core free tracks", "Quick quizzes & points", "Basic review vault"]
      }
    },
    {
      id: "family",
      recommended: true,
      badge: { ar: "الأكثر ملاءمة للأسر", en: "Best for Families" },
      name: { ar: "الأسرة", en: "Family" },
      prices: {
        EGP: { ar: "149 ج.م / شهريًا", en: "149 EGP / mo" },
        SAR: { ar: "12 ر.س / شهريًا", en: "12 SAR / mo" },
        AED: { ar: "12 د.إ / شهريًا", en: "12 AED / mo" },
        QAR: { ar: "12 ر.ق / شهريًا", en: "12 QAR / mo" }
      },
      features: {
        ar: ["متابعة عدة أبناء في حساب واحد", "تقارير تقدم أسبوعية لولي الأمر", "أولوية في المحتوى الجديد"],
        en: ["Multiple kids profiles", "Weekly parent reports", "Early access to new tracks"]
      }
    },
    {
      id: "pro",
      recommended: false,
      badge: { ar: "للمتفوقين والمعلمين", en: "Pro & Educators" },
      name: { ar: "المتفوق والمعلم", en: "Pro & Teacher" },
      prices: {
        EGP: { ar: "349 ج.م / شهريًا", en: "349 EGP / mo" },
        SAR: { ar: "29 ر.س / شهريًا", en: "29 SAR / mo" },
        AED: { ar: "29 د.إ / شهريًا", en: "29 AED / mo" },
        QAR: { ar: "29 ر.ق / شهريًا", en: "29 QAR / mo" }
      },
      features: {
        ar: ["بنوك أسئلة موسعة ومناهج دولية", "شهادات إنجاز قابلة للتحقق", "إدارة فصول ومجموعات طلابية"],
        en: ["Expanded question banks", "Verifiable certificates", "Classroom & group tools"]
      }
    }
  ];

  const getLang = () => (document.documentElement.lang === "en" ? "en" : "ar");

  const getCurrency = () => {
    const saved = localStorage.getItem(CURRENCY_KEY);
    return CURRENCIES.includes(saved) ? saved : "EGP";
  };

  function injectStyles() {
    if (document.getElementById("benaa-clean-ui-style")) return;
    const style = document.createElement("style");
    style.id = "benaa-clean-ui-style";
    style.textContent = `
      #plans-panel, #contact-panel { margin-top: 20px; }
      #plans-currency-bar { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
      #plans-grid { display: grid; grid-template-columns: 1fr; gap: 14px; }
      @media (min-width: 768px) { #plans-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
      .plan-card { display: flex; flex-direction: column; gap: 10px; padding: 18px; border-radius: 14px; border: 1px solid rgba(15, 23, 42, 0.12); }
      .plan-card.is-recommended { border-color: #15803d; box-shadow: 0 6px 20px rgba(21, 128, 61, 0.12); }
      .plan-badge { font-size: 0.85rem; font-weight: 600; opacity: 0.85; }
      .plan-name { margin: 0; font-size: 1.2rem; }
      .plan-price { font-size: 1.25rem; font-weight: 700; }
      .plan-features { margin: 0; padding-inline-start: 18px; display: grid; gap: 6px; flex: 1; }
      .plan-card .btn { width: 100%; margin-top: 6px; }
      .contact-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 12px; }
    `;
    document.head.appendChild(style);
  }

  function ensureContactSection() {
    const plansPanel = document.getElementById("plans-panel");
    if (!plansPanel || !plansPanel.parentNode) return null;

    let panel = document.getElementById("contact-panel");
    if (!panel) {
      panel = document.createElement("section");
      panel.id = "contact-panel";
      panel.className = "section card";
      panel.innerHTML = `
        <h2 id="contact-title" class="section-title"></h2>
        <p id="contact-note"></p>
        <div class="contact-actions">
          <a id="whatsapp-link-1" class="btn btn-primary" target="_blank" rel="noopener noreferrer"></a>
          <a id="whatsapp-link-2" class="btn" target="_blank" rel="noopener noreferrer"></a>
        </div>
        <div id="payment-future-box" hidden style="margin-top:14px;">
          <p id="wallet-text"></p>
          <a id="instapay-link" class="btn" target="_blank" rel="noopener noreferrer"></a>
          <p id="instapay-handle-text"></p>
        </div>
      `;
      plansPanel.insertAdjacentElement("afterend", panel);
    }
    return panel;
  }

  function renderContact(activePlanName) {
    ensureContactSection();
    const lang = getLang();
    const isEn = lang === "en";

    const titleEl = document.getElementById("contact-title");
    const noteEl = document.getElementById("contact-note");
    const wa1 = document.getElementById("whatsapp-link-1");
    const wa2 = document.getElementById("whatsapp-link-2");
    const payBox = document.getElementById("payment-future-box");
    const walletText = document.getElementById("wallet-text");
    const instaLink = document.getElementById("instapay-link");
    const instaHandleText = document.getElementById("instapay-handle-text");

    if (titleEl) titleEl.textContent = isEn ? "Contact & Subscriptions" : "التواصل والاشتراكات";
    if (noteEl) {
      noteEl.textContent = isEn
        ? "Reach out on WhatsApp for inquiries or plan activation."
        : "يمكنك التواصل عبر واتساب للاستفسار أو تأكيد تفعيل الباقة.";
    }

    const msgText = isEn
      ? `Hello, I'm interested in Benaa Academy (Selected plan: ${activePlanName}).`
      : `مرحبًا، أرغب في التواصل بخصوص أكاديمية بناء (الباقة المختارة: ${activePlanName}).`;
    const encoded = encodeURIComponent(msgText);

    if (wa1) {
      wa1.href = `https://wa.me/${CONTACT_CFG.whatsappMain}?text=${encoded}`;
      wa1.textContent = isEn ? "WhatsApp (Main)" : "واتساب (الأساسي)";
    }
    if (wa2) {
      wa2.href = `https://wa.me/${CONTACT_CFG.whatsappSecond}?text=${encoded}`;
      wa2.textContent = isEn ? "WhatsApp (Support)" : "واتساب (إضافي)";
    }

    if (payBox) {
      payBox.hidden = !CONTACT_CFG.showPaymentsNow;
      if (CONTACT_CFG.showPaymentsNow) {
        if (walletText) walletText.textContent = isEn ? `E-Wallet: ${CONTACT_CFG.walletNumber}` : `المحفظة الإلكترونية: ${CONTACT_CFG.walletNumber}`;
        if (instaLink) {
          instaLink.href = CONTACT_CFG.instapayUrl;
          instaLink.textContent = isEn ? "Pay via InstaPay" : "الدفع عبر إنستاباي";
        }
        if (instaHandleText) instaHandleText.textContent = `InstaPay: ${CONTACT_CFG.instapayHandle}`;
      }
    }
  }

  function renderCurrencyBar(panel, currentCurrency) {
    if (!panel) return;
    let bar = document.getElementById("plans-currency-bar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "plans-currency-bar";
      const titleEl = document.getElementById("plans-title");
      if (titleEl && titleEl.nextSibling) panel.insertBefore(bar, titleEl.nextSibling);
      else panel.prepend(bar);
    }

    bar.innerHTML = CURRENCIES.map((code) => {
      const active = code === currentCurrency;
      return `<button type="button" class="btn ${active ? "btn-primary" : ""}" data-currency="${code}">${code}</button>`;
    }).join("");

    bar.querySelectorAll("[data-currency]").forEach((btn) => {
      btn.addEventListener("click", () => {
        localStorage.setItem(CURRENCY_KEY, btn.dataset.currency);
        renderAll();
      });
    });
  }

  function renderPlans() {
    const panel = document.getElementById("plans-panel");
    const grid = document.getElementById("plans-grid");
    const titleEl = document.getElementById("plans-title");
    if (!panel || !grid) return PLANS[0].name.ar;

    const lang = getLang();
    const currency = getCurrency();
    const activeId = localStorage.getItem(PLAN_KEY) || "free";
    const activePlan = PLANS.find((p) => p.id === activeId) || PLANS[0];

    renderCurrencyBar(panel, currency);
    if (titleEl) titleEl.textContent = lang === "en" ? "Plans & Subscriptions" : "الباقات والاشتراكات";

    grid.innerHTML = PLANS.map((plan) => {
      const isActive = plan.id === activePlan.id;
      const feats = plan.features[lang] || plan.features.ar;
      const priceObj = (plan.prices && plan.prices[currency]) || plan.prices.EGP;
      const priceText = priceObj[lang] || priceObj.ar;

      return `
        <article class="card plan-card${plan.recommended ? " is-recommended" : ""}">
          <div class="plan-badge">${plan.badge[lang] || plan.badge.ar}</div>
          <h3 class="plan-name">${plan.name[lang] || plan.name.ar}</h3>
          <div class="plan-price"><bdi>${priceText}</bdi></div>
          <ul class="plan-features">${feats.map((f) => `<li>${f}</li>`).join("")}</ul>
          <button type="button" class="btn ${isActive ? "btn-primary" : ""}" data-plan-id="${plan.id}">
            ${isActive ? (lang === "en" ? "Active Plan" : "الباقة الحالية") : (lang === "en" ? "Select Plan" : "اختيار الباقة")}
          </button>
        </article>
      `;
    }).join("");

    grid.querySelectorAll("[data-plan-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        localStorage.setItem(PLAN_KEY, btn.dataset.planId);
        renderAll();
      });
    });

    return activePlan.name[lang] || activePlan.name.ar;
  }

  function renderAll() {
    injectStyles();
    const activePlanName = renderPlans();
    renderContact(activePlanName);
  }

  document.addEventListener("DOMContentLoaded", renderAll);
  const langBtn = document.getElementById("btn-lang");
  if (langBtn) langBtn.addEventListener("click", () => setTimeout(renderAll, 60));
})();
(() => {
  function enhanceContactAndCurrencyUI() {
    const styleId = "benaa-contact-mobile-fix";
    if (!document.getElementById(styleId)) {
      const style = document.createElement("style");
      style.id = styleId;
      style.textContent = `
        #contact-panel .contact-actions {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-top: 14px;
        }
        #contact-panel .contact-actions .btn,
        #contact-panel .contact-actions a {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          min-height: 46px;
          padding: 12px 16px;
          border-radius: 12px;
          font-weight: 700;
          text-decoration: none;
          box-sizing: border-box;
        }
        #whatsapp-link-1 {
          background: #15803d;
          color: #ffffff;
          border: 1px solid #15803d;
        }
        #whatsapp-link-2 {
          background: #f8fafc;
          color: #0f172a;
          border: 1px solid rgba(15, 23, 42, 0.22);
        }
        @media (min-width: 640px) {
          #contact-panel .contact-actions {
            flex-direction: row;
          }
          #contact-panel .contact-actions .btn,
          #contact-panel .contact-actions a {
            flex: 1 1 0;
            width: auto;
          }
        }
        #plans-currency-bar .btn.btn-primary {
          background: #15803d;
          color: #ffffff;
          border-color: #15803d;
        }
      `;
      document.head.appendChild(style);
    }

    const bar = document.getElementById("plans-currency-bar");
    if (bar) {
      const desired = ["EGP", "SAR", "AED", "QAR"];
      const activeCur = localStorage.getItem("benaa_currency_v1") || "EGP";
      const buttons = Array.from(bar.querySelectorAll("[data-currency], [data-benaa-cur]"));
      desired.forEach((code) => {
        const match = buttons.find((b) => (b.dataset.currency || b.dataset.benaaCur) === code);
        if (match) {
          bar.appendChild(match);
          match.classList.toggle("btn-primary", code === activeCur);
        }
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => setTimeout(enhanceContactAndCurrencyUI, 160));
  window.addEventListener("load", () => setTimeout(enhanceContactAndCurrencyUI, 300));
  document.addEventListener("click", (e) => {
    if (e.target && e.target.closest("#plans-currency-bar, #plans-grid, #btn-lang")) {
      setTimeout(enhanceContactAndCurrencyUI, 90);
    }
  });
})();
(() => {
  const WA_ICON_SVG = `
    <svg class="wa-btn-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M20.52 3.48A11.82 11.82 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.85 11.85 0 0 0 5.76 1.47h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.44ZM12.07 21.8h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.84 9.84 0 0 1-1.51-5.27c0-5.44 4.43-9.87 9.88-9.87 2.64 0 5.12 1.03 6.98 2.9a9.82 9.82 0 0 1 2.89 6.98c0 5.44-4.43 9.87-9.87 9.87Zm5.42-7.39c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.05 1.02-1.05 2.5s1.07 2.9 1.22 3.1c.15.2 2.11 3.22 5.11 4.52.71.31 1.27.49 1.7.63.72.23 1.37.2 1.89.12.58-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z"/>
    </svg>
  `.trim();

  function injectWhatsappIconStyles() {
    const id = "benaa-wa-icon-style";
    if (document.getElementById(id)) return;
    const style = document.createElement("style");
    style.id = id;
    style.textContent = `
      #contact-panel .contact-actions .btn,
      #contact-panel .contact-actions a {
        gap: 8px;
      }
      #contact-panel .wa-btn-icon {
        flex: 0 0 18px;
        width: 18px;
        height: 18px;
        display: inline-block;
      }
    `;
    document.head.appendChild(style);
  }

  function attachWhatsappIcons() {
    injectWhatsappIconStyles();
    const ids = ["whatsapp-link-1", "whatsapp-link-2"];
    ids.forEach((id) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      if (btn.querySelector(".wa-btn-icon")) return;

      const labelText = (btn.textContent || "").trim();
      btn.innerHTML = `${WA_ICON_SVG}<span class="wa-btn-label">${labelText}</span>`;
    });
  }

  document.addEventListener("DOMContentLoaded", () => setTimeout(attachWhatsappIcons, 200));
  window.addEventListener("load", () => setTimeout(attachWhatsappIcons, 360));
  document.addEventListener("click", (e) => {
    if (e.target && e.target.closest("#plans-currency-bar, #plans-grid, #btn-lang")) {
      setTimeout(attachWhatsappIcons, 120);
    }
  });
})();
(() => {
  function injectWhatsappDarkThemeStyles() {
    const id = "benaa-wa-dark-theme-style";
    if (document.getElementById(id)) return;

    const style = document.createElement("style");
    style.id = id;
    style.textContent = `
      html[data-theme="dark"] #whatsapp-link-1,
      body.dark #whatsapp-link-1,
      body.dark-mode #whatsapp-link-1,
      html.dark #whatsapp-link-1 {
        background: #16a34a;
        color: #ffffff;
        border-color: #22c55e;
        box-shadow: 0 4px 14px rgba(22, 163, 74, 0.28);
      }

      html[data-theme="dark"] #whatsapp-link-2,
      body.dark #whatsapp-link-2,
      body.dark-mode #whatsapp-link-2,
      html.dark #whatsapp-link-2 {
        background: #1e293b;
        color: #f8fafc;
        border-color: rgba(148, 163, 184, 0.38);
      }

      html[data-theme="dark"] #contact-panel .contact-actions a:hover,
      body.dark #contact-panel .contact-actions a:hover,
      body.dark-mode #contact-panel .contact-actions a:hover,
      html.dark #contact-panel .contact-actions a:hover {
        filter: brightness(1.08);
      }

      html[data-theme="dark"] #plans-currency-bar .btn:not(.btn-primary),
      body.dark #plans-currency-bar .btn:not(.btn-primary),
      body.dark-mode #plans-currency-bar .btn:not(.btn-primary),
      html.dark #plans-currency-bar .btn:not(.btn-primary) {
        background: #1e293b;
        color: #e2e8f0;
        border-color: rgba(148, 163, 184, 0.32);
      }

      @media (prefers-color-scheme: dark) {
        html:not([data-theme="light"]) #whatsapp-link-1 {
          background: #16a34a;
          color: #ffffff;
          border-color: #22c55e;
        }
        html:not([data-theme="light"]) #whatsapp-link-2 {
          background: #1e293b;
          color: #f8fafc;
          border-color: rgba(148, 163, 184, 0.38);
        }
      }
    `;
    document.head.appendChild(style);
  }

  document.addEventListener("DOMContentLoaded", injectWhatsappDarkThemeStyles);
  window.addEventListener("load", injectWhatsappDarkThemeStyles);
})();
(() => {
  const COPY_CFG = {
    walletValue: "01115848902",
    instapayValue: "abnomer1212@instapay",
    instapayLink: "https://ipn.eg/S/abnomer1212/instapay/5nzhiF"
  };

  function injectCopyStyles() {
    const id = "benaa-copy-payment-style";
    if (document.getElementById(id)) return;

    const style = document.createElement("style");
    style.id = id;
    style.textContent = `
      .benaa-copy-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 10px 12px;
        margin-top: 10px;
        border-radius: 12px;
        border: 1px solid rgba(15, 23, 42, 0.14);
        background: rgba(248, 250, 252, 0.9);
      }
      .benaa-copy-meta {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
        flex: 1 1 180px;
      }
      .benaa-copy-label {
        font-size: 0.82rem;
        opacity: 0.78;
      }
      .benaa-copy-value {
        font-weight: 700;
        direction: ltr;
        unicode-bidi: isolate;
        word-break: break-all;
      }
      .benaa-copy-btn {
        padding: 8px 14px;
        border-radius: 10px;
        border: 1px solid #15803d;
        background: #15803d;
        color: #ffffff;
        font-weight: 700;
        cursor: pointer;
        flex: 0 0 auto;
      }
      .benaa-copy-btn.is-copied {
        background: #0f766e;
        border-color: #0f766e;
      }
      html[data-theme="dark"] .benaa-copy-row,
      body.dark .benaa-copy-row,
      body.dark-mode .benaa-copy-row,
      html.dark .benaa-copy-row {
        background: #1e293b;
        color: #f8fafc;
        border-color: rgba(148, 163, 184, 0.32);
      }
    `;
    document.head.appendChild(style);
  }

  function copyTextSafe(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } finally {
      document.body.removeChild(ta);
    }
  }

  function findPaymentBox(panel) {
    return (
      panel.querySelector("#payment-box, .payment-box, [data-payment-box]") ||
      Array.from(panel.querySelectorAll("div, section")).find((el) => {
        const t = el.textContent || "";
        return (t.includes("01115848902") || t.includes("abnomer1212@instapay")) && !el.classList.contains("benaa-copy-box");
      })
    );
  }

  function buildCopyRow(key, labelAr, labelEn, value, isEn) {
    const row = document.createElement("div");
    row.className = "benaa-copy-row";
    row.dataset.copyKey = key;

    const meta = document.createElement("div");
    meta.className = "benaa-copy-meta";

    const lbl = document.createElement("span");
    lbl.className = "benaa-copy-label";
    lbl.textContent = isEn ? labelEn : labelAr;

    const val = document.createElement("span");
    val.className = "benaa-copy-value";
    val.textContent = value;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "benaa-copy-btn";
    btn.textContent = isEn ? "Copy" : "نسخ";

    btn.addEventListener("click", async () => {
      await copyTextSafe(value);
      const nowEn = document.documentElement.lang === "en";
      btn.textContent = nowEn ? "Copied" : "تم النسخ";
      btn.classList.add("is-copied");
      setTimeout(() => {
        const laterEn = document.documentElement.lang === "en";
        btn.textContent = laterEn ? "Copy" : "نسخ";
        btn.classList.remove("is-copied");
      }, 1800);
    });

    meta.appendChild(lbl);
    meta.appendChild(val);
    row.appendChild(meta);
    row.appendChild(btn);
    return row;
  }

  function attachPaymentCopyButtons() {
    const panel = document.getElementById("contact-panel");
    if (!panel) return;

    const box = findPaymentBox(panel);
    if (!box) return;

    injectCopyStyles();
    const isEn = document.documentElement.lang === "en";

    let container = box.querySelector(".benaa-copy-box");
    if (!container) {
      container = document.createElement("div");
      container.className = "benaa-copy-box";
      box.appendChild(container);
    }

    container.innerHTML = "";
    container.appendChild(
      buildCopyRow("wallet", "رقم المحفظة (فودافون / محفظة)", "Wallet Number", COPY_CFG.walletValue, isEn)
    );
    container.appendChild(
      buildCopyRow("instapay", "معرّف إنستاباي", "InstaPay Handle", COPY_CFG.instapayValue, isEn)
    );
    container.appendChild(
      buildCopyRow("instapay-link", "رابط الدفع المباشر (إنستاباي)", "InstaPay Payment Link", COPY_CFG.instapayLink, isEn)
    );
  }

  document.addEventListener("DOMContentLoaded", () => setTimeout(attachPaymentCopyButtons, 220));
  window.addEventListener("load", () => setTimeout(attachPaymentCopyButtons, 400));
  document.addEventListener("click", (e) => {
    if (e.target && e.target.closest("#btn-lang, #btn-theme, #plans-currency-bar, #plans-grid")) {
      setTimeout(attachPaymentCopyButtons, 140);
    }
  });
})();
(() => {
  const STORE_ITEMS = [
    {
      id: "summary-pack",
      category: "notes",
      catAr: "مذكرات",
      catEn: "Notes",
      titleAr: "مذكرة ملخصات المسارات الأساسية",
      titleEn: "Core Tracks Summary Notes",
      tagAr: "PDF • مراجعة سريعة",
      tagEn: "PDF • Quick Revision",
      prices: { EGP: 49, SAR: 5, AED: 5, QAR: 5 }
    },
    {
      id: "question-bank",
      category: "curricula",
      catAr: "مناهج",
      catEn: "Curricula",
      titleAr: "بنك الأسئلة والاختبارات المحلولة",
      titleEn: "Solved Question Bank",
      tagAr: "مناهج + نماذج",
      tagEn: "Curricula + Models",
      prices: { EGP: 79, SAR: 8, AED: 8, QAR: 8 }
    },
    {
      id: "teacher-kit",
      category: "kits",
      catAr: "حقائب",
      catEn: "Kits",
      titleAr: "حقيبة المعلم والأسرة الشاملة",
      titleEn: "Teacher & Family Complete Kit",
      tagAr: "مذكرات + خطط متابعة",
      tagEn: "Notes + Study Planners",
      prices: { EGP: 129, SAR: 11, AED: 11, QAR: 11 }
    }
  ];

  const CURRENCY_LABELS = {
    EGP: { ar: "ج.م", en: "EGP" },
    SAR: { ar: "ر.س", en: "SAR" },
    AED: { ar: "د.إ", en: "AED" },
    QAR: { ar: "ر.ق", en: "QAR" }
  };

  const MONTHLY_KEY = "benaa_monthly_contest_v2";
  const PREFS_KEY = "benaa_contest_store_prefs_v1";
  const DAILY_CAP = 120;

  function getMonthKey() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}`;
  }

  function getDayKey() {
    const d = new Date();
    return `${getMonthKey()}-${d.getDate()}`;
  }

  function getCurrency() {
    const cur = localStorage.getItem("benaa_currency_v1") || "EGP";
    return CURRENCY_LABELS[cur] ? cur : "EGP";
  }

  function loadPrefs() {
    try {
      const raw = JSON.parse(localStorage.getItem(PREFS_KEY) || "{}");
      return {
        filter: raw.filter || "all",
        hideBoard: Boolean(raw.hideBoard),
        memberDiscount: Boolean(raw.memberDiscount)
      };
    } catch {
      return { filter: "all", hideBoard: false, memberDiscount: false };
    }
  }

  function savePrefs(prefs) {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  }

  function loadContest() {
    const month = getMonthKey();
    const day = getDayKey();
    try {
      const raw = JSON.parse(localStorage.getItem(MONTHLY_KEY) || "{}");
      if (raw.month !== month) {
        return { month, points: 50, streak: 1, activeDays: 1, lastDay: day, todayEarned: 0 };
      }
      return {
        month,
        points: Number(raw.points ?? 50),
        streak: Number(raw.streak ?? 1),
        activeDays: Number(raw.activeDays ?? 1),
        lastDay: raw.lastDay || day,
        todayEarned: raw.lastDay === day ? Number(raw.todayEarned ?? 0) : 0
      };
    } catch {
      return { month, points: 50, streak: 1, activeDays: 1, lastDay: day, todayEarned: 0 };
    }
  }

  function saveContest(data) {
    localStorage.setItem(MONTHLY_KEY, JSON.stringify(data));
  }

  function formatPrice(amount, cur, isEn, discount) {
    const finalVal = discount ? Math.max(1, Math.round(amount * 0.8)) : amount;
    const unit = isEn ? CURRENCY_LABELS[cur].en : CURRENCY_LABELS[cur].ar;
    return `${finalVal} ${unit}`;
  }

  function injectStyles() {
    const id = "benaa-contest-store-v2-style";
    if (document.getElementById(id)) return;

    const style = document.createElement("style");
    style.id = id;
    style.textContent = `
      #benaa-monthly-contest,
      #benaa-materials-store {
        margin-top: 18px;
        padding: 18px;
        border-radius: 16px;
        border: 1px solid rgba(15, 23, 42, 0.14);
        background: #ffffff;
      }
      .benaa-sec-head {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 12px;
      }
      .benaa-pill-row {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin: 10px 0 12px;
      }
      .benaa-pill {
        padding: 6px 12px;
        border-radius: 999px;
        border: 1px solid rgba(21, 128, 61, 0.35);
        background: transparent;
        color: #15803d;
        font-weight: 700;
        font-size: 0.85rem;
        cursor: pointer;
      }
      .benaa-pill.is-active {
        background: #15803d;
        color: #ffffff;
      }
      .benaa-sec-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
        gap: 12px;
        margin-top: 12px;
      }
      .benaa-card-box {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 10px;
        padding: 14px;
        border-radius: 14px;
        border: 1px solid rgba(21, 128, 61, 0.22);
        background: rgba(21, 128, 61, 0.04);
      }
      .benaa-badge {
        display: inline-block;
        font-size: 0.78rem;
        font-weight: 700;
        padding: 3px 8px;
        border-radius: 999px;
        background: rgba(21, 128, 61, 0.14);
        color: #15803d;
        width: fit-content;
      }
      .benaa-board {
        display: flex;
        flex-direction: column;
        gap: 8px;
        margin-top: 12px;
      }
      .benaa-board-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 10px 12px;
        border-radius: 12px;
        border: 1px solid rgba(15, 23, 42, 0.12);
      }
      .benaa-price {
        font-size: 1.05rem;
        font-weight: 800;
      }
      .benaa-action-row {
        display: flex;
        flex-direction: column;
        gap: 10px;
        margin-top: 14px;
      }
      @media (min-width: 640px) {
        .benaa-action-row {
          flex-direction: row;
        }
      }
      .benaa-btn {
        min-height: 42px;
        padding: 9px 14px;
        border-radius: 12px;
        font-weight: 700;
        cursor: pointer;
        border: 1px solid #15803d;
        background: #15803d;
        color: #ffffff;
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        text-align: center;
      }
      .benaa-btn.ghost {
        background: transparent;
        color: #15803d;
      }
      html[data-theme="dark"] #benaa-monthly-contest,
      html[data-theme="dark"] #benaa-materials-store,
      body.dark #benaa-monthly-contest,
      body.dark #benaa-materials-store,
      body.dark-mode #benaa-monthly-contest,
      body.dark-mode #benaa-materials-store,
      html.dark #benaa-monthly-contest,
      html.dark #benaa-materials-store {
        background: #0f172a;
        color: #f8fafc;
        border-color: rgba(148, 163, 184, 0.28);
      }
      html[data-theme="dark"] .benaa-card-box,
      html[data-theme="dark"] .benaa-board-row,
      body.dark .benaa-card-box,
      body.dark .benaa-board-row,
      body.dark-mode .benaa-card-box,
      body.dark-mode .benaa-board-row,
      html.dark .benaa-card-box,
      html.dark .benaa-board-row {
        background: #1e293b;
        border-color: rgba(148, 163, 184, 0.25);
      }
      html[data-theme="dark"] .benaa-badge,
      html[data-theme="dark"] .benaa-pill,
      body.dark .benaa-badge,
      body.dark .benaa-pill,
      body.dark-mode .benaa-badge,
      body.dark-mode .benaa-pill,
      html.dark .benaa-badge,
      html.dark .benaa-pill {
        background: rgba(74, 222, 128, 0.14);
        color: #4ade80;
        border-color: rgba(74, 222, 128, 0.4);
      }
      html[data-theme="dark"] .benaa-pill.is-active,
      body.dark .benaa-pill.is-active,
      body.dark-mode .benaa-pill.is-active,
      html.dark .benaa-pill.is-active {
        background: #16a34a;
        color: #ffffff;
      }
      html[data-theme="dark"] .benaa-btn.ghost,
      body.dark .benaa-btn.ghost,
      body.dark-mode .benaa-btn.ghost,
      html.dark .benaa-btn.ghost {
        color: #4ade80;
        border-color: #4ade80;
      }
    `;
    document.head.appendChild(style);
  }

  function renderSections() {
    const anchor = document.getElementById("contact-panel") || document.getElementById("plans-panel");
    if (!anchor) return;

    injectStyles();
    const isEn = document.documentElement.lang === "en";
    const cur = getCurrency();
    const contest = loadContest();
    const prefs = loadPrefs();

    const oldContest = document.getElementById("contest-panel");
    if (oldContest) oldContest.remove();

    let contestEl = document.getElementById("benaa-monthly-contest");
    if (!contestEl) {
      contestEl = document.createElement("section");
      contestEl.id = "benaa-monthly-contest";
      anchor.insertAdjacentElement("afterend", contestEl);
    }

    const raffleEligible = contest.activeDays >= 15;
    const leaders = [
      { name: isEn ? "Ahmed Mahmoud" : "أحمد محمود", pts: 480, tag: isEn ? "Mastery" : "إتقان" },
      { name: isEn ? "Mariam Hassan" : "مريم حسن", pts: 410, tag: isEn ? "Streak" : "مواظبة" },
      { name: isEn ? "Your Progress" : "تقدّمك الحالي", pts: contest.points, tag: `${contest.activeDays}d` }
    ].sort((a, b) => b.pts - a.pts);

    const waContest = encodeURIComponent(
      isEn
        ? `Hello Benaa Academy, monthly contest entry: ${contest.points} pts, ${contest.activeDays} active days, ${contest.streak}d streak.`
        : `مرحبًا أكاديمية بناء، مشاركة المسابقة الشهرية: ${contest.points} نقطة، ${contest.activeDays} أيام نشاط، سلسلة ${contest.streak} أيام.`
    );

    contestEl.innerHTML = `
      <div class="benaa-sec-head">
        <div>
          <h3 style="margin:0;">${isEn ? "Monthly Contest & Mixed Rewards" : "المسابقة الشهرية والجوائز المتنوعة"}</h3>
          <div style="font-size:0.9rem;opacity:0.82;">
            ${
              isEn
                ? `Raffle eligibility (15+ days): ${raffleEligible ? "Unlocked" : `${15 - contest.activeDays}d left`}`
                : `أهلية سحب المواظبين (15+ يومًا): ${raffleEligible ? "مؤهل" : `متبقي ${15 - contest.activeDays} أيام`}`
            }
          </div>
        </div>
        <strong>${isEn ? `${contest.points} pts • ${contest.streak}d streak` : `${contest.points} نقطة • ${contest.streak} أيام`}</strong>
      </div>
      <div class="benaa-sec-grid">
        <div class="benaa-card-box">
          <span class="benaa-badge">${isEn ? "1st — Mastery" : "المركز الأول — إتقان"}</span>
          <strong>${isEn ? "Free Month + Notes Voucher" : "شهر مجاني + قسيمة مذكرات"}</strong>
          <span style="font-size:0.88rem;opacity:0.85;">${isEn ? "Top points + verified certificate" : "أعلى نقاط شهرية + شهادة إنجاز"}</span>
        </div>
        <div class="benaa-card-box">
          <span class="benaa-badge">${isEn ? "2nd — Consistency" : "المركز الثاني — مواظبة"}</span>
          <strong>${isEn ? "50% Renewal + PDF Note" : "خصم 50% + مذكرة PDF"}</strong>
          <span style="font-size:0.88rem;opacity:0.85;">${isEn ? "Streak champion + badge" : "أطول استمرارية + وسام تقدير"}</span>
        </div>
        <div class="benaa-card-box">
          <span class="benaa-badge">${isEn ? "Fair Raffle" : "سحب عادل"}</span>
          <strong>${isEn ? "Curated Gift / Store Credit" : "هدية موسمية أو رصيد متجر"}</strong>
          <span style="font-size:0.88rem;opacity:0.85;">${isEn ? "For 15+ active days" : "لمن يحقق 15 يوم نشاط فأكثر"}</span>
        </div>
      </div>
      ${
        prefs.hideBoard
          ? ""
          : `<div class="benaa-board">${leaders
              .map(
                (row, i) => `
              <div class="benaa-board-row">
                <span><strong>#${i + 1}</strong> ${row.name} <small style="opacity:0.75;">(${row.tag})</small></span>
                <strong>${row.pts} ${isEn ? "pts" : "نقطة"}</strong>
              </div>`
              )
              .join("")}</div>`
      }
      <div class="benaa-action-row">
        <button type="button" class="benaa-btn" id="benaa-monthly-claim">
          ${isEn ? `Log Today (+25, cap ${DAILY_CAP}/d)` : `تسجيل نشاط اليوم (+25، حد ${DAILY_CAP}/يوم)`}
        </button>
        <button type="button" class="benaa-btn ghost" id="benaa-toggle-board">
          ${prefs.hideBoard ? (isEn ? "Show Leaderboard" : "إظهار المتصدرين") : isEn ? "Hide Leaderboard" : "إخفاء المتصدرين"}
        </button>
        <a class="benaa-btn ghost" target="_blank" rel="noopener" href="https://wa.me/201115848902?text=${waContest}">
          ${isEn ? "Submit Score" : "إرسال النتيجة"}
        </a>
      </div>
    `;

    let storeEl = document.getElementById("benaa-materials-store");
    if (!storeEl) {
      storeEl = document.createElement("section");
      storeEl.id = "benaa-materials-store";
      contestEl.insertAdjacentElement("afterend", storeEl);
    }

    const filteredItems =
      prefs.filter === "all" ? STORE_ITEMS : STORE_ITEMS.filter((item) => item.category === prefs.filter);

    const filters = [
      { id: "all", ar: "الكل", en: "All" },
      { id: "notes", ar: "مذكرات", en: "Notes" },
      { id: "curricula", ar: "مناهج", en: "Curricula" },
      { id: "kits", ar: "حقائب", en: "Kits" }
    ];

    storeEl.innerHTML = `
      <div class="benaa-sec-head">
        <div>
          <h3 style="margin:0;">${isEn ? "Notes & Curricula Store" : "متجر المذكرات والمناهج"}</h3>
          <div style="font-size:0.9rem;opacity:0.82;">
            ${isEn ? "Direct WhatsApp ordering with active currency" : "طلب مباشر عبر واتساب بالعملة المحددة"}
          </div>
        </div>
        <button type="button" class="benaa-pill ${prefs.memberDiscount ? "is-active" : ""}" id="benaa-member-discount">
          ${isEn ? "Family/Teacher 20% off" : "خصم الأسرة/المعلم 20%"}
        </button>
      </div>
      <div class="benaa-pill-row">
        ${filters
          .map(
            (f) =>
              `<button type="button" class="benaa-pill ${prefs.filter === f.id ? "is-active" : ""}" data-store-filter="${f.id}">${
                isEn ? f.en : f.ar
              }</button>`
          )
          .join("")}
      </div>
      <div class="benaa-sec-grid">
        ${filteredItems
          .map((item) => {
            const title = isEn ? item.titleEn : item.titleAr;
            const tag = isEn ? item.tagEn : item.tagAr;
            const priceLabel = formatPrice(item.prices[cur], cur, isEn, prefs.memberDiscount);
            const msg = encodeURIComponent(
              isEn
                ? `Hello Benaa Academy, order request: ${title} (${priceLabel})${prefs.memberDiscount ? " [Family/Teacher 20%]" : ""}.`
                : `مرحبًا أكاديمية بناء، طلب مادة: ${title} (${priceLabel})${prefs.memberDiscount ? " [خصم الأسرة/المعلم 20%]" : ""}.`
            );
            return `
              <div class="benaa-card-box">
                <span class="benaa-badge">${tag}</span>
                <strong>${title}</strong>
                <div class="benaa-price">${priceLabel}</div>
                <a class="benaa-btn" target="_blank" rel="noopener" href="https://wa.me/201115848902?text=${msg}">
                  ${isEn ? "Order via WhatsApp" : "طلب عبر واتساب"}
                </a>
              </div>
            `;
          })
          .join("")}
      </div>
    `;

    const claimBtn = document.getElementById("benaa-monthly-claim");
    if (claimBtn) {
      claimBtn.addEventListener("click", () => {
        const current = loadContest();
        const today = getDayKey();
        if (current.lastDay !== today) {
          current.streak += 1;
          current.activeDays += 1;
          current.lastDay = today;
          current.todayEarned = 0;
        }
        const gain = Math.min(25, Math.max(0, DAILY_CAP - current.todayEarned));
        if (gain <= 0) {
          claimBtn.textContent = isEn ? "Daily cap reached" : "وصلت للحد اليومي";
          return;
        }
        current.points += gain;
        current.todayEarned += gain;
        saveContest(current);
        renderSections();
      });
    }

    const boardBtn = document.getElementById("benaa-toggle-board");
    if (boardBtn) {
      boardBtn.addEventListener("click", () => {
        const next = loadPrefs();
        next.hideBoard = !next.hideBoard;
        savePrefs(next);
        renderSections();
      });
    }

    const discountBtn = document.getElementById("benaa-member-discount");
    if (discountBtn) {
      discountBtn.addEventListener("click", () => {
        const next = loadPrefs();
        next.memberDiscount = !next.memberDiscount;
        savePrefs(next);
        renderSections();
      });
    }

    storeEl.querySelectorAll("[data-store-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = loadPrefs();
        next.filter = btn.getAttribute("data-store-filter") || "all";
        savePrefs(next);
        renderSections();
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => setTimeout(renderSections, 260));
  window.addEventListener("load", () => setTimeout(renderSections, 450));
  document.addEventListener("click", (e) => {
    if (e.target && e.target.closest("#btn-lang, #btn-theme, #plans-currency-bar")) {
      setTimeout(renderSections, 150);
    }
  });
})();
