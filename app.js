(function () {
  const catalog = window.BENAA_CATALOG || [];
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
    ar: { student: "طالب", parent: "ولي أمر", teacher: "معلم/محفظ", admin: "مدير عام" },
    en: { student: "Student", parent: "Parent", teacher: "Teacher", admin: "Admin" }
  };

  function toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.style.display = "block";
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.style.display = "none"; }, 3200);
  }

  function applyTheme() {
    document.body.classList.toggle("dark", state.dark);
    localStorage.setItem("benaa_dark", state.dark ? "1" : "0");
  }

  function applyLang() {
    const isEn = state.lang === "en";
    document.documentElement.lang = isEn ? "en" : "ar";
    document.documentElement.dir = isEn ? "ltr" : "rtl";
    localStorage.setItem("benaa_lang", state.lang);

    document.getElementById("btn-lang").textContent = isEn ? "العربية" : "English";
    document.getElementById("brand-title").textContent = isEn ? "Benaa Academy" : "أكاديمية بناء";
    document.getElementById("brand-sub").textContent = isEn
      ? "Comprehensive PWA • Free + Optional Coaching"
      : "منصة تعليمية شاملة • PWA • مجاني + اشتراكات اختيارية";
    document.getElementById("hero-title").textContent = isEn
      ? "Learn deeply, memorize steadily, and track progress anywhere"
      : "تعلّم بعمق، واحفظ بإتقان، وتابع تقدّمك من أي جهاز";
    document.getElementById("hero-desc").textContent = isEn
      ? "Free core tracks across Quran, Ruqyah, Gulf & Arab curricula, English, Arabic for non-natives, programming, and health—plus optional live coaching and parent reports."
      : "محتوى أساسي مجاني للجميع في القرآن الكريم، الرقية الشرعية، المناهج الخليجية والعربية، اللغة الإنجليزية، تعليم الأعاجم، البرمجة، والصحة — مع اشتراكات اختيارية للمتابعة المباشرة وتقارير أولياء الأمور.";
    document.getElementById("btn-start-quiz").textContent = isEn ? "Quick Challenge (+10 pts)" : "اختبار سريع (+10 نقاط)";
    document.getElementById("btn-certificate").textContent = isEn ? "Issue Certificate" : "إصدار شهادة إنجاز";
    document.getElementById("lbl-progress").textContent = isEn ? "Overall Progress" : "نسبة الإنجاز العام";
    document.getElementById("lbl-points").textContent = isEn ? "Points Earned" : "النقاط المكتسبة";
    document.getElementById("lbl-completed").textContent = isEn ? "Completed Units" : "الوحدات المكتملة";
    document.getElementById("catalog-heading").textContent = isEn ? "Tracks & Departments Catalog" : "كتالوج المسارات والأقسام";
    document.getElementById("filter-search").placeholder = isEn ? "Search tracks or subjects..." : "ابحث عن مسار أو مادة...";
    document.getElementById("btn-role").textContent = (isEn ? "Role: " : "الدور: ") + roleLabels[state.lang][state.role];
  }

  function updateStats() {
    const total = catalog.length || 1;
    const done = state.completed.length;
    const pct = Math.min(100, Math.round((done / total) * 100));
    document.getElementById("progress-pct").textContent = pct + "%";
    document.getElementById("progress-bar").style.width = pct + "%";
    document.getElementById("points-val").textContent = String(state.points);
    document.getElementById("completed-val").textContent = done + " / " + catalog.length;
  }

  function renderCatalog() {
    const q = (document.getElementById("filter-search").value || "").trim().toLowerCase();
    const cat = document.getElementById("filter-category").value;
    const country = document.getElementById("filter-country").value;
    const access = document.getElementById("filter-access").value;
    const grid = document.getElementById("catalog-grid");
    const isEn = state.lang === "en";

    const items = catalog.filter((item) => {
      if (cat !== "all" && item.category !== cat) return false;
      if (country !== "all" && item.country !== country) return false;
      if (access !== "all" && item.access !== access) return false;
      const hay = (item.title.ar + " " + item.title.en + " " + item.desc.ar + " " + item.desc.en).toLowerCase();
      return !q || hay.includes(q);
    });

    document.getElementById("catalog-count").textContent =
      (isEn ? "Showing " : "عدد المسارات: ") + items.length;

    grid.innerHTML = "";
    items.forEach((item) => {
      const isDone = state.completed.includes(item.id);
      const card = document.createElement("article");
      card.className = "card";
      const badgeText = item.access === "pro"
        ? (isEn ? "Optional Plan" : "اشتراك اختياري")
        : (isEn ? "Free" : "مجاني");
      card.innerHTML = `
        <div class="card-top">
          <span class="pill ${item.access === "pro" ? "pro" : ""}">${badgeText}</span>
          <span class="brand-sub">${isDone ? (isEn ? "✓ Completed" : "✓ مكتمل") : "+" + item.points + " pts"}</span>
        </div>
        <h3>${isEn ? item.title.en : item.title.ar}</h3>
        <p>${isEn ? item.desc.en : item.desc.ar}</p>
        <div class="card-meta">
          <span>${isEn ? item.meta.en : item.meta.ar}</span>
          <button type="button" class="ghost" data-open="${item.id}">${isEn ? "Open" : "فتح المسار"}</button>
        </div>
      `;
      card.querySelector("[data-open]").addEventListener("click", () => openCourse(item));
      grid.appendChild(card);
    });
  }

  const dlg = document.getElementById("course-dialog");
  function openCourse(item) {
    state.activeCourse = item;
    const isEn = state.lang === "en";
    document.getElementById("dlg-title").textContent = isEn ? item.title.en : item.title.ar;
    document.getElementById("dlg-desc").textContent = isEn ? item.desc.en : item.desc.ar;
    document.getElementById("dlg-extra").textContent =
      (isEn ? "Reward: +" : "النقاط: +") + item.points + " • " + (isEn ? item.meta.en : item.meta.ar);
    dlg.showModal();
  }

  document.getElementById("dlg-close").addEventListener("click", () => dlg.close());
  document.getElementById("dlg-complete").addEventListener("click", () => {
    const item = state.activeCourse;
    if (!item) return;
    if (!state.completed.includes(item.id)) {
      state.completed.push(item.id);
      state.points += item.points;
      localStorage.setItem("benaa_completed", JSON.stringify(state.completed));
      localStorage.setItem("benaa_points", String(state.points));
      updateStats();
      renderCatalog();
      toast(state.lang === "en" ? "Unit marked complete!" : "تم تسجيل إتمام الوحدة وحفظ النقاط.");
    }
    dlg.close();
  });

  document.getElementById("btn-start-quiz").addEventListener("click", () => {
    state.points += 10;
    localStorage.setItem("benaa_points", String(state.points));
    updateStats();
    toast(state.lang === "en" ? "+10 challenge points added!" : "تمت إضافة 10 نقاط تحدٍ.");
  });

  document.getElementById("btn-certificate").addEventListener("click", () => {
    const pct = Math.min(100, Math.round((state.completed.length / (catalog.length || 1)) * 100));
    alert(
      state.lang === "en"
        ? `Benaa Academy Progress Certificate
Role: ${roleLabels.en[state.role]}
Progress: ${pct}%
Points: ${state.points}`
        : `شهادة متابعة — أكاديمية بناء
الدور: ${roleLabels.ar[state.role]}
نسبة الإنجاز: ${pct}%
النقاط: ${state.points}`
    );
  });

  document.getElementById("btn-lang").addEventListener("click", () => {
    state.lang = state.lang === "ar" ? "en" : "ar";
    applyLang();
    renderCatalog();
  });

  document.getElementById("btn-theme").addEventListener("click", () => {
    state.dark = !state.dark;
    applyTheme();
  });

  document.getElementById("btn-role").addEventListener("click", () => {
    const idx = rolesOrder.indexOf(state.role);
    state.role = rolesOrder[(idx + 1) % rolesOrder.length];
    localStorage.setItem("benaa_role", state.role);
    applyLang();
    toast(state.lang === "en" ? "Role switched." : "تم تبديل الدور النشط.");
  });

  ["filter-search", "filter-category", "filter-country", "filter-access"].forEach((id) => {
    document.getElementById(id).addEventListener("input", renderCatalog);
    document.getElementById(id).addEventListener("change", renderCatalog);
  });

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    state.deferredPrompt = e;
    document.getElementById("btn-install").style.display = "inline-block";
  });

  document.getElementById("btn-install").addEventListener("click", async () => {
    if (!state.deferredPrompt) return;
    state.deferredPrompt.prompt();
    await state.deferredPrompt.userChoice;
    state.deferredPrompt = null;
    document.getElementById("btn-install").style.display = "none";
  });

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  applyTheme();
  applyLang();
  updateStats();
  renderCatalog();
})();
(function () {
  function loadOrdered(list, i) {
    if (i >= list.length) return;
    var src = list[i];
    if (document.querySelector('script[data-benaa-src="' + src + '"]')) {
      loadOrdered(list, i + 1);
      return;
    }
    var s = document.createElement('script');
    s.src = src;
    s.setAttribute('data-benaa-src', src);
    s.onload = function () { loadOrdered(list, i + 1); };
    s.onerror = function () { loadOrdered(list, i + 1); };
    document.body.appendChild(s);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      loadOrdered(['./quran-data.js', './quran-tafsir.js', './quran-player.js'], 0);
    });
  } else {
    loadOrdered(['./quran-data.js', './quran-tafsir.js', './quran-player.js'], 0);
  }
})();
(function () {
  if (document.getElementById('benaa-brand-identity-loader')) return;
  var s = document.createElement('script');
  s.id = 'benaa-brand-identity-loader';
  s.src = '/brand_identity.js';
  s.defer = true;
  document.head.appendChild(s);
})();
