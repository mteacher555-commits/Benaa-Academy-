(() => {
  "use strict";

  const KEY = "benaa_en_course_v1";
  const FALLBACK_DATA = {
    levels: ["A1", "A2", "B1", "B2"],
    questions: [
      { q: "I ___ a student.", opts: ["am", "is", "are"], ans: 0, lvl: "A1" }
    ],
    lessons: [
      {
        id: "a1-be", level: "A1", audio: "",
        titleAr: "التعارف والفعل To Be", titleEn: "Introductions & To Be",
        explainAr: "نستخدم am مع I، وis مع المفرد، وare مع الجمع.",
        explainEn: "Use am with I, is with singular, and are with plural.",
        vocab: [{ en: "student", ar: "طالب" }],
        examples: [{ en: "I am Sara from Egypt.", ar: "أنا سارة من مصر." }],
        quiz: { q: "They ___ ready.", opts: ["am", "is", "are"], ans: 2 }
      }
    ]
  };

  const DATA = window.BENAA_EN_DATA && Array.isArray(window.BENAA_EN_DATA.lessons)
    ? window.BENAA_EN_DATA
    : FALLBACK_DATA;

  const LEVELS = Array.isArray(DATA.levels) && DATA.levels.length ? DATA.levels : ["A1", "A2", "B1", "B2"];
  const QUESTIONS = Array.isArray(DATA.questions) && DATA.questions.length ? DATA.questions : FALLBACK_DATA.questions;
  const LESSONS = DATA.lessons;

  let activeAudio = null;

  const loadState = () => {
    try {
      return Object.assign(
        {
          tab: "lessons",
          levelFilter: "ALL",
          level: LEVELS[0],
          lessonIdx: 0,
          completed: [],
          testIdx: 0,
          testScore: 0,
          testDone: false,
          quizFeedback: ""
        },
        JSON.parse(localStorage.getItem(KEY) || "{}")
      );
    } catch {
      return {
        tab: "lessons", levelFilter: "ALL", level: LEVELS[0],
        lessonIdx: 0, completed: [], testIdx: 0, testScore: 0, testDone: false, quizFeedback: ""
      };
    }
  };

  const saveState = (st) => {
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {}
  };

  const setSpeakingUi = (speaking) => {
    const avatar = document.getElementById("beb-avatar");
    if (avatar) avatar.classList.toggle("is-talking", speaking);
  };

  const stopAudio = () => {
    if (activeAudio) {
      activeAudio.pause();
      activeAudio = null;
    }
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingUi(false);
  };

  const pickMaleVoice = (langPrefix) => {
    if (!("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    const matching = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith(langPrefix));
    const maleHint = matching.find((v) => /male|man|daniel|arthur|david|george|ryan|tarik|hamed/i.test(v.name));
    return maleHint || matching[0] || null;
  };

  const speakTts = (text, lang = "en-US", pitch = 0.88) => {
    if (!("speechSynthesis" in window)) return;
    const u = new SpeechSynthesisUtterance(text);
    const voice = pickMaleVoice(lang.slice(0, 2).toLowerCase());
    if (voice) u.voice = voice;
    u.lang = lang;
    u.pitch = pitch;
    u.rate = 0.92;
    u.onstart = () => setSpeakingUi(true);
    u.onend = () => setSpeakingUi(false);
    u.onerror = () => setSpeakingUi(false);
    setSpeakingUi(true);
    window.speechSynthesis.speak(u);
  };

  const speak = (text, opts = {}) => {
    const { audioUrl = "", lang = "en-US", pitch = 0.88 } = opts;
    stopAudio();
    if (audioUrl) {
      setSpeakingUi(true);
      activeAudio = new Audio(audioUrl);
      activeAudio.onended = () => setSpeakingUi(false);
      activeAudio.onerror = () => speakTts(text, lang, pitch);
      activeAudio.play().catch(() => speakTts(text, lang, pitch));
      return;
    }
    speakTts(text, lang, pitch);
  };

  const scoreToLevel = (score) => {
    const ratio = score / Math.max(1, QUESTIONS.length);
    if (ratio <= 0.25) return "A1";
    if (ratio <= 0.5) return "A2";
    if (ratio <= 0.75) return "B1";
    return "B2";
  };

  const avatarSvg = (en) => `
    <div class="beb-tutor" id="beb-avatar">
      <svg viewBox="0 0 96 96" width="72" height="72" aria-hidden="true">
        <line x1="48" y1="6" x2="48" y2="20" stroke="#15803d" stroke-width="4" stroke-linecap="round"/>
        <circle cx="48" cy="6" r="5" fill="#22c55e"/>
        <rect x="20" y="20" width="56" height="46" rx="14" fill="#1e293b" stroke="#15803d" stroke-width="3"/>
        <rect x="12" y="34" width="8" height="18" rx="4" fill="#475569"/>
        <rect x="76" y="34" width="8" height="18" rx="4" fill="#475569"/>
        <circle cx="37" cy="40" r="5.5" fill="#38bdf8"/>
        <circle cx="59" cy="40" r="5.5" fill="#38bdf8"/>
        <rect class="beb-mouth" x="34" y="53" width="28" height="6" rx="3" fill="#4ade80"/>
        <path d="M24 88 C26 74, 70 74, 72 88 Z" fill="#15803d"/>
        <polygon points="48,76 43,84 53,84" fill="#f8fafc"/>
      </svg>
      <div>
        <strong>${en ? "Mr. Benaa (AI Tutor)" : "الأستاذ بناء (الروبوت الشارح)"}</strong>
        <div class="beb-status">${en ? `${LESSONS.length} lessons • Vocab • Audio` : `${LESSONS.length} دروس • مفردات • صوت`}</div>
      </div>
    </div>
  `;

  const injectStyle = () => {
    if (document.getElementById("benaa-en-course-style")) return;
    const s = document.createElement("style");
    s.id = "benaa-en-course-style";
    s.textContent = `
      #benaa-en-bot{max-width:920px;margin:16px auto;padding:16px;border-radius:16px;border:1px solid rgba(148,163,184,.35);background:rgba(255,255,255,.95);color:#0f172a;display:grid;gap:12px}
      html[data-theme="dark"] #benaa-en-bot,body.dark #benaa-en-bot{background:#0f172a;color:#f8fafc;border-color:rgba(148,163,184,.25)}
      .beb-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between}
      .beb-btn{min-height:38px;padding:7px 12px;border-radius:10px;border:1px solid #15803d;background:#15803d;color:#fff;font-weight:700;cursor:pointer}
      .beb-btn.sec{background:transparent;color:#15803d}
      html[data-theme="dark"] .beb-btn.sec,body.dark .beb-btn.sec{color:#4ade80;border-color:#4ade80}
      .beb-box{padding:12px;border-radius:12px;border:1px solid rgba(148,163,184,.28);display:grid;gap:8px}
      .beb-ex{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px;border-radius:8px;background:rgba(148,163,184,.12)}
      .beb-vocab{display:flex;flex-wrap:wrap;gap:8px}
      .beb-chip{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:999px;border:1px solid rgba(148,163,184,.35);font-size:.9rem}
      .beb-chip button{border:none;background:none;cursor:pointer;font-size:1rem;padding:0}
      .beb-tutor{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:14px;background:rgba(21,128,61,.08);border:1px solid rgba(21,128,61,.25)}
      .beb-tutor .beb-status{font-size:.85rem;opacity:.85}
      .beb-tutor.is-talking svg{animation:bebBounce .55s ease-in-out infinite alternate}
      .beb-tutor.is-talking .beb-mouth{animation:bebMouth .28s ease-in-out infinite alternate;transform-origin:48px 56px}
      @keyframes bebBounce{from{transform:translateY(0)}to{transform:translateY(-3px)}}
      @keyframes bebMouth{from{transform:scaleY(.6)}to{transform:scaleY(1.8)}}
    `;
    document.head.appendChild(s);
  };

  const render = () => {
    injectStyle();
    let box = document.getElementById("benaa-en-bot");
    if (!box) {
      box = document.createElement("section");
      box.id = "benaa-en-bot";
      (document.querySelector("main") || document.body).appendChild(box);
    }

    const en = document.documentElement.lang === "en" || document.documentElement.dir === "ltr";
    const st = loadState();
    const safeIdx = Math.min(Math.max(0, st.lessonIdx), LESSONS.length - 1);
    const current = LESSONS[safeIdx];
    const visibleLessons = st.levelFilter === "ALL"
      ? LESSONS
      : LESSONS.filter((l) => l.level === st.levelFilter);

    const navHtml = `
      ${avatarSvg(en)}
      <div class="beb-row">
        <strong>${en ? "Benaa English Academy" : "أكاديمية بناء — منهج الإنجليزية"}</strong>
        <div class="beb-row">
          <button type="button" class="beb-btn ${st.tab === "lessons" ? "" : "sec"}" data-tab="lessons">${en ? "Lessons" : "الدروس"}</button>
          <button type="button" class="beb-btn ${st.tab === "test" ? "" : "sec"}" data-tab="test">${en ? "Placement Test" : "تحديد المستوى"}</button>
          <button type="button" class="beb-btn sec" id="beb-stop">${en ? "Stop Audio" : "إيقاف الصوت"}</button>
        </div>
      </div>
      <div class="beb-row">
        <span>${en ? "Level" : "المستوى"}: <strong>${st.level}</strong> • ${en ? "Completed" : "المكتمل"}: <strong>${st.completed.length}/${LESSONS.length}</strong></span>
        <div class="beb-row">
          <button type="button" class="beb-btn ${st.levelFilter === "ALL" ? "" : "sec"}" data-filter="ALL">${en ? "All" : "الكل"}</button>
          ${LEVELS.map((lvl) => `<button type="button" class="beb-btn ${st.levelFilter === lvl ? "" : "sec"}" data-filter="${lvl}">${lvl}</button>`).join("")}
        </div>
      </div>
      <div class="beb-row" style="justify-content:flex-start;">
        ${visibleLessons.map((l) => {
          const realIdx = LESSONS.findIndex((x) => x.id === l.id);
          return `<button type="button" class="beb-btn ${realIdx === safeIdx ? "" : "sec"}" data-pick="${realIdx}">${l.level}: ${en ? l.titleEn : l.titleAr}</button>`;
        }).join("")}
      </div>
    `;

    if (st.tab === "test") {
      if (st.testDone) {
        const lvl = scoreToLevel(st.testScore);
        const idx = Math.max(0, LESSONS.findIndex((l) => l.level === lvl));
        box.innerHTML = `
          ${navHtml}
          <div class="beb-box">
            <strong>${en ? "Result" : "النتيجة"}: ${st.testScore} / ${QUESTIONS.length} (${lvl})</strong>
            <div class="beb-row">
              <button type="button" class="beb-btn" id="beb-go-lesson">${en ? "Start Recommended Lesson" : "ابدأ الدرس المناسب"}</button>
              <button type="button" class="beb-btn sec" id="beb-retry">${en ? "Retake Test" : "إعادة الاختبار"}</button>
            </div>
          </div>
        `;
        box.querySelector("#beb-go-lesson")?.addEventListener("click", () => {
          stopAudio();
          saveState({ ...st, tab: "lessons", levelFilter: lvl, level: lvl, lessonIdx: idx, quizFeedback: "" });
          render();
        });
        box.querySelector("#beb-retry")?.addEventListener("click", () => {
          stopAudio();
          saveState({ ...st, testIdx: 0, testScore: 0, testDone: false });
          render();
        });
      } else {
        const q = QUESTIONS[st.testIdx] || QUESTIONS[0];
        box.innerHTML = `
          ${navHtml}
          <div class="beb-box">
            <span>${st.testIdx + 1} / ${QUESTIONS.length} (${q.lvl})</span>
            <strong dir="ltr">${q.q}</strong>
            <div class="beb-row" dir="ltr">
              ${q.opts.map((o, i) => `<button type="button" class="beb-btn sec" data-tans="${i}">${o}</button>`).join("")}
            </div>
          </div>
        `;
        box.querySelectorAll("[data-tans]").forEach((b) => b.addEventListener("click", () => {
          const picked = Number(b.dataset.tans);
          const score = st.testScore + (picked === q.ans ? 1 : 0);
          const next = st.testIdx + 1;
          const done = next >= QUESTIONS.length;
          saveState({ ...st, testIdx: next, testScore: score, testDone: done, level: done ? scoreToLevel(score) : st.level });
          render();
        }));
      }
    } else {
      const doneMark = st.completed.includes(current.id) ? (en ? "Completed ✓" : "مكتمل ✓") : "";
      const explainText = en ? current.explainEn : current.explainAr;
      box.innerHTML = `
        ${navHtml}
        <div class="beb-box">
          <div class="beb-row">
            <strong>${current.level} — ${en ? current.titleEn : current.titleAr}</strong>
            <div class="beb-row">
              <span>${doneMark}</span>
              <button type="button" class="beb-btn sec" id="beb-explain">${en ? "Explain Lesson" : "اشرح الدرس"}</button>
            </div>
          </div>
          <p style="margin:0;">${explainText}</p>
          <div class="beb-vocab" dir="ltr">
            ${(current.vocab || []).map((v) => `
              <span class="beb-chip">
                <strong>${v.en}</strong> — <span dir="rtl">${v.ar}</span>
                <button type="button" data-say="${encodeURIComponent(v.en)}" aria-label="Listen">🔊</button>
              </span>
            `).join("")}
          </div>
          ${(current.examples || []).map((ex) => `
            <div class="beb-ex">
              <div>
                <div dir="ltr"><strong>${ex.en}</strong></div>
                <small>${ex.ar}</small>
              </div>
              <button type="button" class="beb-btn sec" data-say="${encodeURIComponent(ex.en)}">🔊</button>
            </div>
          `).join("")}
          <div class="beb-box">
            <strong dir="ltr">${current.quiz.q}</strong>
            <div class="beb-row" dir="ltr">
              ${current.quiz.opts.map((o, i) => `<button type="button" class="beb-btn sec" data-qans="${i}">${o}</button>`).join("")}
            </div>
            ${st.quizFeedback ? `<small><strong>${st.quizFeedback}</strong></small>` : ""}
          </div>
          <div class="beb-row">
            <button type="button" class="beb-btn sec" id="beb-prev">${en ? "Previous" : "السابق"}</button>
            <button type="button" class="beb-btn" id="beb-next">${en ? "Next Lesson" : "الدرس التالي"}</button>
          </div>
        </div>
      `;

      box.querySelector("#beb-explain")?.addEventListener("click", () => {
        speak(explainText, { lang: en ? "en-US" : "ar-SA", pitch: 0.85 });
      });

      box.querySelectorAll("[data-say]").forEach((b) => b.addEventListener("click", () => {
        speak(decodeURIComponent(b.dataset.say), { audioUrl: current.audio, lang: "en-US", pitch: 0.9 });
      }));

      box.querySelectorAll("[data-qans]").forEach((b) => b.addEventListener("click", () => {
        const ok = Number(b.dataset.qans) === current.quiz.ans;
        const completed = ok && !st.completed.includes(current.id) ? [...st.completed, current.id] : st.completed;
        saveState({
          ...st,
          completed,
          quizFeedback: ok ? (en ? "Great job! Lesson marked complete." : "ممتاز! تم تسجيل إكمال الدرس.") : (en ? "Try again." : "جرّب مرة أخرى.")
        });
        render();
      }));

      box.querySelector("#beb-prev")?.addEventListener("click", () => {
        stopAudio();
        const idx = (safeIdx - 1 + LESSONS.length) % LESSONS.length;
        saveState({ ...st, lessonIdx: idx, level: LESSONS[idx].level, quizFeedback: "" });
        render();
      });

      box.querySelector("#beb-next")?.addEventListener("click", () => {
        stopAudio();
        const idx = (safeIdx + 1) % LESSONS.length;
        saveState({ ...st, lessonIdx: idx, level: LESSONS[idx].level, quizFeedback: "" });
        render();
      });
    }

    box.querySelector("#beb-stop")?.addEventListener("click", stopAudio);

    box.querySelectorAll("[data-tab]").forEach((b) => b.addEventListener("click", () => {
      stopAudio();
      saveState({ ...st, tab: b.dataset.tab, quizFeedback: "" });
      render();
    }));

    box.querySelectorAll("[data-filter]").forEach((b) => b.addEventListener("click", () => {
      stopAudio();
      const filter = b.dataset.filter;
      const firstMatch = filter === "ALL" ? 0 : Math.max(0, LESSONS.findIndex((l) => l.level === filter));
      saveState({ ...st, tab: "lessons", levelFilter: filter, lessonIdx: firstMatch, quizFeedback: "" });
      render();
    }));

    box.querySelectorAll("[data-pick]").forEach((b) => b.addEventListener("click", () => {
      stopAudio();
      const idx = Number(b.dataset.pick);
      saveState({ ...st, tab: "lessons", lessonIdx: idx, level: LESSONS[idx].level, quizFeedback: "" });
      render();
    }));
  };

  if ("speechSynthesis" in window) {
    window.speechSynthesis.onvoiceschanged = () => {};
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render, { once: true });
  } else {
    render();
  }
})();
