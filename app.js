(function () {
  const CATALOG = Array.isArray(window.BENAA_CATALOG) ? window.BENAA_CATALOG : [];
  const STORAGE_KEY = "benaa_academy_state_v1";

  const state = loadState();

  const els = {
    coursesGrid: document.getElementById("courses-grid") || document.querySelector(".grid"),
    lessonsPanel: document.getElementById("lessons-panel"),
    searchInput: document.getElementById("search-input"),
    categoryFilter: document.getElementById("category-filter"),
    countryFilter: document.getElementById("country-filter"),
    accessFilter: document.getElementById("access-filter"),
    langBtn: document.getElementById("lang-toggle"),
    themeBtn: document.getElementById("theme-toggle"),
    pointsEl: document.getElementById("points-value"),
    progressFill: document.getElementById("progress-fill"),
    toast: document.getElementById("toast")
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return {
        lang: parsed.lang === "en" ? "en" : "ar",
        dark: Boolean(parsed.dark),
        completed: Array.isArray(parsed.completed) ? parsed.completed : [],
        activeCourseId: parsed.activeCourseId || null
      };
    } catch (_) {
      return { lang: "ar", dark: false, completed: [], activeCourseId: null };
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function t(obj, fallback = "") {
    if (!obj) return fallback;
    if (typeof obj === "string") return obj;
    return obj[state.lang] || obj.ar || obj.en || fallback;
  }

  function showToast(msg) {
    if (!els.toast) return;
    els.toast.textContent = msg;
    els.toast.style.display = "block";
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      els.toast.style.display = "none";
    }, 2400);
  }

  function applyThemeAndLang() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
    document.body.classList.toggle("dark", state.dark);
    if (els.langBtn) {
      els.langBtn.textContent = state.lang === "ar" ? "English" : "العربية";
    }
  }

  function getFilteredCourses() {
    const q = (els.searchInput?.value || "").trim().toLowerCase();
    const cat = els.categoryFilter?.value || "all";
    const country = els.countryFilter?.value || "all";
    const access = els.accessFilter?.value || "all";

    return CATALOG.filter((course) => {
      if (cat !== "all" && course.category !== cat) return false;
      if (country !== "all" && course.country !== country) return false;
      if (access !== "all" && course.access !== access) return false;
      if (!q) return true;

      const title = t(course.title).toLowerCase();
      const desc = t(course.desc).toLowerCase();
      const lessonsMatch = (course.lessons || []).some((l) =>
        (t(l.title) + " " + t(l.story)).toLowerCase().includes(q)
      );
      return title.includes(q) || desc.includes(q) || lessonsMatch;
    });
  }

  function toggleLesson(lessonId, points) {
    const idx = state.completed.indexOf(lessonId);
    if (idx === -1) {
      state.completed.push(lessonId);
      showToast(state.lang === "ar" ? `تم إتمام الدرس (+${points})` : `Completed (+${points})`);
    } else {
      state.completed.splice(idx, 1);
      showToast(state.lang === "ar" ? "تم إلغاء الإتمام" : "Marked incomplete");
    }
    saveState();
    renderStats();
    renderCourses();
    renderLessonsPanel();
  }

  function renderStats() {
    const allLessons = CATALOG.flatMap((c) =>
      (c.lessons || []).map((l) => ({ ...l, points: c.points || 10 }))
    );
    const totalPoints = allLessons.reduce(
      (sum, l) => (state.completed.includes(l.id) ? sum + l.points : sum),
      0
    );
    if (els.pointsEl) els.pointsEl.textContent = String(totalPoints);

    const pct = allLessons.length
      ? Math.round((state.completed.length / allLessons.length) * 100)
      : 0;
    if (els.progressFill) els.progressFill.style.width = `${pct}%`;
  }

  function buildLessonNode(lesson, coursePoints, openStoryByDefault) {
    const isDone = state.completed.includes(lesson.id);
    const wrapper = document.createElement("div");
    wrapper.className = "lesson-item";

    const row = document.createElement("div");
    row.className = "lesson-row";

    const titleEl = document.createElement("span");
    titleEl.className = "lesson-title";
    titleEl.textContent = t(lesson.title);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = isDone ? "ghost" : "primary";
    btn.textContent = isDone
      ? (state.lang === "ar" ? "مكتمل" : "Completed")
      : (state.lang === "ar" ? `إتمام (+${coursePoints})` : `Complete (+${coursePoints})`);
    btn.addEventListener("click", () => toggleLesson(lesson.id, coursePoints));

    row.appendChild(titleEl);
    row.appendChild(btn);
    wrapper.appendChild(row);

    const storyText = t(lesson.story);
    if (storyText) {
      const storyBox = document.createElement("div");
      storyBox.className = "lesson-story";
      storyBox.textContent = storyText;
      storyBox.style.display = openStoryByDefault ? "block" : "none";

      const readBtn = document.createElement("button");
      readBtn.type = "button";
      readBtn.className = "ghost lesson-read-btn";
      readBtn.textContent = state.lang === "ar" ? "قراءة القصة" : "Read Story";
      readBtn.addEventListener("click", () => {
        const shown = storyBox.style.display !== "none";
        storyBox.style.display = shown ? "none" : "block";
        readBtn.textContent = shown
          ? (state.lang === "ar" ? "قراءة القصة" : "Read Story")
          : (state.lang === "ar" ? "إخفاء القصة" : "Hide Story");
      });

      row.insertBefore(readBtn, btn);
      wrapper.appendChild(storyBox);
    }

    return wrapper;
  }

  function renderCourses() {
    if (!els.coursesGrid) return;
    const courses = getFilteredCourses();
    els.coursesGrid.innerHTML = "";

    courses.forEach((course) => {
      const card = document.createElement("article");
      card.className = "card";

      const top = document.createElement("div");
      top.className = "card-top";

      const pill = document.createElement("span");
      pill.className = course.access === "pro" ? "pill pro" : "pill";
      pill.textContent = course.access === "pro" ? "PRO" : (state.lang === "ar" ? "مجاني" : "FREE");

      top.appendChild(pill);

      const h3 = document.createElement("h3");
      h3.textContent = t(course.title);

      const p = document.createElement("p");
      p.textContent = t(course.desc);

      const meta = document.createElement("div");
      meta.className = "card-meta";
      meta.textContent = t(course.meta);

      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "ghost";
      openBtn.textContent = state.lang === "ar" ? "فتح المسار" : "Open Track";
      openBtn.addEventListener("click", () => {
        state.activeCourseId = course.id;
        saveState();
        renderLessonsPanel();
        els.lessonsPanel?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });

      card.append(top, h3, p, meta, openBtn);

      const lessons = course.lessons || [];
      if (lessons.length) {
        const list = document.createElement("div");
        list.className = "card-lessons";
        lessons.forEach((lesson) => {
          const showStoryInline = course.id === "kids-cartoon";
          list.appendChild(buildLessonNode(lesson, course.points || 10, showStoryInline));
        });
        card.appendChild(list);
      }

      els.coursesGrid.appendChild(card);
    });
  }

  function renderLessonsPanel() {
    if (!els.lessonsPanel) return;
    const course = CATALOG.find((c) => c.id === state.activeCourseId) || CATALOG[0];
    if (!course) return;

    els.lessonsPanel.innerHTML = "";
    const title = document.createElement("h3");
    title.textContent = t(course.title);
    els.lessonsPanel.appendChild(title);

    (course.lessons || []).forEach((lesson) => {
      els.lessonsPanel.appendChild(buildLessonNode(lesson, course.points || 10, true));
    });
  }

  function bindEvents() {
    [els.searchInput, els.categoryFilter, els.countryFilter, els.accessFilter].forEach((el) => {
      el?.addEventListener("input", renderCourses);
      el?.addEventListener("change", renderCourses);
    });

    els.langBtn?.addEventListener("click", () => {
      state.lang = state.lang === "ar" ? "en" : "ar";
      saveState();
      applyThemeAndLang();
      renderStats();
      renderCourses();
      renderLessonsPanel();
    });

    els.themeBtn?.addEventListener("click", () => {
      state.dark = !state.dark;
      saveState();
      applyThemeAndLang();
    });
  }

  applyThemeAndLang();
  bindEvents();
  renderStats();
  renderCourses();
  renderLessonsPanel();
})();
