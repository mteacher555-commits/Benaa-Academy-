(function () {
  const STORAGE_KEY = "benaa_academy_state_v1";

  const state = {
    lang: "ar",
    category: "all",
    country: "all",
    query: "",
    activeCourseId: null,
    activeLessonId: null,
    completedLessons: {},
    points: 0
  };

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      if (saved.lang === "ar" || saved.lang === "en") state.lang = saved.lang;
      if (saved.completedLessons && typeof saved.completedLessons === "object") {
        state.completedLessons = saved.completedLessons;
      }
      if (typeof saved.points === "number") state.points = saved.points;
    } catch (_) {}
  }

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          lang: state.lang,
          completedLessons: state.completedLessons,
          points: state.points
        })
      );
    } catch (_) {}
  }

  function t(obj, fallback = "") {
    if (!obj) return fallback;
    if (typeof obj === "string") return obj;
    return obj[state.lang] || obj.ar || obj.en || fallback;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normalizeEmbedUrl(url) {
    if (!url) return "";
    const clean = url.trim();
    const ytMatch = clean.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`;
    const vimeoMatch = clean.match(/vimeo\.com\/(\d+)/);
    if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
    return clean;
  }

  function getCatalog() {
    return Array.isArray(window.BENAA_CATALOG) ? window.BENAA_CATALOG : [];
  }

  function findElements() {
    return {
      list: document.querySelector("#courses-list, #catalog-list, [data-courses]"),
      viewer: document.querySelector("#lesson-viewer, #course-viewer, [data-viewer]"),
      search: document.querySelector("#search-input, [data-search]"),
      categorySelect: document.querySelector("#category-filter, [data-category]"),
      countrySelect: document.querySelector("#country-filter, [data-country]"),
      langBtn: document.querySelector("#lang-toggle, [data-lang-toggle]"),
      pointsEl: document.querySelector("#points-count, [data-points]")
    };
  }

  function getFilteredCourses() {
    const q = state.query.trim().toLowerCase();
    return getCatalog().filter((course) => {
      const catOk = state.category === "all" || course.category === state.category;
      const countryOk = state.country === "all" || course.country === state.country || course.country === "global";
      const title = t(course.title).toLowerCase();
      const desc = t(course.desc).toLowerCase();
      const searchOk = !q || title.includes(q) || desc.includes(q) || String(course.id).includes(q);
      return catOk && countryOk && searchOk;
    });
  }

  function renderCourses() {
    const { list, pointsEl } = findElements();
    if (pointsEl) pointsEl.textContent = String(state.points);
    if (!list) return;

    const courses = getFilteredCourses();
    if (!courses.length) {
      list.innerHTML = `<p class="empty-state">${state.lang === "ar" ? "لا توجد مسارات مطابقة." : "No matching courses."}</p>`;
      return;
    }

    list.innerHTML = courses
      .map((course) => {
        const isActive = course.id === state.activeCourseId;
        const lessonsCount = Array.isArray(course.lessons) ? course.lessons.length : 0;
        return `
          <article class="course-card ${isActive ? "is-active" : ""}" data-course-id="${escapeHtml(course.id)}">
            <div class="course-meta">
              <span>${escapeHtml(t(course.meta, course.access || "free"))}</span>
              <span>${lessonsCount} ${state.lang === "ar" ? "دروس" : "lessons"}</span>
            </div>
            <h3>${escapeHtml(t(course.title))}</h3>
            <p>${escapeHtml(t(course.desc))}</p>
            <button type="button" class="open-course-btn" data-open-course="${escapeHtml(course.id)}">
              ${state.lang === "ar" ? "فتح المسار" : "Open Course"}
            </button>
          </article>
        `;
      })
      .join("");
  }

  function renderResources(resources) {
    if (!Array.isArray(resources) || !resources.length) {
      return `<p class="muted">${state.lang === "ar" ? "لا توجد روابط إضافية لهذا الدرس." : "No extra resources."}</p>`;
    }
    return `
      <ul class="resources-list">
        ${resources
          .map((res) => {
            const label = escapeHtml(t(res.label, res.url || "رابط"));
            const url = escapeHtml(res.url || "#");
            return `<li><a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a></li>`;
          })
          .join("")}
      </ul>
    `;
  }

  function renderLiveSection(course) {
    const live = course.live;
    if (!live && course.id !== "live-coaching-pro") return "";

    const meetingUrl = (live && live.meetingUrl) || "https://meet.jit.si/benaa-live-circle";
    const schedule = t(live && live.schedule, state.lang === "ar" ? "يوميًا" : "Daily");
    const note = t(live && live.hostNote, "");
    const customKey = `benaa_live_url_${course.id}`;
    const savedCustomUrl = localStorage.getItem(customKey) || meetingUrl;

    return `
      <section class="live-box">
        <h4>${state.lang === "ar" ? "البث المباشر وZoom / الاجتماعات" : "Live Session & Zoom"}</h4>
        <p><strong>${state.lang === "ar" ? "المواعيد:" : "Schedule:"}</strong> ${escapeHtml(schedule)}</p>
        ${note ? `<p>${escapeHtml(note)}</p>` : ""}
        <div class="live-actions">
          <a class="btn-primary" href="${escapeHtml(savedCustomUrl)}" target="_blank" rel="noopener noreferrer">
            ${state.lang === "ar" ? "دخول الغرفة المباشرة" : "Join Live Room"}
          </a>
          <a class="btn-secondary" href="https://zoom.us/join" target="_blank" rel="noopener noreferrer">Zoom</a>
          <a class="btn-secondary" href="https://meet.google.com/new" target="_blank" rel="noopener noreferrer">Google Meet</a>
        </div>
        <div class="live-custom">
          <input type="url" id="custom-live-url" value="${escapeHtml(savedCustomUrl)}" placeholder="https://zoom.us/j/..." />
          <button type="button" id="save-live-url">${state.lang === "ar" ? "حفظ الرابط" : "Save Link"}</button>
        </div>
      </section>
    `;
  }

  function renderLessonViewer() {
    const { viewer } = findElements();
    if (!viewer) return;

    const course = getCatalog().find((c) => c.id === state.activeCourseId) || getCatalog()[0];
    if (!course) {
      viewer.innerHTML = `<p>${state.lang === "ar" ? "تعذر تحميل المسارات." : "Failed to load courses."}</p>`;
      return;
    }

    state.activeCourseId = course.id;
    const lessons = Array.isArray(course.lessons) ? course.lessons : [];
    const lesson = lessons.find((l) => l.id === state.activeLessonId) || lessons[0];
    state.activeLessonId = lesson ? lesson.id : null;

    const lessonButtons = lessons
      .map((l) => {
        const key = `${course.id}:${l.id}`;
        const done = !!state.completedLessons[key];
        const active = lesson && l.id === lesson.id;
        return `
          <button type="button" class="lesson-tab ${active ? "is-active" : ""} ${done ? "is-done" : ""}" data-open-lesson="${escapeHtml(l.id)}">
            ${escapeHtml(t(l.title))} ${done ? "✓" : ""}
          </button>
        `;
      })
      .join("");

    const summaryText = t(lesson && lesson.summary, "");
    const storyText = t(lesson && lesson.story, "");
    const bodyText = storyText || summaryText || (state.lang === "ar" ? "المحتوى قيد التحديث." : "Content updating.");
    const rawVideo = (lesson && lesson.video) || "";
    const embedUrl = normalizeEmbedUrl(rawVideo);
    const resources = (lesson && lesson.resources) || course.resources || [];
    const lessonKey = lesson ? `${course.id}:${lesson.id}` : "";
    const isDone = !!(lessonKey && state.completedLessons[lessonKey]);

    viewer.innerHTML = `
      <div class="viewer-header">
        <h2>${escapeHtml(t(course.title))}</h2>
        <p>${escapeHtml(t(course.desc))}</p>
      </div>
      <div class="lessons-bar">${lessonButtons}</div>
      ${
        lesson
          ? `
        <article class="lesson-content">
          <h3>${escapeHtml(t(lesson.title))}</h3>
          ${storyText ? `<div class="story-box"><strong>${state.lang === "ar" ? "القصة:" : "Story:"}</strong><p>${escapeHtml(storyText)}</p></div>` : ""}
          ${summaryText && summaryText !== storyText ? `<p class="summary-text">${escapeHtml(summaryText)}</p>` : ""}
          ${!storyText && !summaryText ? `<p>${escapeHtml(bodyText)}</p>` : ""}
          ${
            rawVideo
              ? `
            <div class="video-box">
              <iframe src="${escapeHtml(embedUrl)}" title="${escapeHtml(t(lesson.title))}" allowfullscreen loading="lazy"></iframe>
              <a href="${escapeHtml(rawVideo)}" target="_blank" rel="noopener noreferrer">
                ${state.lang === "ar" ? "فتح الفيديو في نافذة جديدة" : "Open Video"}
              </a>
            </div>
          `
              : ""
          }
          <div class="resources-box">
            <h4>${state.lang === "ar" ? "المراجع والروابط" : "Resources & Links"}</h4>
            ${renderResources(resources)}
          </div>
          <button type="button" id="toggle-complete-btn" class="complete-btn">
            ${
              isDone
                ? state.lang === "ar"
                  ? "مكتمل ✓"
                  : "Completed ✓"
                : state.lang === "ar"
                  ? "تحديد الدرس كمكتمل"
                  : "Mark Complete"
            }
          </button>
        </article>
      `
          : `<p>${state.lang === "ar" ? "لا توجد دروس متاحة في هذا المسار." : "No lessons available."}</p>`
      }
      ${renderLiveSection(course)}
    `;

    const saveLiveBtn = document.querySelector("#save-live-url");
    if (saveLiveBtn) {
      saveLiveBtn.addEventListener("click", () => {
        const input = document.querySelector("#custom-live-url");
        if (!input) return;
        const val = input.value.trim();
        if (val) {
          localStorage.setItem(`benaa_live_url_${course.id}`, val);
          renderLessonViewer();
        }
      });
    }

    const completeBtn = document.querySelector("#toggle-complete-btn");
    if (completeBtn && lesson) {
      completeBtn.addEventListener("click", () => {
        const key = `${course.id}:${lesson.id}`;
        const reward = Number(course.points) || 10;
        if (state.completedLessons[key]) {
          delete state.completedLessons[key];
          state.points = Math.max(0, state.points - reward);
        } else {
          state.completedLessons[key] = true;
          state.points += reward;
        }
        saveState();
        renderCourses();
        renderLessonViewer();
      });
    }
  }

  function bindEvents() {
    document.addEventListener("click", (e) => {
      const courseBtn = e.target.closest("[data-open-course], .course-card");
      if (courseBtn) {
        const id = courseBtn.getAttribute("data-open-course") || courseBtn.getAttribute("data-course-id");
        if (id) {
          state.activeCourseId = id;
          state.activeLessonId = null;
          renderCourses();
          renderLessonViewer();
        }
        return;
      }

      const lessonBtn = e.target.closest("[data-open-lesson]");
      if (lessonBtn) {
        state.activeLessonId = lessonBtn.getAttribute("data-open-lesson");
        renderLessonViewer();
      }
    });

    const { search, categorySelect, countrySelect, langBtn } = findElements();
    if (search) {
      search.addEventListener("input", (e) => {
        state.query = e.target.value || "";
        renderCourses();
      });
    }
    if (categorySelect) {
      categorySelect.addEventListener("change", (e) => {
        state.category = e.target.value || "all";
        renderCourses();
      });
    }
    if (countrySelect) {
      countrySelect.addEventListener("change", (e) => {
        state.country = e.target.value || "all";
        renderCourses();
      });
    }
    if (langBtn) {
      langBtn.addEventListener("click", () => {
        state.lang = state.lang === "ar" ? "en" : "ar";
        document.documentElement.lang = state.lang;
        document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
        saveState();
        renderCourses();
        renderLessonViewer();
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    loadState();
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
    bindEvents();
    renderCourses();
    renderLessonViewer();
  });
})();
