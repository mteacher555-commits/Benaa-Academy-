(function () {
  const STORAGE_KEY = 'benaa_quran_state_v1';
  const surahs = Array.isArray(window.BENAA_QURAN) ? window.BENAA_QURAN : [];
  const quizzes = Array.isArray(window.BENAA_QUIZZES) ? window.BENAA_QUIZZES : [];

  function loadState() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch (_) {
      return {};
    }
  }

  function saveState(next) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (_) {}
  }

  function awardPoints(pts, label) {
    if (!pts) return;
    const currentPts = Number(localStorage.getItem('benaa_points') || '0');
    const updated = currentPts + pts;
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

  function initQuranPortal() {
    const surahSelect = document.getElementById('quran-surah-select');
    const versesBox = document.getElementById('quran-verses-box');
    const audioEl = document.getElementById('quran-audio');
    const statusEl = document.getElementById('quran-status');
    const btnMarkMemorized = document.getElementById('btn-quran-done');

    if (!surahSelect || !versesBox || !audioEl || !surahs.length) return;

    const state = loadState();
    const memorized = new Set(Array.isArray(state.memorized) ? state.memorized : []);

    surahSelect.innerHTML = surahs
      .map((s) => `<option value="${s.id}">${s.number}. ${s.nameAr} (${s.versesCount})</option>`)
      .join('');

    const initialId = state.lastSurahId && surahs.some((s) => s.id === state.lastSurahId)
      ? state.lastSurahId
      : surahs[0].id;

    function renderSurah(id, seekSec) {
      const surah = surahs.find((s) => s.id === id) || surahs[0];
      surahSelect.value = surah.id;
      audioEl.src = surah.audioUrl;

      const isDone = memorized.has(surah.id);
      if (statusEl) {
        statusEl.textContent = isDone
          ? `تم تسجيل حفظ/مراجعة ${surah.nameAr}`
          : `جاهز للاستماع — ${surah.summaryAr}`;
      }

      versesBox.innerHTML = surah.verses
        .map((v, i) => `<div class="quran-verse"><span>${i + 1}</span><p>${v}</p></div>`)
        .join('');

      const nextState = { ...state, lastSurahId: surah.id, lastTime: seekSec || 0 };
      saveState(nextState);

      if (seekSec > 0) {
        audioEl.addEventListener(
          'loadedmetadata',
          () => {
            if (audioEl.duration > seekSec) audioEl.currentTime = seekSec;
          },
          { once: true }
        );
      }
    }

    surahSelect.addEventListener('change', () => renderSurah(surahSelect.value, 0));

    audioEl.addEventListener('timeupdate', () => {
      const current = loadState();
      saveState({
        ...current,
        lastSurahId: surahSelect.value,
        lastTime: Math.floor(audioEl.currentTime || 0)
      });
    });

    if (btnMarkMemorized) {
      btnMarkMemorized.addEventListener('click', () => {
        const id = surahSelect.value;
        const firstTime = !memorized.has(id);
        memorized.add(id);
        saveState({
          ...loadState(),
          lastSurahId: id,
          memorized: Array.from(memorized)
        });
        renderSurah(id, Math.floor(audioEl.currentTime || 0));
        if (firstTime) {
          awardPoints(20, 'تم تسجيل مراجعة السورة (+20 نقطة)');
        } else if (statusEl) {
          statusEl.textContent = 'السورة مسجلة مسبقًا ضمن المراجعات.';
        }
      });
    }

    renderSurah(initialId, Number(state.lastTime || 0));
  }

  function initQuizBox() {
    const host = document.getElementById('quiz-box');
    if (!host || !quizzes.length) return;

    let idx = 0;
    let score = 0;

    function renderQuestion() {
      const q = quizzes[idx];
      host.innerHTML = `
        <div class="quiz-q">${idx + 1}/${quizzes.length} — ${q.questionAr}</div>
        <div class="quiz-options">
          ${q.options
            .map((opt, i) => `<button type="button" class="ghost quiz-opt" data-idx="${i}">${opt}</button>`)
            .join('')}
        </div>
        <div class="quiz-feedback" id="quiz-feedback">الدرجة الحالية: ${score}</div>
      `;

      host.querySelectorAll('.quiz-opt').forEach((btn) => {
        btn.addEventListener('click', () => {
          const picked = Number(btn.getAttribute('data-idx'));
          const fb = document.getElementById('quiz-feedback');
          if (picked === q.correctIndex) {
            score += q.points;
            awardPoints(q.points, `إجابة صحيحة (+${q.points} نقاط)`);
            if (fb) fb.textContent = `أحسنت! إجابة صحيحة. الدرجة الحالية: ${score}`;
          } else if (fb) {
            fb.textContent = `غير صحيحة. الصحيح هو: ${q.options[q.correctIndex]}`;
          }

          setTimeout(() => {
            idx = (idx + 1) % quizzes.length;
            renderQuestion();
          }, 900);
        });
      });
    }

    renderQuestion();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initQuranPortal();
    initQuizBox();
  });
})();
