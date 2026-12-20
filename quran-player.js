(function () {
  const STORAGE_KEY = 'benaa_quran_state_v1';
  const surahs = Array.isArray(window.BENAA_QURAN) ? window.BENAA_QURAN : [];
  const quizzes = Array.isArray(window.BENAA_QUIZZES) ? window.BENAA_QUIZZES : [];

  function loadState() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); }
    catch (_) { return {}; }
  }

  function saveState(next) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); }
    catch (_) {}
  }

  function awardPoints(pts, label) {
    if (!pts) return;
    const updated = Number(localStorage.getItem('benaa_points') || '0') + pts;
    localStorage.setItem('benaa_points', String(updated));
    const el = document.getElementById('points-val');
    if (el) el.textContent = String(updated);
    const toast = document.getElementById('toast');
    if (toast) {
      toast.textContent = label || ('+' + pts + ' نقاط');
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 2400);
    }
  }

  function ensureSection() {
    if (document.getElementById('quran-quiz-section')) return;
    const main = document.querySelector('main.container') || document.querySelector('main') || document.body;
    const anchor = document.getElementById('disclaimer-box');

    const section = document.createElement('section');
    section.id = 'quran-quiz-section';
    section.style.cssText = 'margin-top:28px;display:grid;gap:16px;';
    section.innerHTML = `
      <article style="padding:18px;border-radius:14px;border:1px solid var(--border,#d8e2dc);background:var(--surface,#fff);">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
          <h2 style="margin:0;">بوابة القرآن الكريم ومشغّل التلاوة</h2>
          <select id="quran-surah-select" aria-label="اختر سورة"></select>
        </div>
        <p id="quran-status" style="color:var(--muted,#556);margin:6px 0 12px;"></p>
        <audio id="quran-audio" controls preload="none" style="width:100%;margin-bottom:12px;"></audio>
        <div id="quran-verses-box" style="max-height:220px;overflow:auto;display:grid;gap:8px;"></div>
        <div style="margin-top:12px;">
          <button type="button" class="primary" id="btn-quran-done">تسجيل مراجعة السورة (+20 نقطة)</button>
        </div>
      </article>
      <article style="padding:18px;border-radius:14px;border:1px solid var(--border,#d8e2dc);background:var(--surface,#fff);">
        <h2 style="margin-top:0;">الاختبارات الذاتية السريعة</h2>
        <div id="quiz-box"></div>
      </article>
    `;

    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(section, anchor);
    else main.appendChild(section);
  }

  function initQuranPortal() {
    const surahSelect = document.getElementById('quran-surah-select');
    const versesBox = document.getElementById('quran-verses-box');
    const audioEl = document.getElementById('quran-audio');
    const statusEl = document.getElementById('quran-status');
    const btnDone = document.getElementById('btn-quran-done');
    if (!surahSelect || !versesBox || !audioEl || !surahs.length) return;

    const state = loadState();
    const memorized = new Set(Array.isArray(state.memorized) ? state.memorized : []);

    surahSelect.innerHTML = surahs
      .map((s) => `<option value="${s.id}">${s.number}. ${s.nameAr} (${s.versesCount})</option>`)
      .join('');

    function renderSurah(id, seekSec) {
      const surah = surahs.find((s) => s.id === id) || surahs[0];
      surahSelect.value = surah.id;
      audioEl.src = surah.audioUrl;

      if (statusEl) {
        statusEl.textContent = memorized.has(surah.id)
          ? `تم تسجيل حفظ/مراجعة ${surah.nameAr}`
          : `جاهز للاستماع — ${surah.summaryAr}`;
      }

      versesBox.innerHTML = surah.verses
        .map((v, i) => `<div style="display:flex;gap:10px;padding:8px 10px;border-radius:10px;background:rgba(15,107,79,.06);"><strong>${i + 1}</strong><span>${v}</span></div>`)
        .join('');

      saveState({ ...loadState(), lastSurahId: surah.id, lastTime: seekSec || 0 });
    }

    surahSelect.addEventListener('change', () => renderSurah(surahSelect.value, 0));
    audioEl.addEventListener('timeupdate', () => {
      saveState({ ...loadState(), lastSurahId: surahSelect.value, lastTime: Math.floor(audioEl.currentTime || 0) });
    });

    if (btnDone) {
      btnDone.addEventListener('click', () => {
        const id = surahSelect.value;
        const firstTime = !memorized.has(id);
        memorized.add(id);
        saveState({ ...loadState(), lastSurahId: id, memorized: Array.from(memorized) });
        renderSurah(id, Math.floor(audioEl.currentTime || 0));
        if (firstTime) awardPoints(20, 'تم تسجيل مراجعة السورة (+20 نقطة)');
        else if (statusEl) statusEl.textContent = 'السورة مسجلة مسبقًا ضمن المراجعات.';
      });
    }

    const initialId = state.lastSurahId && surahs.some((s) => s.id === state.lastSurahId) ? state.lastSurahId : surahs[0].id;
    renderSurah(initialId, Number(state.lastTime || 0));
  }

  function initQuizBox() {
    const host = document.getElementById('quiz-box');
    if (!host || !quizzes.length) return;
    let idx = 0, score = 0;

    function renderQuestion() {
      const q = quizzes[idx];
      host.innerHTML = `
        <div style="font-weight:700;margin-bottom:10px;">${idx + 1}/${quizzes.length} — ${q.questionAr}</div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          ${q.options.map((opt, i) => `<button type="button" class="ghost quiz-opt" data-idx="${i}">${opt}</button>`).join('')}
        </div>
        <div id="quiz-feedback" style="margin-top:10px;color:var(--muted,#556);">الدرجة الحالية: ${score}</div>
      `;

      host.querySelectorAll('.quiz-opt').forEach((btn) => {
        btn.addEventListener('click', () => {
          const picked = Number(btn.getAttribute('data-idx'));
          const fb = document.getElementById('quiz-feedback');
          if (picked === q.correctIndex) {
            score += q.points;
            awardPoints(q.points, `إجابة صحيحة (+${q.points} نقاط)`);
            if (fb) fb.textContent = `أحسنت! الدرجة الحالية: ${score}`;
          } else if (fb) {
            fb.textContent = `الصحيح هو: ${q.options[q.correctIndex]}`;
          }
          setTimeout(() => { idx = (idx + 1) % quizzes.length; renderQuestion(); }, 900);
        });
      });
    }
    renderQuestion();
  }

  function warmCache() {
    if ('caches' in window) {
      caches.keys().then((keys) => {
        const key = keys[0];
        if (!key) return;
        caches.open(key).then((c) => c.addAll(['./quran-data.js', './quran-player.js']).catch(() => {}));
      }).catch(() => {});
    }
  }

  function boot() {
    ensureSection();
    initQuranPortal();
    initQuizBox();
    warmCache();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
(function () {
  if (!document.querySelector('script[src="./quran-tafsir.js"]')) {
    const s = document.createElement('script');
    s.src = './quran-tafsir.js';
    s.defer = true;
    document.body.appendChild(s);
  }
})();
(function () {
  function loadTafsirScript() {
    if (window.BENAA_TAFSIR) return;
    if (document.querySelector('script[data-benaa-tafsir="1"]')) return;
    var s = document.createElement('script');
    s.src = './quran-tafsir.js';
    s.defer = true;
    s.setAttribute('data-benaa-tafsir', '1');
    document.body.appendChild(s);
  }

  function ensureFallbackTafsir() {
    var host = document.getElementById('quran-quiz-section');
    if (!host || document.getElementById('quran-tafsir-fallback')) return;
    var box = document.createElement('article');
    box.id = 'quran-tafsir-fallback';
    box.style.cssText =
      'padding:18px;border-radius:14px;border:1px solid var(--border,#d8e2dc);background:var(--surface,#fff);';
    box.innerHTML =
      '<h2 style="margin-top:0;">التفسير الميسّر</h2>' +
      '<p id="tafsir-fallback-text" style="margin:0;line-height:1.8;color:var(--muted,#556);">' +
      'اختر سورة من بوابة القرآن لعرض تفسيرها، أو تأكد من وجود ملف quran-tafsir.js في الجذر.' +
      '</p>';
    host.appendChild(box);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      loadTafsirScript();
      setTimeout(ensureFallbackTafsir, 800);
    });
  } else {
    loadTafsirScript();
    setTimeout(ensureFallbackTafsir, 800);
  }
})();
