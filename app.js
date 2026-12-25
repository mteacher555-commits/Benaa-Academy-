(function () {
  const CATALOG = Array.isArray(window.BENAA_CATALOG) ? window.BENAA_CATALOG : [];
  const STORAGE_KEY = "benaa_academy_state_v2";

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
        (t(l.title) + " " + t(l.summary) + " " + t(l.story)).toLowerCase().includes(q)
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
    titleEl.textContent = t(lesson
