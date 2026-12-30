(() => {
  "use strict";

  const KEY = "benaa_en_course_v1";

  const QUESTIONS = [
    { q: "I ___ a student.", opts: ["am", "is", "are"], ans: 0, lvl: "A1" },
    { q: "She ___ coffee every morning.", opts: ["drink", "drinks", "drinking"], ans: 1, lvl: "A1" },
    { q: "We went to Cairo ___ Friday.", opts: ["in", "on", "at"], ans: 1, lvl: "A2" },
    { q: "If it rains, we ___ at home.", opts: ["stay", "will stay", "stayed"], ans: 1, lvl: "A2" },
    { q: "I have lived here ___ 2022.", opts: ["for", "since", "ago"], ans: 1, lvl: "B1" },
    { q: "The book ___ by many students.", opts: ["reads", "is read", "reading"], ans: 1, lvl: "B1" },
    { q: "Had I known, I ___ earlier.", opts: ["came", "would come", "would have come"], ans: 2, lvl: "B2" },
    { q: "She speaks so ___ that everyone listens.", opts: ["clear", "clearly", "clarity"], ans: 1, lvl: "B2" }
  ];

  const LESSONS = [
    {
      id: "a1-intro",
      level: "A1",
      titleAr: "التعارف والفعل To Be",
      titleEn: "Introductions & To Be",
      audio: "",
      explainAr: "نستخدم am مع I، وis مع المفرد (he/she/it)، وare مع الجمع وyou للتعريف بالنفس والحالة.",
      explainEn: "Use am with I, is with singular (he/she/it), and are with plural/you.",
      examples: [
        { en: "I am Sara from Egypt.", ar: "أنا سارة من مصر." },
        { en: "He is a new teacher.", ar: "هو معلم جديد." }
      ],
      quiz: { q: "They ___ ready for class.", opts: ["am", "is", "are"], ans: 2 }
    },
    {
      id: "a2-time",
      level: "A2",
      titleAr: "حروف الجر الزمنية والمستقبل البسيط",
      titleEn: "Time Prepositions & Future Will",
      audio: "",
      explainAr: "نستخدم on مع الأيام، in مع الشهور والسنوات، وwill + الفعل للقرارات أو التوقعات.",
      explainEn: "Use on for days, in for months/years, and will + base verb for future.",
      examples: [
        { en: "Our lesson starts on Sunday.", ar: "درسنا يبدأ يوم الأحد." },
        { en: "I will review the notes tonight.", ar: "سأراجع الملاحظات الليلة." }
      ],
      quiz: { q: "We meet ___ Monday morning.", opts: ["in", "on", "at"], ans: 1 }
    },
    {
      id: "b1-perfect",
      level: "B1",
      titleAr: "المضارع التام والمبني للمجهول",
      titleEn: "Present Perfect & Passive",
      audio: "",
      explainAr: "نستخدم since لنقطة بداية واضحة وfor للمدة، والمبني للمجهول يركّز على الحدث لا الفاعل.",
      explainEn: "Use since for a starting point, for for duration, and passive to focus on the action.",
      examples: [
        { en: "I have studied here since 2024.", ar: "أدرس هنا منذ 2024." },
        { en: "Lessons are updated weekly.", ar: "يتم تحديث الدروس أسبوعيًا." }
      ],
      quiz: { q: "She has worked here ___ three years.", opts: ["since", "for", "ago"], ans: 1 }
    },
    {
      id: "b2-conditionals",
      level: "B2",
      titleAr: "الحالات الشرطية والظروف",
      titleEn: "Conditionals & Adverbs",
      audio: "",
      explainAr: "الظرف يصف الفعل غالبًا وينتهي بـ ly، والحالة الثالثة تعبّر عن ندم أو افتراض في الماضي.",
      explainEn: "Adverbs often modify verbs (-ly), and third conditionals express past hypotheticals.",
      examples: [
        { en: "Please explain this clearly.", ar: "من فضلك اشرح هذا بوضوح." },
        { en: "If I had practiced more, I would have passed.", ar: "لو تدربت أكثر لكنت نجحت." }
      ],
      quiz: { q: "He answered the question ___.", opts: ["correct", "correctly", "correction"], ans: 1 }
    }
  ];

  let activeAudio = null;
  let isSpeaking = false;

  const loadState = () => {
    try {
      return Object.assign(
        {
          tab: "lessons",
          level: "A1",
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
      return { tab: "lessons", level: "A1", lessonIdx: 0, completed: [], testIdx: 0, testScore: 0, testDone: false, quizFeedback: "" };
    }
  };

  const saveState = (st) => {
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {}
  };

  const setSpeakingUi = (speaking) => {
    isSpeaking = speaking;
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

  const scoreToLevel = (score) => {
    if (score <= 2) return "A1";
    if (score <= 4) return "A2";
    if (score <= 6) return "B1";
    return "B2";
  };

  const avatarSvg = (en) => `
    <div class="beb-tutor" id="beb-avatar">
      <svg viewBox="0 0 96 96" width="76" height="76" aria-hidden="true">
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
        <div class="beb-status">${en ? "Ready to explain & pronounce" : "جاهز للشرح والنطق"}</div>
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
    const current = LESSONS[st.lessonIdx] || LESSONS[0];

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
          ${LESSONS.map((l, i) => `<button type="button" class="beb-btn ${i === st.lessonIdx ? "" : "sec"}" data-pick="${i}">${l.level}</button>`).join("")}
        </div>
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
          saveState({ ...st, tab: "lessons", level: lvl, lessonIdx: idx, quizFeedback: "" });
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
            <span>${st.testIdx + 1} / ${QUESTIONS.length}</span>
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
          ${current.examples.map((ex) => `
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
        const idx = (st.lessonIdx - 1 + LESSONS.length) % LESSONS.length;
        saveState({ ...st, lessonIdx: idx, level: LESSONS[idx].level, quizFeedback: "" });
        render();
      });

      box.querySelector("#beb-next")?.addEventListener("click", () => {
        stopAudio();
        const idx = (st.lessonIdx + 1) % LESSONS.length;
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
