(function () {
  const catalog = window.BENAA_CATALOG || {};
  const state = {
    lang: localStorage.getItem("benaa_lang") || "ar",
    dark: localStorage.getItem("benaa_dark") === "1",
    role: localStorage.getItem("benaa_role") || "student",
    points: Number(localStorage.getItem("benaa_points") || "0"),
    completed: JSON.parse(localStorage.getItem("benaa_completed") || "[]"),
    activeCourse: null,
    deferredPrompt: null
  };

  const rolesOrder = ["student", "parent", "teacher", "admin"];
  const roleLabels = {
    ar: { student: "طالب", parent: "ولي أمر", teacher: "معلم", admin: "إدارة" },
    en: { student: "Student", parent: "Parent", teacher: "Teacher", admin: "Admin" }
  };

  function $(id) {
    return document.getElementById(id);
  }

  function pickText(val, lang) {
    if (!val) return "";
    if (typeof val === "string") return val;
    if (typeof val === "object") {
      return val[lang] || val.ar || val.en || Object.values(val)[0] || "";
    }
    return String(val);
  }

  function saveState() {
    localStorage.setItem("benaa_lang", state.lang);
    localStorage.setItem("benaa_dark", state.dark ? "1" : "0");
    localStorage.setItem("benaa_role", state.role);
    localStorage.setItem("benaa_points", String(state.points));
    localStorage.setItem("benaa_completed", JSON.stringify(state.completed));
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.dark ? "dark" : "light");
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";

    const langBtn = $("btn-lang");
    if (langBtn) langBtn.textContent = state.lang === "ar" ? "English" : "العربية";

    const roleBtn = $("btn-role");
    if (roleBtn) {
      const labels = roleLabels[state.lang] || roleLabels.ar;
      roleBtn.textContent =
        (state.lang === "ar" ? "الدور: " : "Role: ") + (labels[state.role] || state.role);
    }
  }

  function updateStats() {
    const totalLessons = Object.values(catalog).reduce(function (sum, course) {
      return sum + (Array.isArray(course.lessons) ? course.lessons.length : 0);
    }, 0);
    const doneCount = state.completed.length;
    const pct = totalLessons ? Math.min(100, Math.round((doneCount / totalLessons) * 100)) : 0;

    const pctEl = $("progress-pct");
    const barEl = $("progress-bar");
    const ptsEl = $("points-val");
    if (pctEl) pctEl.textContent = pct + "%";
    if (barEl) barEl.style.width = pct + "%";
    if (ptsEl) ptsEl.textContent = String(state.points);
  }

  function renderCourses() {
    const grid = $("courses-grid");
    if (!grid) return;
    grid.innerHTML = "";

    Object.keys(catalog).forEach(function (key) {
      const course = catalog[key] || {};
      const card = document.createElement("article");
      card.className = "card course-card";

      const title = document.createElement("h3");
      title.textContent = pickText(course.title, state.lang) || key;

      const desc = document.createElement("p");
      desc.textContent = pickText(course.description, state.lang);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = state.lang === "ar" ? "فتح المسار" : "Open Track";
      btn.addEventListener("click", function () {
        state.activeCourse = key;
        renderLessons(key);
      });

      card.appendChild(title);
      card.appendChild(desc);
      card.appendChild(btn);
      grid.appendChild(card);
    });
  }

  function renderLessons(courseKey) {
    const panel = $("lessons-panel");
    const list = $("lessons-list");
    const titleEl = $("lessons-title");
    const course = catalog[courseKey];
    if (!panel || !list || !course) return;

    panel.hidden = false;
    panel.removeAttribute("hidden");
    panel.style.setProperty("display", "block", "important");
    panel.style.setProperty("visibility", "visible", "important");
    panel.style.setProperty("opacity", "1", "important");

    if (titleEl) titleEl.textContent = pickText(course.title, state.lang) || courseKey;
    list.innerHTML = "";

    const lessons = Array.isArray(course.lessons) ? course.lessons : [];
    if (!lessons.length) {
      const empty = document.createElement("p");
      empty.textContent = state.lang === "ar"
        ? "لا توجد دروس مضافة لهذا المسار بعد."
        : "No lessons added to this track yet.";
      list.appendChild(empty);
    }

    lessons.forEach(function (lesson, idx) {

      const item = document.createElement("div");
      item.className = "lesson-item";

      const label = document.createElement("span");
      label.textContent = pickText(lesson.title, state.lang) || ("درس " + (idx + 1));

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = isDone ? "done" : "";
      btn.textContent = isDone ? "مكتمل" : "إتمام (+15)";
      btn.addEventListener("click", function () {
        if (state.completed.indexOf(id) === -1) {
          state.completed.push(id);
          state.points += 15;
          saveState();
          updateStats();
          renderLessons(courseKey);
        }
      });

      item.appendChild(label);
      item.appendChild(btn);
      list.appendChild(item);
    });
  panel.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function bindEvents() {
    const langBtn = $("btn-lang");
    if (langBtn) {
      langBtn.addEventListener("click", function () {
        state.lang = state.lang === "ar" ? "en" : "ar";
        saveState();
        applyTheme();
        renderCourses();
        if (state.activeCourse) renderLessons(state.activeCourse);
      });
    }

    const themeBtn = $("btn-theme");
    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        state.dark = !state.dark;
        saveState();
        applyTheme();
      });
    }

    const roleBtn = $("btn-role");
    if (roleBtn) {
      roleBtn.addEventListener("click", function () {
        const nextIdx = (rolesOrder.indexOf(state.role) + 1) % rolesOrder.length;
        state.role = rolesOrder[nextIdx];
        saveState();
        applyTheme();
      });
    }

        const quizBtn = $("btn-quick-quiz");
    if (quizBtn) {
      quizBtn.addEventListener("click", function () {
        const answer = prompt("اختبار سريع: ما السورة التي تبدأ بالحمد لله رب العالمين؟\n1) الفاتحة  2) الإخلاص  3) الناس");
        if (answer && (answer.trim() === "1" || answer.trim().includes("الفاتحة"))) {
          state.points += 10;
          saveState();
          updateStats();
          alert("إجابة صحيحة! تمت إضافة 10 نقاط.");
        } else if (answer !== null) {
          alert("حاول مرة أخرى — الإجابة الصحيحة هي: الفاتحة.");
        }
      });
    }

    const certBtn = $("btn-cert");
    if (certBtn) {
      certBtn.addEventListener("click", function () {
        alert("أكاديمية بناء — بناء الإنسان | النقاط الحالية: " + state.points);
      });
    }

    window.addEventListener("beforeinstallprompt", function (e) {
      e.preventDefault();
      state.deferredPrompt = e;
      const installBtn = $("btn-install");
      if (installBtn) installBtn.hidden = false;
    });

    const installBtn = $("btn-install");
    if (installBtn) {
      installBtn.addEventListener("click", function () {
        if (!state.deferredPrompt) return;
        state.deferredPrompt.prompt();
        state.deferredPrompt = null;
        installBtn.hidden = true;
      });
    }
  }

  function injectStandaloneModule(id, src) {
    if (document.getElementById(id)) return;
    const s = document.createElement("script");
    s.id = id;
    s.src = src;
    s.async = false;
    (document.body || document.documentElement).appendChild(s);
  }

  function init() {
    applyTheme();
    updateStats();
    renderCourses();
    bindEvents();

    const version = String(Date.now()).slice(-6);
    injectStandaloneModule("benaa-brand-identity-loader", "/brand_identity.js?v=" + version);
    injectStandaloneModule("benaa-daily-challenges-loader", "/daily-challenges.js?v=" + version);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

(function () {
  function loadOrdered(list, i) {
    if (i >= list.length) return;
    const src = list[i];
    if (document.querySelector('script[data-benaa-src="' + src + '"]')) {
      loadOrdered(list, i + 1);
      return;
    }
    const s = document.createElement("script");
    s.src = src;
    s.setAttribute("data-benaa-src", src);
    s.onload = function () { loadOrdered(list, i + 1); };
    s.onerror = function () { loadOrdered(list, i + 1); };
    (document.body || document.documentElement).appendChild(s);
  }

  const modules = ["./quran-data.js", "./quran-player.js", "./quran-tafsir.js"];
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      loadOrdered(modules, 0);
    });
  } else {
    loadOrdered(modules, 0);
  }
})();
