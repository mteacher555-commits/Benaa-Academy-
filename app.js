(function () {
  const CATALOG = Array.isArray(window.BENAA_CATALOG) ? window.BENAA_CATALOG : [];
  const STORAGE_KEY = "benaa_academy_state_v3";

  const state = loadState();

  const els = {
    coursesGrid: document.getElementById("courses-grid") || document.querySelector(".grid"),
    lessonsPanel: document.getElementById("lessons-panel"),
    lessonsList: document.getElementById("lessons-list") || document.getElementById("lessons-panel"),
    lessonsTitle: document.getElementById("lessons-title"),
    langBtn: document.getElementById("btn-l") || document.getElementById("lang-toggle"),
    themeBtn: document.getElementById("btn-t") || document.getElementById("theme-toggle"),
    resetBtn: document.getElementById("btn-r"),
    pointsEl: document.getElementById("points-val") || document.getElementById("points-value"),
    progressBar: document.getElementById("progress-bar") || document.getElementById("progress-fill"),
    progressPct: document.getElementById("progress-pct"),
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

  function isSafeUrl(url) {
    if (typeof url !== "string") return false;
    const trimmed = url.trim();
    return /^https?:\/\//i.test(trimmed) || trimmed.startsWith("/");
  }

  function getYouTubeEmbedUrl(url) {
    if (!isSafeUrl(url)) return null;
    try {
      const u = new URL(url.trim());
      if (u.hostname.includes("youtu.be")) {
        const id = u.pathname.replace("/", "").trim();
        return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
      }
      if (u.hostname.includes("youtube.com")) {
        const v = u.searchParams.get("v");
        if (v) return `https://www.youtube-nocookie.com/embed/${v}`;
        const parts = u.pathname.split("/").filter(Boolean);
        const embedIdx = parts.indexOf("embed");
        if (embedIdx !== -1 && parts[embedIdx + 1]) {
          return `https://www.youtube-nocookie.com/embed/${parts[embedIdx + 1]}`;
        }
      }
      return null;
    } catch (_) {
      return null;
    }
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
    if (els.progressBar) els.progressBar.style.width = `${pct}%`;
    if (els.progressPct) els.progressPct.textContent = `${pct}%`;
  }

  function buildVideoNode(videoUrl, videoTitle) {
    if (!isSafeUrl(videoUrl)) return null;
    const box = document.createElement("div");
    box.className = "lesson-video";

    const ytEmbed = getYouTubeEmbedUrl(videoUrl);
    if (ytEmbed) {
      const iframe = document.createElement("iframe");
      iframe.src = ytEmbed;
      iframe.title = videoTitle || "Lesson Video";
      iframe.loading = "lazy";
      iframe.allow =
        "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      iframe.allowFullscreen = true;
      box.appendChild(iframe);
      return box;
    }

    const video = document.createElement("video");
    video.src = videoUrl.trim();
    video.controls = true;
    video.preload = "metadata";
    box.appendChild(video);
    return box;
  }

  function buildResourcesNode(resources) {
    const valid = (Array.isArray(resources) ? resources : []).filter((r) => r && isSafeUrl(r.url));
    if (!valid.length) return null;

    const box = document.createElement("div");
    box.className = "lesson-resources";

    valid.forEach((res) => {
      const link = document.createElement("a");
      link.className = "resource-link";
      link.href = res.url.trim();
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = t(res.label) || (state.lang === "ar" ? "فتح المصدر" : "Open Resource");
      box.appendChild(link);
    });

    return box;
  }

  function buildLiveNode(live, courseTitle) {
    if (!live || typeof live !== "object") return null;

    const box = document.createElement("div");
    box.className = "lesson-live";

    const heading = document.createElement("div");
    heading.className = "live-title";
    heading.textContent = state.lang === "ar" ? "البث والاجتماع المباشر" : "Live Class & Meeting";
    box.appendChild(heading);

    const scheduleText = t(live.schedule);
    if (scheduleText) {
      const sched = document.createElement("div");
      sched.className = "live-meta";
      sched.textContent = scheduleText;
      box.appendChild(sched);
    }

    const actions = document.createElement("div");
    actions.className = "lesson-actions";

    const roomUrl = isSafeUrl(live.meetingUrl)
      ? live.meetingUrl.trim()
      : (live.roomId ? `https://meet.jit.si/${encodeURIComponent(live.roomId)}` : "");

    if (roomUrl) {
      const platformBtn = document.createElement("a");
      platformBtn.className = "resource-link live-primary";
      platformBtn.href = roomUrl;
      platformBtn.target = "_blank";
      platformBtn.rel = "noopener noreferrer";
      platformBtn.textContent = state.lang === "ar" ? "دخول غرفة المنصة" : "Join Platform Room";
      actions.appendChild(platformBtn);
    }

    if (isSafeUrl(live.zoomUrl)) {
      const zoomBtn = document.createElement("a");
      zoomBtn.className = "resource-link";
      zoomBtn.href = live.zoomUrl.trim();
      zoomBtn.target = "_blank";
      zoomBtn.rel = "noopener noreferrer";
      zoomBtn.textContent = "Zoom";
      actions.appendChild(zoomBtn);
    }

    if (isSafeUrl(live.meetUrl)) {
      const meetBtn = document.createElement("a");
      meetBtn.className = "resource-link";
      meetBtn.href = live.meetUrl.trim();
      meetBtn.target = "_blank";
      meetBtn.rel = "noopener noreferrer";
      meetBtn.textContent = "Google Meet";
      actions.appendChild(meetBtn);
    }

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "ghost";
    copyBtn.textContent = state.lang === "ar" ? "نسخ رابط الجلسة" : "Copy Link";
    copyBtn.addEventListener("click", async () => {
      const targetLink = roomUrl || live.zoomUrl || live.meetUrl || "";
      const payload = `${courseTitle}${scheduleText ? " — " + scheduleText : ""}\n${targetLink}`.trim();
      try {
        await navigator.clipboard.writeText(payload);
        showToast(state.lang === "ar" ? "تم نسخ رابط الجلسة" : "Session link copied");
      } catch (_) {
        showToast(state.lang === "ar" ? "تعذر النسخ تلقائيًا" : "Copy failed");
      }
    });
    actions.appendChild(copyBtn);

    box.appendChild(actions);

    const noteText = t(live.hostNote);
    if (noteText) {
      const note = document.createElement("p");
      note.className = "lesson-summary";
      note.textContent = noteText;
      box.appendChild(note);
    }

    return box;
  }

  function buildLessonNode(lesson, coursePoints, openMediaByDefault) {
    const isDone = state.completed.includes(lesson.id);
    const wrapper = document.createElement("div");
    wrapper.className = "lesson-item";

    const titleEl = document.createElement("div");
    titleEl.className = "lesson-title";
    titleEl.textContent = t(lesson.title);
    wrapper.appendChild(titleEl);

    const actions = document.createElement("div");
    actions.className = "lesson-actions";

    const doneBtn = document.createElement("button");
    doneBtn.type = "button";
    doneBtn.className = isDone ? "ghost" : "primary";
    doneBtn.textContent = isDone
      ? (state.lang === "ar" ? "مكتمل" : "Completed")
      : (state.lang === "ar" ? `إتمام (+${coursePoints})` : `Complete (+${coursePoints})`);
    doneBtn.addEventListener("click", () => toggleLesson(lesson.id, coursePoints));

    const storyText = t(lesson.story);
    let storyBox = null;

    if (storyText) {
      storyBox = document.createElement("div");
      storyBox.className = "lesson-story";
      storyBox.textContent = storyText;
      storyBox.style.display = openMediaByDefault ? "block" : "none";

      const readBtn = document.createElement("button");
      readBtn.type = "button";
      readBtn.className = "ghost lesson-read-btn";
      readBtn.textContent = openMediaByDefault
        ? (state.lang === "ar" ? "إخفاء القصة" : "Hide Story")
        : (state.lang === "ar" ? "قراءة القصة" : "Read Story");
      readBtn.addEventListener("click", () => {
        const shown = storyBox.style.display !== "none";
        storyBox.style.display = shown ? "none" : "block";
        readBtn.textContent = shown
          ? (state.lang === "ar" ? "قراءة القصة" : "Read Story")
          : (state.lang === "ar" ? "إخفاء القصة" : "Hide Story");
      });
      actions.appendChild(readBtn);
    }

    const videoBox = buildVideoNode(lesson.video, t(lesson.title));
    if (videoBox) {
      videoBox.style.display = openMediaByDefault ? "block" : "none";

      const vidBtn = document.createElement("button");
      vidBtn.type = "button";
      vidBtn.className = "ghost lesson-video-btn";
      vidBtn.textContent = openMediaByDefault
        ? (state.lang === "ar" ? "إخفاء الفيديو" : "Hide Video")
        : (state.lang === "ar" ? "مشاهدة الفيديو" : "Watch Video");
      vidBtn.addEventListener("click", () => {
        const shown = videoBox.style.display !== "none";
        videoBox.style.display = shown ? "none" : "block";
        vidBtn.textContent = shown
          ? (state.lang === "ar" ? "مشاهدة الفيديو" : "Watch Video")
          : (state.lang === "ar" ? "إخفاء الفيديو" : "Hide Video");
      });
      actions.appendChild(vidBtn);
    }

    actions.appendChild(doneBtn);
    wrapper.appendChild(actions);

    const summaryText = t(lesson.summary);
    if (summaryText) {
      const summaryBox = document.createElement("p");
      summaryBox.className = "lesson-summary";
      summaryBox.textContent = summaryText;
      wrapper.appendChild(summaryBox);
    }

    if (storyBox) wrapper.appendChild(storyBox);
    if (videoBox) wrapper.appendChild(videoBox);

    const resourcesNode = buildResourcesNode(lesson.resources);
    if (resourcesNode) wrapper.appendChild(resourcesNode);

    const liveNode = buildLiveNode(lesson.live, "");
    if (liveNode) wrapper.appendChild(liveNode);

    return wrapper;
  }

  function renderCourses() {
    if (!els.coursesGrid) return;
    els.coursesGrid.innerHTML = "";

    if (!CATALOG.length) {
      els.coursesGrid.textContent =
        state.lang === "ar" ? "تعذر تحميل المسارات." : "Unable to load tracks.";
      return;
    }

    CATALOG.forEach((course) => {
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

      const courseLive = buildLiveNode(course.live, t(course.title));
      if (courseLive) card.appendChild(courseLive);

      const lessons = course.lessons || [];
      if (lessons.length) {
        const list = document.createElement("div");
        list.className = "card-lessons";
        lessons.forEach((lesson) => {
          const openInline = course.id === "kids-cartoon";
          list.appendChild(buildLessonNode(lesson, course.points || 10, openInline));
        });
        card.appendChild(list);
      }

      els.coursesGrid.appendChild(card);
    });
  }

  function renderLessonsPanel() {
    if (!els.lessonsList) return;
    const course = CATALOG.find((c) => c.id === state.activeCourseId) || CATALOG[0];
    if (!course) return;

    if (els.lessonsTitle) {
      els.lessonsTitle.textContent = t(course.title);
    }

    els.lessonsList.innerHTML = "";
    const courseLive = buildLiveNode(course.live, t(course.title));
    if (courseLive) els.lessonsList.appendChild(courseLive);

    (course.lessons || []).forEach((lesson) => {
      els.lessonsList.appendChild(buildLessonNode(lesson, course.points || 10, true));
    });
  }

  function bindEvents() {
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

    els.resetBtn?.addEventListener("click", () => {
      state.completed = [];
      saveState();
      renderStats();
      renderCourses();
      renderLessonsPanel();
      showToast(state.lang === "ar" ? "تمت إعادة ضبط التقدم" : "Progress reset");
    });
  }

  applyThemeAndLang();
  bindEvents();
  renderStats();
  renderCourses();
  renderLessonsPanel();
})();
