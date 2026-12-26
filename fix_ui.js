(function () {
  var DICT = {
    ar: {
      title: "أكاديمية بناء — بناء الإنسان",
      sub: "منصة تعليمية شاملة • PWA • مجاني + اشتراكات اختيارية",
      langBtn: "English",
      roleBtn: "الدور: طالب",
      openCourse: "فتح المسار",
      quizTitle: "الاختبار السريع (+10 نقاط)",
      qLabel: "سؤال سريع:",
      qText: "ما أفضل طريقة لتثبيت الحفظ اليومي؟",
      optOk: "ورد ثابت ومراجعة منتظمة",
      optBad: "الحفظ العشوائي",
      okMsg: "أحسنت! تمت إضافة +10 نقاط.",
      badMsg: "جرّب الخيار الآخر."
    },
    en: {
      title: "Benaa Academy — Building the Human",
      sub: "Comprehensive learning platform • PWA • Free + optional plans",
      langBtn: "العربية",
      roleBtn: "Role: Student",
      openCourse: "Open Track",
      quizTitle: "Quick Quiz (+10 pts)",
      qLabel: "Quick Question:",
      qText: "What is the best way for daily memorization?",
      optOk: "Steady portion & regular review",
      optBad: "Random cramming",
      okMsg: "Great! +10 points added.",
      badMsg: "Try the other option."
    }
  };

  function byId(id) {
    return document.getElementById(id);
  }

  function translatePage(lang) {
    var d = DICT[lang] || DICT.ar;
    var brandTitle = document.querySelector(".brand-title");
    var brandSub = document.querySelector(".brand-sub");
    var btnLang = byId("btn-lang") || byId("btn-l");
    var btnRole = byId("btn-role");
    var lessonsTitle = byId("lessons-title");

    if (brandTitle) brandTitle.textContent = d.title;
    if (brandSub) brandSub.textContent = d.sub;
    if (btnLang) btnLang.textContent = d.langBtn;
    if (btnRole) btnRole.textContent = d.roleBtn;

    document.querySelectorAll("#courses-grid .btn, #courses-grid button").forEach(function (el) {
      if (/فتح المسار|open track/i.test(el.textContent || "")) {
        el.textContent = d.openCourse;
      }
    });

    if (lessonsTitle && /اختبار|quiz/i.test(lessonsTitle.textContent || "")) {
      lessonsTitle.textContent = d.quizTitle;
    }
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
