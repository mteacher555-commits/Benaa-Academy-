(function () {
  var DICT = {
    ar: {
      title: "أكاديمية بناء — بناء الإنسان",
      sub: "منصة تعليمية شاملة • PWA • مجاني + اشتراكات اختيارية",
      langBtn: "English",
      roleBtn: "الدور: طالب",
      heroHeading: "تعلّم بعمق، واحفظ بإتقان، وتابع تقدّمك من أي جهاز",
      heroDesc:
        "محتوى أساسي مجاني للجميع في القرآن الكريم، الرقية الشرعية، المناهج الخليجية والعربية، اللغة الإنجليزية، تعليم الأطفال، الصحة والبرمجة — مع اشتراكات اختيارية للمتابعة المباشرة وتقارير أولياء الأمور.",
      copySummary: "نسخ ملخص التقدم",
      savedLabel: "الإنجاز المحفوظ:",
      openCourse: "فتح المسار",
      freeWord: "مجاني",
      lessonsWord: "دروس",
      quizTitle: "الاختبار السريع (+10 نقاط)",
      qLabel: "سؤال سريع:",
      qText: "ما أفضل طريقة لتثبيت الحفظ اليومي؟",
      optOk: "ورد ثابت ومراجعة منتظمة",
      optBad: "الحفظ العشوائي",
      okMsg: "أحسنت! تمت إضافة +10 نقاط.",
      badMsg: "جرّب الخيار الآخر.",
      openVideoExt: "فتح الفيديو خارجيًا",
      refsLabel: "المراجع والروابط:",
      mushaf: "مصحف المدينة النبوية",
      completeLesson: "إتمام الدرس (+نقاط)",
      liveHeading: "البث المباشر و Zoom",
      liveDesc: "Zoom يوميًا 6:00 و9:00 مساءً — يمكن ربط غرفة Jitsi أو Meet أو Zoom.",
      enterLive: "دخول البث المباشر",
      saveLink: "حفظ الرابط"
    },
    en: {
      title: "Benaa Academy — Building the Human",
      sub: "Comprehensive learning platform • PWA • Free + optional plans",
      langBtn: "العربية",
      roleBtn: "Role: Student",
      heroHeading: "Learn deeply, memorize with mastery, and track progress from any device",
      heroDesc:
        "Free core content for everyone in Quran, Ruqyah, Gulf & Arab curricula, English, kids learning, health, and coding — with optional plans for live follow-up and parent reports.",
      copySummary: "Copy Progress Summary",
      savedLabel: "Saved Progress:",
      openCourse: "Open Track",
      freeWord: "Free",
      lessonsWord: "lessons",
      quizTitle: "Quick Quiz (+10 pts)",
      qLabel: "Quick Question:",
      qText: "What is the best way for daily memorization?",
      optOk: "Steady portion & regular review",
      optBad: "Random cramming",
      okMsg: "Great! +10 points added.",
      badMsg: "Try the other option.",
      openVideoExt: "Open video externally",
      refsLabel: "References & links:",
      mushaf: "Madinah Mushaf",
      completeLesson: "Complete lesson (+pts)",
      liveHeading: "Live & Zoom",
      liveDesc: "Zoom daily at 6:00 PM & 9:00 PM — link a Jitsi, Meet, or Zoom room.",
      enterLive: "Join live session",
      saveLink: "Save link"
    }
  };

  var LESSON_TEXT_EN = {
    "القرآن الكريم — حفظ ومراجعة منظمة": "Holy Quran — Structured Memorization & Review",
    "الدرس 1: خطة الحفظ": "Lesson 1: Memorization Plan",
    "ورد يومي ثابت ومراجعة أسبوعية.": "Steady daily portion and weekly review."
  };

  var LESSON_TEXT_AR = {};
  Object.keys(LESSON_TEXT_EN).forEach(function (k) {
    LESSON_TEXT_AR[LESSON_TEXT_EN[k]] = k;
  });

  var COURSE_MAP = {
    "quran-hifz": { title: "Holy Quran", desc: "Structured memorization & review" },
    "quran-tajweed": { title: "Tajweed & Recitation", desc: "Articulation points & rules" },
    "ruqyah-guide": { title: "Ruqyah & Remembrances", desc: "Verified daily remembrances" },
    "curr-gulf": { title: "Gulf Curricula", desc: "Summaries & practice tests" },
    "curr-arab": { title: "Arab Curricula", desc: "Subjects & exams organization" },
    "english-academy": { title: "English Language", desc: "Basics & conversation" },
    "programming-tech": { title: "Programming & Tech", desc: "Web fundamentals" },
    "kids-cartoon": { title: "Kids Corner", desc: "Educational stories" }
  };

  function byId(id) {
    return document.getElementById(id);
  }

  function saveOriginalTexts() {
    document.querySelectorAll("#courses-grid .course-card, #courses-grid article").forEach(function (card, idx) {
      if (card.dataset.origAr) return;
      var h = card.querySelector("h3");
      var p = card.querySelector("p");
      var meta = card.querySelector(".course-meta");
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

    document.querySelectorAll("#courses-grid .course-card, #courses-grid article").forEach(function (card) {
      var h = card.querySelector("h3");
      var p = card.querySelector("p");
      var meta = card.querySelector(".course-meta");
      var btn = card.querySelector(".btn, button");
      var key = card.dataset.courseKey;

      if (lang === "en" && key && COURSE_MAP[key]) {
        if (h) h.textContent = COURSE_MAP[key].title;
        if (p) p.textContent = COURSE_MAP[key].desc;
        if (meta) {
          var spans = meta.querySelectorAll("span");
          if (spans[0]) spans[0].textContent = d.freeWord;
          if (spans[1]) {
            var num = (spans[1].textContent || "").match(/\d+/);
            spans[1].textContent = (num ? num[0] + " " : "") + d.lessonsWord;
          }
        }
      } else if (card.dataset.origAr) {
        try {
          var orig = JSON.parse(card.dataset.origAr);
          if (h && orig.h) h.textContent = orig.h;
          if (p && orig.p) p.textContent = orig.p;
          if (meta && orig.meta) meta.innerHTML = orig.meta;
        } catch (_) {}
      }

      if (btn && /فتح المسار|open track/i.test(btn.textContent || "")) {
        btn.textContent = d.openCourse;
      }
    });
  }

  function translateLessonPanel(lang) {
    var panel = byId("lessons-panel");
    if (!panel) return;
    var d = DICT[lang] || DICT.ar;
    var map = lang === "en" ? LESSON_TEXT_EN : LESSON_TEXT_AR;

    panel.querySelectorAll("h2, h3, p, a, button, strong, li").forEach(function (el) {
      if (el.children.length > 0) return;
      var txt = (el.textContent || "").trim();
      if (map[txt]) {
        el.textContent = map[txt];
        return;
      }
      if (/فتح الفيديو خارجيًا|open video externally/i.test(txt)) el.textContent = d.openVideoExt;
      else if (/المراجع والروابط|references & links/i.test(txt)) el.textContent = d.refsLabel;
      else if (/مصحف المدينة النبوية|madinah mushaf/i.test(txt)) el.textContent = d.mushaf;
      else if (/إتمام الدرس|complete lesson/i.test(txt)) el.textContent = d.completeLesson;
      else if (/البث المباشر و zoom|live & zoom/i.test(txt)) el.textContent = d.liveHeading;
      else if (/zoom يوميًا|zoom daily/i.test(txt)) el.textContent = d.liveDesc;
      else if (/دخول البث المباشر|join live session/i.test(txt)) el.textContent = d.enterLive;
      else if (/حفظ الرابط|save link/i.test(txt)) el.textContent = d.saveLink;
    });
  }

  function translatePage(lang) {
    var d = DICT[lang] || DICT.ar;
    var brandTitle = document.querySelector(".brand-title");
    var brandSub = document.querySelector(".brand-sub");
    var btnLang = byId("btn-lang") || byId("btn-l");
    var btnRole = byId("btn-role");
    var heroH2 = document.querySelector(".hero h2");
    var heroP = document.querySelector(".hero p");
    var lessonsTitle = byId("lessons-title");

    if (brandTitle) brandTitle.textContent = d.title;
    if (brandSub) brandSub.textContent = d.sub;
    if (btnLang) btnLang.textContent = d.langBtn;
    if (btnRole) btnRole.textContent = d.roleBtn;
    if (heroH2) heroH2.textContent = d.heroHeading;
    if (heroP) heroP.textContent = d.heroDesc;

    document.querySelectorAll("button, a").forEach(function (el) {
      var txt = (el.textContent || "").trim();
      if (/نسخ ملخص التقدم|copy progress summary/i.test(txt)) {
        el.textContent = d.copySummary;
      }
    });

    document.querySelectorAll("*").forEach(function (el) {
      if (el.children.length === 0 && /الإنجاز المحفوظ:|saved progress:/i.test(el.textContent || "")) {
        var m = (el.textContent || "").match(/(\d+)\s*$/);
        el.textContent = d.savedLabel + " " + (m ? m[1] : "0");
      }
    });

    if (lessonsTitle && /اختبار|quiz/i.test(lessonsTitle.textContent || "")) {
      lessonsTitle.textContent = d.quizTitle;
    }

    translateCourses(lang);
    translateLessonPanel(lang);
  }

  function applyLang(lang) {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    translatePage(lang);
    try {
      var raw = localStorage.getItem("benaa_academy_state_v1");
      var st = raw ? JSON.parse(raw) : {};
      st.lang = lang;
      localStorage.setItem("benaa_academy_state_v1", JSON.stringify(st));
    } catch (_) {}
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
    if (titleEl) {
      titleEl.textContent = d.quizTitle;
    }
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
          try {
            var raw = localStorage.getItem("benaa_academy_state_v1");
            var st = raw ? JSON.parse(raw) : {};
            st.points = nextPts;
            localStorage.setItem("benaa_academy_state_v1", JSON.stringify(st));
          } catch (_) {}
          fb.textContent = d.okMsg;
        } else {
          fb.textContent = d.badMsg;
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    saveOriginalTexts();
    var panel = byId("lessons-panel");
    if (panel && typeof MutationObserver !== "undefined") {
      var obs = new MutationObserver(function () {
        if (document.documentElement.lang === "en") {
          translateLessonPanel("en");
        }
      });
      obs.observe(panel, { childList: true, subtree: true });
    }
    if (document.documentElement.lang === "en") {
      translatePage("en");
    }
  });

  document.addEventListener("click", function (e) {
    var target = e.target && e.target.closest ? e.target.closest("button, a") : null;
    if (!target) return;

    var id = target.id || "";
    var text = (target.textContent || "").trim();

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
    }
  }, true);
})();
