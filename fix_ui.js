(function () {
  function byId(id) {
    return document.getElementById(id);
  }

  function applyLang(lang) {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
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
    var isAr = document.documentElement.dir !== "ltr";

    if (panel) {
      panel.style.display = "block";
      panel.hidden = false;
    }
    if (titleEl) {
      titleEl.textContent = isAr ? "الاختبار السريع (+10 نقاط)" : "Quick Quiz (+10 pts)";
    }
    var target = listEl || panel;
    if (!target) return;

    target.innerHTML =
      '<div class="card" id="benaa-quick-quiz" style="margin-top:12px">' +
        "<p><strong>" + (isAr ? "سؤال سريع:" : "Quick Question:") + "</strong> " +
        (isAr ? "ما أفضل طريقة لتثبيت الحفظ اليومي؟" : "Best way for daily memorization?") + "</p>" +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">' +
          '<button type="button" class="btn q-opt" data-ok="1">' + (isAr ? "ورد ثابت ومراجعة منتظمة" : "Steady portion & review") + "</button>" +
          '<button type="button" class="btn q-opt" data-ok="0">' + (isAr ? "الحفظ العشوائي" : "Random cramming") + "</button>" +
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
          fb.textContent = isAr ? "أحسنتِ! تمت إضافة +10 نقاط." : "Great! +10 pts added.";
        } else {
          fb.textContent = isAr ? "جرّبي الخيار الآخر." : "Try the other option.";
        }
      });
    });
  }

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
