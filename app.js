(function () {
  const STORAGE_KEY = "benaa_academy_state_v2";

  const state = {
    lang: "ar",
    activeCourseId: null,
    activeLessonId: null,
    completed: {},
    points: 0
  };

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      if (saved.lang === "ar" || saved.lang === "en") state.lang = saved.lang;
      if (saved.completed && typeof saved.completed === "object") state.completed = saved.completed;
      if (typeof saved.points === "number") state.points = saved.points;
    } catch (_) {}
  }

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ lang: state.lang, completed: state.completed, points: state.points })
      );
    } catch (_) {}
  }

  function t(val, fallback = "") {
    if (!val) return fallback;
    if (typeof val === "string") return val;
    return val[state.lang] || val.ar || val.en || fallback;
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function toEmbedUrl(url) {
    if (!url) return "";
    const u = url.trim();
    const yt = u.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
    const vm = u.match(/vimeo\.com\/(\d+)/);
    if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
    return u;
  }

  function catalog() {
    return Array.isArray(window.BENAA_CATALOG) ? window.BENAA_CATALOG : [];
  }

  function updateStats() {
    const courses = catalog();
    const totalLessons = courses.reduce((sum, c) => sum + (Array.isArray(c.lessons) ? c.lessons.length : 0), 0);
    const doneCount = Object.keys(state.completed).filter((k) => state.completed[k]).length;
    const pct = totalLessons ? Math.min(100, Math.round((doneCount / totalLessons) * 100)) : 0;

    const pctEl = document.getElementById("progress-pct");
    const barEl = document.getElementById("progress-bar");
    const ptsEl = document.getElementById("points-val");

    if (pctEl) pctEl.textContent = `${pct}%`;
    if (barEl) barEl.style.width = `${pct}%`;
    if (ptsEl) ptsEl.textContent = String(state.points);
  }

  function renderCoursesGrid() {
    const grid = document.getElementById("courses-grid");
    if (!grid) return;

    const courses = catalog();
    if (!courses.length) {
      grid.innerHTML = `<p class="card">${state.lang === "ar" ? "تعذر تحميل المسارات." : "Failed to load courses."}</p>`;
      return;
    }

    grid.innerHTML = courses
      .map((c) => {
        const count = Array.isArray(c.lessons) ? c.lessons.length : 0;
        return `
          <article class="card course-card" data-course-id="${esc(c.id)}">
            <div class="course-meta">
              <span>${esc(t(c.meta, c.access || "free"))}</span>
              <span>${count} ${state.lang === "ar" ? "دروس" : "lessons"}</span>
            </div>
            <h3>${esc(t(c.title))}</h3>
            <p>${esc(t(c.desc))}</p>
            <button type="button" class="btn" data-open-course="${esc(c.id)}">
              ${state.lang === "ar" ? "فتح المسار" : "Open Course"}
            </button>
          </article>
        `;
      })
      .join("");
  }

  function renderResourcesHtml(resources) {
    if (!Array.isArray(resources) || !resources.length) {
      return `<p class="muted">${state.lang === "ar" ? "لا توجد روابط إضافية في هذا الدرس." : "No extra links."}</p>`;
    }
    return `
      <ul class="resources-list">
        ${resources
          .map((r) => {
            const label = esc(t(r.label, r.url || "رابط"));
            const url = esc(r.url || "#");
            return `<li><a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a></li>`;
          })
          .join("")}
      </ul>
    `;
  }

  function renderLiveHtml(course) {
    const live = course.live || {};
    const key = `benaa_live_${course.id}`;
    const savedUrl = localStorage.getItem(key) || live.meetingUrl || "https://meet.jit.si/benaa-live-circle";
    const schedule = t(live.schedule, state.lang === "ar" ? "يوميًا 6:00 و9:00 مساءً" : "Daily 6 PM & 9 PM");
    const note = t(live.hostNote, state.lang === "ar" ? "يمكن ربط غرفة Zoom أو Meet أو Jitsi." : "Connect Zoom, Meet, or Jitsi.");

    return `
      <section class="card live-panel" style="margin-top:16px">
        <h3>${state.lang === "ar" ? "البث المباشر وZoom" : "Live Class & Zoom"}</h3>
        <p>${esc(schedule)} — ${esc(note)}</p>
        <div class="actions" style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">
          <a class="btn" href="${esc(savedUrl)}" target="_blank" rel="noopener noreferrer">
            ${state.lang === "ar" ? "دخول البث المباشر" : "Join Live"}
          </a>
          <a class="btn" href="https://zoom.us/join" target="_blank" rel="noopener noreferrer">Zoom</a>
          <a class="btn" href="https://meet.google.com/new" target="_blank" rel="noopener noreferrer">Google Meet</a>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <input id="live-url-input" type="url" value="${esc(savedUrl)}" placeholder="https://zoom.us/j/..." style="flex:1;min-width:200px" />
          <button type="button" id="save-live-btn" class="btn">
            ${state.lang === "ar" ? "حفظ الرابط" : "Save Link"}
          </button>
        </div>
      </section>
    `;
  }

  function renderLessonsPanel() {
    const panel = document.getElementById("lessons-panel");
    const titleEl = document.getElementById("lessons-title");
    const listEl = document.getElementById("lessons-list");
    if (!panel || !listEl) return;

    const course = catalog().find((c) => c.id === state.activeCourseId) || catalog()[0];
    if (!course) return;

    state.activeCourseId = course.id;
    const lessons = Array.isArray(course.lessons) ? course.lessons : [];
    const lesson = lessons.find((l) => l.id === state.activeLessonId) || lessons[0];
    state.activeLessonId = lesson ? lesson.id : null;

    if (titleEl) titleEl.textContent = `${t(course.title)} — ${t(course.desc)}`;

    const tabs = lessons
      .map((l) => {
        const key = `${course.id}:${l.id}`;
        const done = !!state.completed[key];
        const active = lesson && l.id === lesson.id;
        return `
          <button type="button" class="btn ${active ? "is-active" : ""}" data-open-lesson="${esc(l.id)}">
            ${esc(t(l.title))} ${done ? "✓" : ""}
          </button>
        `;
      })
      .join("");

    const story = t(lesson && lesson.story, "");
    const summary = t(lesson && lesson.summary, "");
    const videoRaw = (lesson && lesson.video) || "";
    const embed = toEmbedUrl(videoRaw);
    const resources = (lesson && lesson.resources) || course.resources || [];
    const doneKey = lesson ? `${course.id}:${lesson.id}` : "";
    const isDone = !!(doneKey && state.completed[doneKey]);

    listEl.innerHTML = `
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">${tabs}</div>
      ${
        lesson
          ? `
        <article class="card">
          <h3>${esc(t(lesson.title))}</h3>
          ${story ? `<p><strong>${state.lang === "ar" ? "القصة:" : "Story:"}</strong> ${esc(story)}</p>` : ""}
          ${summary ? `<p>${esc(summary)}</p>` : ""}
          ${
            videoRaw
              ? `
            <div style="margin:12px 0">
              <iframe src="${esc(embed)}" style="width:100%;aspect-ratio:16/9;border:0;border-radius:10px" allowfullscreen loading="lazy"></iframe>
              <a href="${esc(videoRaw)}" target="_blank" rel="noopener noreferrer">
                ${state.lang === "ar" ? "فتح الفيديو خارجيًا" : "Open Video"}
              </a>
            </div>
          `
              : `<p class="muted">${state.lang === "ar" ? "أضيفي رابط فيديو داخل حقل video في catalog.js لعرض المشغل." : "Add video URL in catalog.js."}</p>`
          }
          <div style="margin-top:10px">
            <strong>${state.lang === "ar" ? "المراجع والروابط:" : "Resources:"}</strong>
            ${renderResourcesHtml(resources)}
          </div>
          <button type="button" id="btn-toggle-done" class="btn" style="margin-top:12px">
            ${isDone ? (state.lang === "ar" ? "مكتمل ✓" : "Completed ✓") : state.lang === "ar" ? "إتمام الدرس (+نقاط)" : "Complete (+pts)"}
          </button>
        </article>
      `
          : ""
      }
      ${renderLiveHtml(course)}
    `;

    const saveBtn = document.getElementById("save-live-btn");
    if (saveBtn) {
      saveBtn.addEventListener("click", () => {
        const inp = document.getElementById("live-url-input");
        if (inp && inp.value.trim()) {
          localStorage.setItem(`benaa_live_${course.id}`, inp.value.trim());
          renderLessonsPanel();
        }
      });
    }

    const doneBtn = document.getElementById("btn-toggle-done");
    if (doneBtn && lesson) {
      doneBtn.addEventListener("click", () => {
        const key = `${course.id}:${lesson.id}`;
        const pts = Number(course.points) || 10;
        if (state.completed[key]) {
          delete state.completed[key];
          state.points = Math.max(0, state.points - pts);
        } else {
          state.completed[key] = true;
          state.points += pts;
        }
        saveState();
        updateStats();
        renderLessonsPanel();
      });
    }
  }

  function openQuickQuiz() {
    const listEl = document.getElementById("lessons-list");
    const titleEl = document.getElementById("lessons-title");
    if (!listEl) return;
      const panelEl = document.getElementById("lessons-panel");
  if (panelEl) {
    panelEl.style.display = "block";
    panelEl.hidden = false;
    panelEl.scrollIntoView({ behavior: "smooth", block: "start" });
  }

    if (titleEl) titleEl.textContent = state.lang === "ar" ? "الاختبار السريع" : "Quick Quiz";

    listEl.innerHTML = `
      <div class="card" id="quiz-box">
        <p><strong>1.</strong> ${state.lang === "ar" ? "ما أول خطوة لتثبيت الحفظ اليومي؟" : "First step for daily memorization?"}</p>
        <button type="button" class="btn quiz-ans" data-ok="1">${state.lang === "ar" ? "ورد ثابت ومراجعة منتظمة" : "Steady portion & review"}</button>
        <button type="button" class="btn quiz-ans" data-ok="0">${state.lang === "ar" ? "الحفظ العشوائي دون مراجعة" : "Random cramming"}</button>
        <p id="quiz-result" style="margin-top:10px"></p>
      </div>
    `;

    listEl.querySelectorAll(".quiz-ans").forEach((btn) => {
      btn.addEventListener("click", () => {
        const ok = btn.getAttribute("data-ok") === "1";
        const res = document.getElementById("quiz-result");
        if (ok) {
          state.points += 5;
          saveState();
          updateStats();
          if (res) res.textContent = state.lang === "ar" ? "إجابة صحيحة! +5 نقاط" : "Correct! +5 pts";
        } else if (res) {
          res.textContent = state.lang === "ar" ? "حاولي مرة أخرى." : "Try again.";
        }
      });
    });
  }

  function bindUi() {
    document.addEventListener("click", (e) => {
      const courseBtn = e.target.closest("[data-open-course], .course-card");
      if (courseBtn) {
        const id = courseBtn.getAttribute("data-open-course") || courseBtn.getAttribute("data-course-id");
        if (id) {
          state.activeCourseId = id;
          state.activeLessonId = null;
          renderLessonsPanel();
          document.getElementById("lessons-panel")?.scrollIntoView({ behavior: "smooth" });
        }
        return;
      }

      const lessonBtn = e.target.closest("[data-open-lesson]");
      if (lessonBtn) {
        state.activeLessonId = lessonBtn.getAttribute("data-open-lesson");
        renderLessonsPanel();
      }
    });

    document.getElementById("btn-quick")?.addEventListener("click", openQuickQuiz);
    document.getElementById("btn-cert")?.addEventListener("click", () => {
      alert(
        state.lang === "ar"
          ? `شهادة أكاديمية بناء — إجمالي نقاطك: ${state.points}`
          : `Benaa Academy Certificate — Points: ${state.points}`
      );
    });
    document.getElementById("btn-l")?.addEventListener("click", () => {
      state.lang = state.lang === "ar" ? "en" : "ar";
      document.documentElement.lang = state.lang;
      document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
      saveState();
      renderCoursesGrid();
      renderLessonsPanel();
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    loadState();
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
    bindUi();
    updateStats();
    renderCoursesGrid();
    renderLessonsPanel();
  });
    document.addEventListener("click", function (e) {
    var btn = e.target && e.target.closest ? e.target.closest("#btn-quick, [data-quick-quiz]") : null;
    if (!btn) return;
    e.preventDefault();

    var panel = document.getElementById("lessons-panel");
    var titleEl = document.getElementById("lessons-title");
    var listEl = document.getElementById("lessons-list");

    if (panel) panel.style.display = "block";
    if (titleEl) titleEl.textContent = state.lang === "ar" ? "الاختبار السريع (+10 نقاط)" : "Quick Quiz (+10 pts)";

    var target = listEl || panel;
    if (!target) {
      alert(state.lang === "ar" ? "الاختبار السريع: ما أول خطوة لتثبيت الحفظ؟" : "Quick Quiz");
      return;
    }

    var quizHtml =
      '<div class="card" id="benaa-quick-quiz" style="margin-top:12px">' +
        '<p><strong>' + (state.lang === "ar" ? "سؤال سريع:" : "Quick Question:") + "</strong> " +
        (state.lang === "ar" ? "ما أفضل طريقة لتثبيت الحفظ اليومي؟" : "Best way for daily memorization?") + "</p>" +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">' +
          '<button type="button" class="btn q-opt" data-ok="1">' + (state.lang === "ar" ? "ورد ثابت ومراجعة منتظمة" : "Steady portion & review") + "</button>" +
          '<button type="button" class="btn q-opt" data-ok="0">' + (state.lang === "ar" ? "الحفظ العشوائي" : "Random cramming") + "</button>" +
        "</div>" +
        '<p id="q-feedback" style="margin-top:10px;font-weight:600"></p>' +
      "</div>";

    if (listEl) {
      listEl.innerHTML = quizHtml;
    } else {
      panel.insertAdjacentHTML("afterbegin", quizHtml);
    }

    panel && panel.scrollIntoView({ behavior: "smooth", block: "start" });

    var box = document.getElementById("benaa-quick-quiz");
    if (box) {
      box.querySelectorAll(".q-opt").forEach(function (opt) {
        opt.addEventListener("click", function () {
          var ok = opt.getAttribute("data-ok") === "1";
          var fb = document.getElementById("q-feedback");
          if (ok) {
            state.points = (Number(state.points) || 0) + 10;
            saveState();
            updateStats();
            if (fb) fb.textContent = state.lang === "ar" ? "أحسنتِ! تمت إضافة +10 نقاط." : "Great! +10 pts added.";
          } else if (fb) {
            fb.textContent = state.lang === "ar" ? "جرّبي الخيار الآخر." : "Try the other option.";
          }
        });
      });
    }
  });

})();
