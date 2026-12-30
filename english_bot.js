(() => {
  "use strict";

  const KEY = "benaa_en_course_v1";
  const POINTS_KEY = "benaa_en_points_v1";
  const LESSON_POINTS = 10;
  const TEST_BONUS_POINTS = 20;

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

  const DIALOGUES = [
    { id: "d1", level: "A1", target: "I am a student at Benaa Academy.", ar: "أنا طالب في أكاديمية بناء." },
    { id: "d2", level: "A1", target: "She drinks coffee every morning.", ar: "هي تشرب القهوة كل صباح." },
    { id: "d3", level: "A2", target: "Our lesson starts on Sunday.", ar: "درسنا يبدأ يوم الأحد." },
    { id: "d4", level: "B1", target: "I have studied here since 2024.", ar: "أدرس هنا منذ 2024." },
    { id: "d5", level: "B2", target: "If I had practiced more, I would have passed.", ar: "لو تدربت أكثر لكنت نجحت." }
  ];

  let activeAudio = null;
  let recognition = null;
  let isListening = false;
  let attachedFile = null;
  let chatHistory = [];
  let lastCorrection = null;
  let draftInput = "";
  let renderTimer = null;
  let showPointsLog = false;

  const detectEnglish = () => {
    const htmlLang = (document.documentElement.lang || "").toLowerCase();
    const htmlDir = (document.documentElement.dir || "").toLowerCase();
    const bodyLang = (document.body?.lang || "").toLowerCase();
    const bodyDir = (document.body?.getAttribute("dir") || "").toLowerCase();

    if (htmlLang.startsWith("en") || bodyLang.startsWith("en") || htmlDir === "ltr" || bodyDir === "ltr") {
      return true;
    }

    try {
      const langKeys = ["benaa_lang", "lang", "site_lang", "i18nextLng"];
      for (const k of langKeys) {
        const val = (localStorage.getItem(k) || "").toLowerCase();
        if (val === "en" || val.startsWith("en-")) return true;
        if (val === "ar" || val.startsWith("ar-")) return false;
      }
    } catch {}

    const scopeText = document.querySelector("header, nav, .hero, main")?.innerText || "";
    const hasRoleEn = /\brole:\s*(parent|student|teacher)\b/i.test(scopeText);
    const hasArabicToggle = /(^|\s)العربية(\s|$)/.test(scopeText);
    return hasRoleEn && hasArabicToggle;
  };

  const loadState = () => {
    try {
      return Object.assign(
        {
          tab: "lessons", levelFilter: "ALL", level: LEVELS[0],
          lessonIdx: 0, dialogueIdx: 0, completed: [],
          testIdx: 0, testScore: 0, testDone: false, quizFeedback: ""
        },
        JSON.parse(localStorage.getItem(KEY) || "{}")
      );
    } catch {
      return {
        tab: "lessons", levelFilter: "ALL", level: LEVELS[0],
        lessonIdx: 0, dialogueIdx: 0, completed: [],
        testIdx: 0, testScore: 0, testDone: false, quizFeedback: ""
      };
    }
  };

  const saveState = (st) => {
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {}
  };

  const loadPoints = () => {
    try {
      return Object.assign(
        { total: 0, awardedLessons: [], testBonusAwarded: false },
        JSON.parse(localStorage.getItem(POINTS_KEY) || "{}")
      );
    } catch {
      return { total: 0, awardedLessons: [], testBonusAwarded: false };
    }
  };

  const syncPointsBridge = (pts) => {
    window.BENAA_EN_POINTS = pts;
    try {
      window.dispatchEvent(new CustomEvent("benaa:en-points", { detail: pts }));
    } catch {}
  };

  const awardLessonPoints = (lessonId) => {
    const pts = loadPoints();
    if (!lessonId || pts.awardedLessons.includes(lessonId)) {
      syncPointsBridge(pts);
      return pts;
    }
    const next = {
      ...pts,
      total: pts.total + LESSON_POINTS,
      awardedLessons: [...pts.awardedLessons, lessonId]
    };
    try { localStorage.setItem(POINTS_KEY, JSON.stringify(next)); } catch {}
    syncPointsBridge(next);
    return next;
  };

  const awardTestBonus = () => {
    const pts = loadPoints();
    if (pts.testBonusAwarded) {
      syncPointsBridge(pts);
      return pts;
    }
    const next = {
      ...pts,
      total: pts.total + TEST_BONUS_POINTS,
      testBonusAwarded: true
    };
    try { localStorage.setItem(POINTS_KEY, JSON.stringify(next)); } catch {}
    syncPointsBridge(next);
    return next;
  };

  const resetPoints = () => {
    const empty = { total: 0, awardedLessons: [], testBonusAwarded: false };
    try { localStorage.setItem(POINTS_KEY, JSON.stringify(empty)); } catch {}
    syncPointsBridge(empty);
  };

  const setSpeakingUi = (speaking) => {
    const en = detectEnglish();
    const avatar = document.getElementById("beb-avatar");
    if (avatar) avatar.classList.toggle("is-talking", speaking);
    const status = document.getElementById("beb-status-text");
    if (status) {
      if (isListening) status.textContent = en ? "Listening to your voice..." : "أستمع إلى صوتك الآن...";
      else if (speaking) status.textContent = en ? "Explaining & correcting..." : "يشرح ويصحح الآن...";
      else status.textContent = en ? "Tutor • Files • Live Correction" : "معلم • ملفات • تصحيح فوري";
    }
  };

  const stopAudio = () => {
    if (activeAudio) { activeAudio.pause(); activeAudio = null; }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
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
    if (!("speechSynthesis" in window) || !text) return;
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

  const normalizeTokens = (str) =>
    String(str || "").toLowerCase().replace(/[^a-z0-9'\s]/g, " ").split(/\s+/).filter(Boolean);

  const fixCommonGrammar = (text) => {
    let fixed = String(text || "").trim().replace(/\s+/g, " ");
    const notesAr = [];
    const notesEn = [];
    const rules = [
      { re: /\bi\s+is\b/gi, rep: "I am", ar: "استخدم am مع I بدل is.", en: "Use 'am' with 'I', not 'is'." },
      { re: /\bi\s+are\b/gi, rep: "I am", ar: "استخدم am مع I بدل are.", en: "Use 'am' with 'I', not 'are'." },
      { re: /\b(he|she|it)\s+are\b/gi, rep: "$1 is", ar: "استخدم is مع المفرد.", en: "Use 'is' with singular subjects." },
      { re: /\b(we|they|you)\s+is\b/gi, rep: "$1 are", ar: "استخدم are مع الجمع وyou.", en: "Use 'are' with plural/you." },
      { re: /\b(he|she|it)\s+don't\b/gi, rep: "$1 doesn't", ar: "في النفي مع المفرد نستخدم doesn't.", en: "Use 'doesn't' for singular negatives." },
      { re: /\b(he|she|it)\s+drink\b/gi, rep: "$1 drinks", ar: "أضف s للفعل في المضارع مع المفرد.", en: "Add '-s' in present simple for singular." },
      { re: /\bdidn't\s+went\b/gi, rep: "didn't go", ar: "بعد didn't يرجع الفعل لأصله (go).", en: "Use base verb 'go' after 'didn't'." },
      { re: /\bsince\s+(two|three|four|five|\d+)\s+(days|weeks|months|years)\b/gi, rep: "for $1 $2", ar: "نستخدم for مع المدة الزمنية وsince مع نقطة البداية.", en: "Use 'for' with duration and 'since' with a start point." }
    ];
    rules.forEach((r) => {
      if (r.re.test(fixed)) {
        fixed = fixed.replace(r.re, r.rep);
        notesAr.push(r.ar);
        notesEn.push(r.en);
      }
    });
    if (fixed) {
      fixed = fixed.charAt(0).toUpperCase() + fixed.slice(1);
      if (!/[.!?]$/.test(fixed)) fixed += ".";
    }
    return { fixed, notesAr, notesEn };
  };

  const evaluateSpeech = (userText, targetText) => {
    const grammar = fixCommonGrammar(userText);
    const userWords = normalizeTokens(userText);
    const targetWords = normalizeTokens(targetText);
    const targetSet = new Set(targetWords);
    const matched = userWords.filter((w) => targetSet.has(w));
    const missing = targetWords.filter((w) => !userWords.includes(w));
    const score = targetWords.length ? Math.min(100, Math.round((matched.length / targetWords.length) * 100)) : 100;
    return {
      userText,
      corrected: grammar.fixed || targetText,
      score,
      missing,
      noteAr: grammar.notesAr.length ? grammar.notesAr.join(" ") : (score >= 80 ? "نطق ممتاز وقريب جدًا من النموذج." : "جرّب نطق الكلمات الناقصة بوضوح."),
      noteEn: grammar.notesEn.length ? grammar.notesEn.join(" ") : (score >= 80 ? "Great pronunciation close to the target." : "Try pronouncing the missing words clearly.")
    };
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
        <div class="beb-status" id="beb-status-text">${en ? "Tutor • Files • Live Correction" : "معلم • ملفات • تصحيح فوري"}</div>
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
      .beb-btn.warn{border-color:#b45309;background:#b45309;color:#fff}
      html[data-theme="dark"] .beb-btn.sec,body.dark .beb-btn.sec{color:#4ade80;border-color:#4ade80}
      .beb-box{padding:12px;border-radius:12px;border:1px solid rgba(148,163,184,.28);display:grid;gap:8px}
      .beb-ex{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px;border-radius:8px;background:rgba(148,163,184,.12)}
      .beb-vocab{display:flex;flex-wrap:wrap;gap:8px}
      .beb-chip{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:999px;border:1px solid rgba(148,163,184,.35);font-size:.9rem}
      .beb-chip button{border:none;background:none;cursor:pointer;font-size:1rem;padding:0}
      .beb-input{width:100%;min-height:42px;padding:8px 12px;border-radius:10px;border:1px solid rgba(148,163,184,.45);background:transparent;color:inherit;font:inherit}
      .beb-chat{display:grid;gap:8px;max-height:260px;overflow:auto}
      .beb-msg{padding:8px 10px;border-radius:10px;border:1px solid rgba(148,163,184,.25)}
      .beb-msg.bot{background:rgba(21,128,61,.1)}
      .beb-tutor{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:14px;background:rgba(21,128,61,.08);border:1px solid rgba(21,128,61,.25)}
      .beb-tutor .beb-status{font-size:.85rem;opacity:.85}
      .beb-tutor.is-talking svg{animation:bebBounce .55s ease-in-out infinite alternate}
      .beb-tutor.is-talking .beb-mouth{animation:bebMouth .28s ease-in-out infinite alternate;transform-origin:48px 56px}
      @keyframes bebBounce{from{transform:translateY(0)}to{transform:translateY(-3px)}}
      @keyframes bebMouth{from{transform:scaleY(.6)}to{transform:scaleY(1.8)}}
    `;
    document.head.appendChild(s);
  };
  const renderPointsLogHtml = (pts, en) => {
    if (!showPointsLog) return "";
    const awardedItems = (pts.awardedLessons || []).map((id) => {
      const found = LESSONS.find((l) => l.id === id);
      const label = found ? `${found.level}: ${en ? found.titleEn : found.titleAr}` : id;
      return `<li>${label} (+${LESSON_POINTS})</li>`;
    });
    return `
      <div class="beb-box">
        <div class="beb-row">
          <strong>${en ? "Points Log" : "سجل النقاط"} (${pts.total})</strong>
          <button type="button" class="beb-btn sec" id="beb-reset-pts">${en ? "Reset Points" : "تصفير النقاط"}</button>
        </div>
        <ul style="margin:0;padding-inline-start:18px;display:grid;gap:4px;">
          ${pts.testBonusAwarded ? `<li>${en ? "Placement Test Bonus" : "مكافأة اختبار تحديد المستوى"} (+${TEST_BONUS_POINTS})</li>` : ""} ${awardedItems.length ? awardedItems.join("") : `<li>${en ? "No lesson points yet." : "لا توجد نقاط دروس مسجلة بعد."}</li>`}
        </ul>
      </div>
    `;
  };

  const startVoiceRecognition = (targetText, en) => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      lastCorrection = {
        userText: "", corrected: targetText, score: 0, missing: [],
        noteAr: "المتصفح لا يدعم التسجيل الصوتي المباشر؛ يمكنك كتابة الجملة أو إرفاق ملف صوتي.",
        noteEn: "Speech recognition is not supported here; type your sentence or attach an audio file."
      };
      render();
      return;
    }
    stopAudio();
    if (recognition && isListening) { recognition.stop(); return; }
    recognition = new SR();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => { isListening = true; setSpeakingUi(false); render(); };
    recognition.onresult = (event) => {
      const spoken = event.results?.[0]?.[0]?.transcript || "";
      draftInput = spoken;
      const result = evaluateSpeech(spoken, targetText);
      lastCorrection = result;
      chatHistory.push({ role: "user", text: spoken });
      chatHistory.push({ role: "bot", text: `${en ? "Correction" : "التصحيح"} (${result.score}%): "${result.corrected}" — ${en ? result.noteEn : result.noteAr}` });
      speak(result.corrected, { lang: "en-US", pitch: 0.9 });
    };
    recognition.onerror = () => { isListening = false; render(); };
    recognition.onend = () => { isListening = false; render(); };
    recognition.start();
  };

  const render = () => {
    injectStyle();
    let box = document.getElementById("benaa-en-bot");
    if (!box) {
      box = document.createElement("section");
      box.id = "benaa-en-bot";
      (document.querySelector("main") || document.body).appendChild(box);
    }

    const en = detectEnglish();
    box.setAttribute("dir", en ? "ltr" : "rtl");

    const st = loadState();
    const pts = loadPoints();
    syncPointsBridge(pts);

    const safeIdx = Math.min(Math.max(0, st.lessonIdx), LESSONS.length - 1);
    const current = LESSONS[safeIdx];
    const visibleLessons = st.levelFilter === "ALL" ? LESSONS : LESSONS.filter((l) => l.level === st.levelFilter);

    const navHtml = `
      ${avatarSvg(en)}
      <div class="beb-row">
        <strong>${en ? "Benaa English Academy" : "أكاديمية بناء — منهج الإنجليزية"}</strong>
        <div class="beb-row">
          <button type="button" class="beb-btn ${st.tab === "lessons" ? "" : "sec"}" data-tab="lessons">${en ? "Lessons" : "الدروس"}</button>
          <button type="button" class="beb-btn ${st.tab === "dialogue" ? "" : "sec"}" data-tab="dialogue">${en ? "Speak & Fix" : "محادثة وتصحيح"}</button>
          <button type="button" class="beb-btn ${st.tab === "test" ? "" : "sec"}" data-tab="test">${en ? "Placement Test" : "تحديد المستوى"}</button>
          <button type="button" class="beb-btn sec" id="beb-stop">${en ? "Stop Audio" : "إيقاف الصوت"}</button>
        </div>
      </div>
      <div class="beb-row">
        <span>
          ${en ? "Level" : "المستوى"}: <strong>${st.level}</strong> •
          ${en ? "Completed" : "المكتمل"}: <strong>${st.completed.length}/${LESSONS.length}</strong> •
          ${en ? "Points" : "النقاط"}: <strong>${pts.total}</strong>
        </span>
        <div class="beb-row">
          <button type="button" class="beb-btn sec" id="beb-toggle-log">${showPointsLog ? (en ? "Hide Log" : "إخفاء السجل") : (en ? "Points Log" : "سجل النقاط")}</button>
          <button type="button" class="beb-btn ${st.levelFilter === "ALL" ? "" : "sec"}" data-filter="ALL">${en ? "All" : "الكل"}</button>
          ${LEVELS.map((lvl) => `<button type="button" class="beb-btn ${st.levelFilter === lvl ? "" : "sec"}" data-filter="${lvl}">${lvl}</button>`).join("")}
        </div>
      </div>
      ${renderPointsLogHtml(pts, en)}
      ${st.tab === "lessons" ? `
        <div class="beb-row" style="justify-content:flex-start;">
          ${visibleLessons.map((l) => {
            const realIdx = LESSONS.findIndex((x) => x.id === l.id);
            return `<button type="button" class="beb-btn ${realIdx === safeIdx ? "" : "sec"}" data-pick="${realIdx}">${l.level}: ${en ? l.titleEn : l.titleAr}</button>`;
          }).join("")}
        </div>
      ` : ""}
    `;

    if (st.tab === "dialogue") {
      const dIdx = Math.min(Math.max(0, st.dialogueIdx || 0), DIALOGUES.length - 1);
      const dlg = DIALOGUES[dIdx];
      box.innerHTML = `
        ${navHtml}
        <div class="beb-box">
          <div class="beb-row">
            <strong>${en ? "Target Sentence" : "الجملة المطلوبة"} (${dlg.level})</strong>
            <div class="beb-row">
              <button type="button" class="beb-btn sec" data-say="${encodeURIComponent(dlg.target)}">🔊 ${en ? "Listen" : "استمع"}</button>
              <button type="button" class="beb-btn sec" id="beb-dlg-next">${en ? "Next Phrase" : "عبارة تالية"}</button>
            </div>
          </div>
          <div dir="ltr"><strong>${dlg.target}</strong></div>
          <small>${dlg.ar}</small>
          <div class="beb-row">
            <label class="beb-btn sec" style="cursor:pointer;">
              📎 ${en ? "Attach Audio / TXT" : "إرفاق ملف صوتي أو نصي"}
              <input type="file" id="beb-file" accept="audio/*,.txt" style="display:none;">
            </label>
            ${attachedFile ? `<small>${attachedFile.name}</small>` : ""}
          </div>
          <input type="text" class="beb-input" id="beb-speech-input" dir="ltr" value="${draftInput.replace(/"/g, "&quot;")}" placeholder="${en ? "Type or speak your sentence..." : "اكتب جملتك أو تحدث بالميكروفون..."}" />
          <div class="beb-row">
            <button type="button" class="beb-btn ${isListening ? "warn" : "sec"}" id="beb-mic">${isListening ? (en ? "Stop Mic" : "إيقاف الميكروفون") : (en ? "Speak (Mic)" : "تحدث بالميكروفون")}</button>
            <button type="button" class="beb-btn" id="beb-check">${en ? "Check & Fix" : "تصحيح الروبوت"}</button>
          </div>
          ${lastCorrection ? `
            <div class="beb-box">
              <div><strong>${en ? "Match" : "التطابق"}: ${lastCorrection.score}%</strong></div>
              <div dir="ltr">${en ? "Corrected" : "التصحيح"}: <strong>${lastCorrection.corrected}</strong></div>
              <small>${en ? lastCorrection.noteEn : lastCorrection.noteAr}</small>
            </div>
          ` : ""}
          ${chatHistory.length ? `
            <div class="beb-chat">
              ${chatHistory.slice(-6).map((m) => `<div class="beb-msg ${m.role === "bot" ? "bot" : ""}"><strong>${m.role === "bot" ? (en ? "Mr. Benaa" : "الأستاذ بناء") : (en ? "You" : "أنت")}:</strong> <span dir="ltr">${m.text}</span></div>`).join("")}
            </div>
          ` : ""}
        </div>
      `;

      box.querySelector("#beb-speech-input")?.addEventListener("input", (e) => { draftInput = e.target.value; });
      box.querySelector("#beb-mic")?.addEventListener("click", () => startVoiceRecognition(dlg.target, en));
      box.querySelector("#beb-check")?.addEventListener("click", () => {
        const val = (box.querySelector("#beb-speech-input")?.value || "").trim();
        draftInput = val;
        if (!val) return;
        const result = evaluateSpeech(val, dlg.target);
        lastCorrection = result;
        chatHistory.push({ role: "user", text: val });
        chatHistory.push({ role: "bot", text: `${en ? "Correction" : "التصحيح"} (${result.score}%): "${result.corrected}" — ${en ? result.noteEn : result.noteAr}` });
        speak(result.corrected, { lang: "en-US", pitch: 0.9 });
        render();
      });
      box.querySelector("#beb-dlg-next")?.addEventListener("click", () => {
        stopAudio(); lastCorrection = null; draftInput = "";
        saveState({ ...st, dialogueIdx: (dIdx + 1) % DIALOGUES.length });
        render();
      });
      box.querySelector("#beb-file")?.addEventListener("change", (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (attachedFile?.audioUrl) URL.revokeObjectURL(attachedFile.audioUrl);
        if (file.type.startsWith("audio/") || /\.(mp3|wav|ogg|m4a)$/i.test(file.name)) {
          const url = URL.createObjectURL(file);
          attachedFile = { name: file.name, audioUrl: url };
          speak("", { audioUrl: url });
          render();
        } else {
          const reader = new FileReader();
          reader.onload = () => {
            const txt = String(reader.result || "").slice(0, 600);
            attachedFile = { name: file.name, audioUrl: "" };
            draftInput = txt.split(/\r?\n/)[0] || draftInput;
            render();
          };
          reader.readAsText(file);
        }
      });
    } else if (st.tab === "test") {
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
        box.querySelector("#beb-go-lesson")?.addEventListener("click", () => { stopAudio(); saveState({ ...st, tab: "lessons", levelFilter: lvl, level: lvl, lessonIdx: idx, quizFeedback: "" }); render(); });
        box.querySelector("#beb-retry")?.addEventListener("click", () => { stopAudio(); saveState({ ...st, testIdx: 0, testScore: 0, testDone: false }); render(); });
      }
      } else {
        const q = QUESTIONS[st.testIdx] || QUESTIONS[0];
        box.innerHTML = `
          ${navHtml}
          <div class="beb-box">
            <span>${st.testIdx + 1} / ${QUESTIONS.length} (${q.lvl})</span>
            <strong dir="ltr">${q.q}</strong>
            <div class="beb-row" dir="ltr">${q.opts.map((o, i) => `<button type="button" class="beb-btn sec" data-tans="${i}">${o}</button>`).join("")}</div>
          </div>
        `;
        box.querySelectorAll("[data-tans]").forEach((b) => b.addEventListener("click", () => {
          const score = st.testScore + (Number(b.dataset.tans) === q.ans ? 1 : 0);
          const next = st.testIdx + 1;
          const done = next >= QUESTIONS.length;
          if (done) awardTestBonus();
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
            ${(current.vocab || []).map((v) => `<span class="beb-chip"><strong>${v.en}</strong> — <span dir="rtl">${v.ar}</span><button type="button" data-say="${encodeURIComponent(v.en)}">🔊</button></span>`).join("")}
          </div>
          ${(current.examples || []).map((ex) => `<div class="beb-ex"><div><div dir="ltr"><strong>${ex.en}</strong></div><small>${ex.ar}</small></div><button type="button" class="beb-btn sec" data-say="${encodeURIComponent(ex.en)}">🔊</button></div>`).join("")}
          <div class="beb-box">
            <strong dir="ltr">${current.quiz.q}</strong>
            <div class="beb-row" dir="ltr">${current.quiz.opts.map((o, i) => `<button type="button" class="beb-btn sec" data-qans="${i}">${o}</button>`).join("")}</div>
            ${st.quizFeedback ? `<small><strong>${st.quizFeedback}</strong></small>` : ""}
          </div>
          <div class="beb-row">
            <button type="button" class="beb-btn sec" id="beb-prev">${en ? "Previous" : "السابق"}</button>
            <button type="button" class="beb-btn" id="beb-next">${en ? "Next Lesson" : "الدرس التالي"}</button>
          </div>
        </div>
      `;
      box.querySelector("#beb-explain")?.addEventListener("click", () => speak(explainText, { lang: en ? "en-US" : "ar-SA", pitch: 0.85 }));
      box.querySelectorAll("[data-qans]").forEach((b) => b.addEventListener("click", () => {
        const ok = Number(b.dataset.qans) === current.quiz.ans;
        const completed = ok && !st.completed.includes(current.id) ? [...st.completed, current.id] : st.completed;
        let ptsMsg = "";
        if (ok) {
          const before = loadPoints().total;
          const after = awardLessonPoints(current.id).total;
          if (after > before) ptsMsg = en ? ` (+${after - before} pts)` : ` (+${after - before} نقطة)`;
        }
        saveState({
          ...st, completed,
          quizFeedback: ok
            ? (en ? `Great job! Lesson marked complete.${ptsMsg}` : `ممتاز! تم تسجيل إكمال الدرس.${ptsMsg}`)
            : (en ? "Try again." : "جرّب مرة أخرى.")
        });
        render();
      }));
      box.querySelector("#beb-prev")?.addEventListener("click", () => { stopAudio(); const idx = (safeIdx - 1 + LESSONS.length) % LESSONS.length; saveState({ ...st, lessonIdx: idx, level: LESSONS[idx].level, quizFeedback: "" }); render(); });
      box.querySelector("#beb-next")?.addEventListener("click", () => { stopAudio(); const idx = (safeIdx + 1) % LESSONS.length; saveState({ ...st, lessonIdx: idx, level: LESSONS[idx].level, quizFeedback: "" }); render(); });
    }

    box.querySelector("#beb-toggle-log")?.addEventListener("click", () => { showPointsLog = !showPointsLog; render(); });
    box.querySelector("#beb-reset-pts")?.addEventListener("click", () => { resetPoints(); render(); });
    box.querySelectorAll("[data-say]").forEach((b) => b.addEventListener("click", () => speak(decodeURIComponent(b.dataset.say), { audioUrl: current.audio, lang: "en-US", pitch: 0.9 })));
    box.querySelector("#beb-stop")?.addEventListener("click", stopAudio);
    box.querySelectorAll("[data-tab]").forEach((b) => b.addEventListener("click", () => { stopAudio(); if (recognition && isListening) recognition.stop(); saveState({ ...st, tab: b.dataset.tab, quizFeedback: "" }); render(); }));
    box.querySelectorAll("[data-filter]").forEach((b) => b.addEventListener("click", () => { stopAudio(); const filter = b.dataset.filter; const firstMatch = filter === "ALL" ? 0 : Math.max(0, LESSONS.findIndex((l) => l.level === filter)); saveState({ ...st, tab: "lessons", levelFilter: filter, lessonIdx: firstMatch, quizFeedback: "" }); render(); }));
    box.querySelectorAll("[data-pick]").forEach((b) => b.addEventListener("click", () => { stopAudio(); const idx = Number(b.dataset.pick); saveState({ ...st, tab: "lessons", lessonIdx: idx, level: LESSONS[idx].level, quizFeedback: "" }); render(); }));
  };

  const scheduleRender = () => {
    clearTimeout(renderTimer);
    renderTimer = setTimeout(render, 80);
  };

  if ("speechSynthesis" in window) window.speechSynthesis.onvoiceschanged = () => {};
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render, { once: true });
  else render();

  const observer = new MutationObserver(scheduleRender);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang", "dir", "class", "data-theme"] });
  if (document.body) observer.observe(document.body, { attributes: true, attributeFilter: ["lang", "dir", "class", "data-theme"] });
  document.addEventListener("click", (e) => { if (e.target.closest("button, [role='button'], [data-lang]")) scheduleRender(); });
})();
