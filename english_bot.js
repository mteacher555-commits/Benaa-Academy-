(() => {
  "use strict";

  const STORAGE_KEY = "benaa_en_level_v1";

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

  const PHRASES = {
    A1: ["Hello! My name is ...", "Where is the library?", "Can you help me, please?"],
    A2: ["I would like to book a lesson.", "What does this word mean?", "I finished my homework today."],
    B1: ["Could you explain that rule again?", "In my opinion, practice is key.", "I'm trying to improve my speaking."],
    B2: ["Let's break this down step by step.", "That makes a lot of sense.", "Could you give me an example?"]
  };

  const loadState = () => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { idx: 0, score: 0, done: false, level: null };
    } catch {
      return { idx: 0, score: 0, done: false, level: null };
    }
  };

  const saveState = (st) => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(st)); } catch {}
  };

  const calcLevel = (score) => {
    if (score <= 2) return { code: "A1", ar: "مبتدئ تأسيسي", en: "Starter / A1" };
    if (score <= 4) return { code: "A2", ar: "مبتدئ متقدم", en: "Elementary / A2" };
    if (score <= 6) return { code: "B1", ar: "متوسط", en: "Intermediate / B1" };
    return { code: "B2", ar: "متقدم", en: "Upper-Intermediate / B2" };
  };

  const injectStyle = () => {
    if (document.getElementById("benaa-en-bot-style")) return;
    const s = document.createElement("style");
    s.id = "benaa-en-bot-style";
    s.textContent = `
      #benaa-en-bot{max-width:920px;margin:16px auto;padding:16px;border-radius:16px;border:1px solid rgba(148,163,184,.35);background:rgba(255,255,255,.94);color:#0f172a;display:grid;gap:12px}
      html[data-theme="dark"] #benaa-en-bot,body.dark #benaa-en-bot{background:#0f172a;color:#f8fafc;border-color:rgba(148,163,184,.25)}
      .beb-opts{display:flex;flex-wrap:wrap;gap:8px}
      .beb-btn{min-height:40px;padding:8px 14px;border-radius:10px;border:1px solid #15803d;background:#15803d;color:#fff;font-weight:700;cursor:pointer}
      .beb-btn.sec{background:transparent;color:#15803d}
      html[data-theme="dark"] .beb-btn.sec,body.dark .beb-btn.sec{color:#4ade80;border-color:#4ade80}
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

    if (st.done) {
      const lvl = calcLevel(st.score);
      const tips = PHRASES[lvl.code] || PHRASES.A1;
      box.innerHTML = `
        <strong>${en ? "English Placement Bot" : "بوت تحديد مستوى الإنجليزية"}</strong>
        <div>${en ? "Score" : "النتيجة"}: <strong>${st.score} / ${QUESTIONS.length}</strong> — <strong>${en ? lvl.en : lvl.ar}</strong></div>
        <div>${en ? "Starter phrases:" : "عبارات مناسبة لمستواك:"}</div>
        <ul>${tips.map((t) => `<li dir="ltr">${t}</li>`).join("")}</ul>
        <div class="beb-opts">
          <button type="button" class="beb-btn" id="beb-reset">${en ? "Retake Test" : "إعادة الاختبار"}</button>
        </div>
      `;
      box.querySelector("#beb-reset")?.addEventListener("click", () => {
        saveState({ idx: 0, score: 0, done: false, level: null });
        render();
      });
      return;
    }

    const item = QUESTIONS[st.idx] || QUESTIONS[0];
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
        <strong>${en ? "English Placement Bot" : "بوت تحديد مستوى الإنجليزية"}</strong>
        <span>${st.idx + 1} / ${QUESTIONS.length}</span>
      </div>
      <div dir="ltr" style="font-size:1.05rem;font-weight:700;">${item.q}</div>
      <div class="beb-opts" dir="ltr">
        ${item.opts.map((o, i) => `<button type="button" class="beb-btn sec" data-ans="${i}">${o}</button>`).join("")}
      </div>
    `;

    box.querySelectorAll("[data-ans]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const picked = Number(btn.dataset.ans);
        const nextScore = st.score + (picked === item.ans ? 1 : 0);
        const nextIdx = st.idx + 1;
        if (nextIdx >= QUESTIONS.length) {
          saveState({ idx: nextIdx, score: nextScore, done: true, level: calcLevel(nextScore).code });
        } else {
          saveState({ idx: nextIdx, score: nextScore, done: false, level: null });
        }
        render();
      });
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render, { once: true });
  } else {
    render();
  }
})();
