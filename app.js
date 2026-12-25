(function () {
  "use strict";

  const STORAGE_KEYS = {
    lang: "benaa_lang",
    dark: "benaa_dark",
    role: "benaa_role",
    points: "benaa_points",
    completed: "benaa_completed",
    activeCourse: "benaa_active_course"
  };

  const rolesOrder = ["student", "parent", "teacher"];
  const roleLabels = {
    ar: { student: "طالب", parent: "ولي أمر", teacher: "معلم" },
    en: { student: "Student", parent: "Parent", teacher: "Teacher" }
  };

  const fallbackCatalog = {
    quran_memorization: {
      title: { ar: "تحفيظ القرآن الكريم (كامل وأجزاء)", en: "Quran Memorization" },
      desc: { ar: "حفظ متقن مع مراجعة يومية وتثبيت.", en: "Structured memorization and daily review." },
      lessons: [
        { id: "q1", title: { ar: "سورة الفاتحة — تلاوة وحفظ", en: "Al-Fatihah" } },
        { id: "q2", title: { ar: "جزء عم — خطة التثبيت", en: "Juz Amma Plan" } },
        { id: "q3", title: { ar: "مراجعة الورد الأسبوعي", en: "Weekly Revision" } }
      ]
    },
    tajweed: {
      title: { ar: "تحسين التلاوة وأحكام التجويد", en: "Tajweed & Recitation" },
      desc: { ar: "مخارج الحروف والصفات والتطبيق العملي.", en: "Articulation points and practical rules." },
      lessons: [
        { id: "t1", title: { ar: "أحكام النون الساكنة والتنوين", en: "Noon Sakinah Rules" } },
        { id: "t2", title: { ar: "المدود وأقسامها", en: "Madd Types" } }
      ]
    },
    ruqyah_adhkar: {
      title: { ar: "الرقية الشرعية الثابتة والأذكار", en: "Authentic Ruqyah & Adhkar" },
      desc: { ar: "أذكار الصباح والمساء والرقية المأثورة.", en: "Morning, evening, and prophetic supplications." },
      lessons: [
        { id: "r1", title: { ar: "أذكار الصباح والمساء", en: "Morning & Evening Adhkar" } },
        { id: "r2", title: { ar: "آيات وسور الرقية الثابتة", en: "Authentic Ruqyah Verses" } }
      ]
    }
  };

  function safeParseArray(raw) {
    try {
      const parsed = JSON.parse(raw || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  const state = {
    lang: localStorage.getItem(STORAGE_KEYS.lang) === "en" ? "en" : "ar",
    dark: localStorage.getItem(STORAGE_KEYS.dark) === "1",
    role: rolesOrder.includes(localStorage.getItem(STORAGE_KEYS.role))
      ? localStorage.getItem(STORAGE_KEYS.role)
      : "student",
    points: Number(localStorage.getItem(STORAGE_KEYS.points) || 0) || 0,
    completed: safeParseArray(localStorage.getItem(STORAGE_KEYS.completed)),
    activeCourse: localStorage.getItem(STORAGE_KEYS.activeCourse) || "",
    deferredPrompt: null
  };

  function $(id) {
    return document.getElementById(id);
  }

  function pickText(val, lang) {
    if (!val) return "";
    if (typeof val === "string") return val;
    if (typeof val === "object") {
      return val[lang] || val.ar || val.en || "";
    }
    return String(val);
  }

  function getCatalog() {
    const external = window.BENAA_CATALOG || window.catalog;
    if (external && typeof external === "object" && Object.keys(external).length) {
      return external;
    }
    return fallbackCatalog;
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEYS.lang, state.lang);
    localStorage.setItem(STORAGE_KEYS.dark, state.dark ? "1" : "0");
    localStorage.setItem(STORAGE_KEYS.role, state.role);
    localStorage.setItem(STORAGE_KEYS.points, String(state.points));
    localStorage.setItem(STORAGE_KEYS.completed, JSON.stringify(state.completed));
    localStorage.setItem(STORAGE_KEYS.activeCourse, state.activeCourse || "");
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.dark ? "dark" : "light");
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";

    const langBtn = $("btn-lang");
    if (langBtn) {
      langBtn.textContent = state.lang === "ar" ? "English" : "العربية";
    }

    const roleBtn = $("btn-role");
    if (roleBtn) {
      const label = (roleLabels[state.lang] && roleLabels[state.lang][state.role]) || state.role;
      roleBtn.textContent = (state.lang === "ar" ? "الدور: " : "Role: ") + label;
    }
  }

  function updateStats() {
    const catalog = getCatalog();
    const totalLessons = Object.keys(catalog).reduce(function (sum, key) {
      const course = catalog[key];
      const lessons = course && Array.isArray(course.lessons) ? course.lessons : [];
      return sum + lessons.length;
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

  function showLessonsPanel(panel) {
    panel.hidden = false;
    panel.removeAttribute("hidden");
    panel.style.setProperty("display", "block", "important");
    panel.style.setProperty("visibility", "visible", "important");
    panel.style.setProperty("opacity", "1", "important");
  }

  function renderLessons(courseKey) {
    const panel = $("lessons-panel");
    const list = $("lessons-list");
    const titleEl = $("lessons-title");
    const catalog = getCatalog();
    const course = catalog[courseKey];

    if (!panel || !list) return;
    showLessonsPanel(panel);

    if (!course) {
      if (titleEl) titleEl.textContent = state.lang === "ar" ? "المسار" : "Course";
      list.innerHTML = "";
      const p = document.createElement("p");
      p.textContent = state.lang === "ar"
        ? "تعذر العثور على بيانات هذا المسار."
        : "Course data not found.";
      list.appendChild(p);
      panel.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    if (titleEl) {
      titleEl.textContent = pickText(course.title, state.lang) || courseKey;
    }
    list.innerHTML = "";

         const candidates = [
      course.lessons,
      course.items,
      course.modules,
      course.units,
      fallbackCatalog[courseKey] && fallbackCatalog[courseKey].lessons
    ];
    const lessons = candidates.find(function (arr) {
      return Array.isArray(arr) && arr.length > 0;
    }) || [];

    if (!lessons.length) {
      const empty = document.createElement("p");
      empty.textContent = state.lang === "ar"
        ? "لا توجد دروس مضافة لهذا المسار بعد."
        : "No lessons added to this track yet.";
      list.appendChild(empty);
    } else {
      lessons.forEach(function (lesson, idx) {
        const lessonId = lesson && lesson.id ? lesson.id : String(idx);
        const id = courseKey + ":" + lessonId;
        const isDone = state.completed.indexOf(id) !== -1;

        const item = document.createElement("div");
        item.className = "lesson-item";

        const label = document.createElement("span");
        label.textContent = pickText(lesson && lesson.title, state.lang) || (state.lang === "ar" ? "درس" : "Lesson");

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = isDone ? "done" : "";
        btn.textContent = isDone
          ? (state.lang === "ar" ? "مكتمل" : "Completed")
          : (state.lang === "ar" ? "إتمام (+15)" : "Complete (+15)");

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
    }

    panel.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderCourses() {
    const grid = $("courses-grid");
    if (!grid) return;

    const catalog = getCatalog();
    grid.innerHTML = "";

    Object.keys(catalog).forEach(function (key) {
      const course = catalog[key];
      if (!course) return;

      const card = document.createElement("div");
      card.className = "card course-card";

      const title = document.createElement("h3");
      title.textContent = pickText(course.title, state.lang) || key;

      const desc = document.createElement("p");
      desc.textContent = pickText(course.desc, state.lang) || "";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = state.lang === "ar" ? "فتح المسار" : "Open Track";
      btn.addEventListener("click", function () {
        state.activeCourse = key;
        saveState();
        renderLessons(key);
      });

      card.appendChild(title);
      card.appendChild(desc);
      card.appendChild(btn);
      grid.appendChild(card);
    });
  }

  function bindEvents() {
    const langBtn = $("btn-lang");
    if (langBtn) {
      langBtn.addEventListener("click", function () {
        state.lang = state.lang === "ar" ? "en" : "ar";
        saveState();
        applyTheme();
        renderCourses();
        updateStats();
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
        const question = state.lang === "ar"
          ? "اختبار سريع: ما السورة التي تبدأ بالحمد لله رب العالمين؟\n1) الفاتحة  2) الإخلاص  3) الناس"
          : "Quick Quiz: Which Surah starts with Al-Hamdu Lillah?\n1) Al-Fatihah  2) Al-Ikhlas  3) An-Nas";

        const answer = prompt(question);
        if (answer === null) return;

        const clean = answer.trim().toLowerCase();
        const isCorrect =
          clean === "1" ||
          clean.indexOf("الفاتحة") !== -1 ||
          clean.indexOf("fatihah") !== -1;

        if (isCorrect) {
          state.points += 10;
          saveState();
          updateStats();
          alert(state.lang === "ar" ? "إجابة صحيحة! تمت إضافة 10 نقاط." : "Correct! +10 points added.");
        } else {
          alert(state.lang === "ar" ? "حاول مرة أخرى — الإجابة الصحيحة هي: الفاتحة." : "Try again — Correct answer: Al-Fatihah.");
        }
      });
    }

    const certBtn = $("btn-cert");
    if (certBtn) {
      certBtn.addEventListener("click", function () {
        alert(
          (state.lang === "ar" ? "أكاديمية بناء — بناء الإنسان | النقاط الحالية: " : "Benaa Academy | Current Points: ") +
          state.points
        );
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

    const version = String(Date.now());
    injectStandaloneModule("benaa-brand-mod", "./brand.js?v=" + version);
    injectStandaloneModule("benaa-daily-mod", "./daily-challenges.js?v=" + version);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  (function loadExtraModules() {
    const modules = ["./quran-data.js"];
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
      s.onload = function () {
        renderCourses();
        updateStats();
        if (state.activeCourse) renderLessons(state.activeCourse);
        loadOrdered(list, i + 1);
      };
      s.onerror = function () {
        loadOrdered(list, i + 1);
      };
      (document.body || document.documentElement).appendChild(s);
    }

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", function () {
        loadOrdered(modules, 0);
      });
    } else {
      loadOrdered(modules, 0);
    }
  })();
})();
