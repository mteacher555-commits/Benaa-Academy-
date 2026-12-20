(function () {
  var STORAGE_KEY = 'benaa_quran_state_v1';

  function loadScriptOnce(src, id) {
    if (document.getElementById(id)) return;
    var s = document.createElement('script');
    s.id = id;
    s.src = src;
    s.defer = true;
    document.body.appendChild(s);
  }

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
    var updated = Number(localStorage.getItem('benaa_points') || '0') + pts;
    localStorage.setItem('benaa_points', String(updated));
    var el = document.getElementById('points-val');
    if (el) el.textContent = String(updated);
    var toast = document.getElementById('toast');
    if (toast) {
      toast.textContent = label || ('+' + pts + ' نقاط');
      toast.classList.add('show');
      setTimeout(function () { toast.classList.remove('show'); }, 2400);
    }
  }

  function ensureSection() {
    if (document.getElementById('quran-quiz-section')) return;
    var main = document.querySelector('main.container') || document.querySelector('main') || document.body;
    var anchor = document.getElementById('disclaimer-box');

    var section = document.createElement('section');
    section.id = 'quran-quiz-section';
    section.style.cssText = 'margin-top:28px;display:grid;gap:16px;';
    section.innerHTML =
      '<article style="padding:18px;border-radius:14px;border:1px solid var(--border,#d8e2dc);background:var(--surface,#fff);">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">' +
          '<h2 style="margin:0;">بوابة القرآن الكريم ومشغّل التلاوة</h2>' +
          '<select id="quran-surah-select" aria-label="اختر سورة"></select>' +
        '</div>' +
        '<p id="quran-status" style="color:var(--muted,#556);margin:6px 0 12px;"></p>' +
        '<audio id="quran-audio" controls preload="none" style="width:100%;margin-bottom:12px;"></audio>' +
        '<div id="quran-verses-box" style="max-height:240px;overflow:auto;display:grid;gap:8px;"></div>' +
        '<div id="quran-tafsir-mount" style="margin-top:12px;"></div>' +
        '<div style="margin-top:12px;">' +
          '<button type="button" class="primary" id="btn-quran-done">تسجيل مراجعة السورة (+20 نقطة)</button>' +
        '</div>' +
      '</article>' +
      '<article style="padding:18px;border-radius:14px;border:1px solid var(--border,#d8e2dc);background:var(--surface,#fff);">' +
        '<h2 style="margin-top:0;">الاختبارات الذاتية السريعة</h2>' +
        '<div id="quiz-box"></div>' +
      '</article>';

    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(section, anchor);
    else main.appendChild(section);
  }

  function renderTafsirInside(surahId) {
    var mount = document.getElementById('quran-tafsir-mount');
    if (!mount) return;
    var tafsirMap = window.BENAA_TAFSIR || {};
    var entry = tafsirMap[surahId];
    if (!entry) {
      mount.innerHTML = '<div style="padding:10px;border-radius:10px;background:rgba(15,107,79,.05);color:var(--muted,#556);">التفسير الميسّر لهذه السورة قيد التحميل أو الإضافة.</div>';
      return;
    }
    var visible = localStorage.getItem('benaa_tafsir_open') !== '0';
    var notes = (entry.notesAr || []).map(function (n) { return '<li>' + n + '</li>'; }).join('');
    mount.innerHTML =
      '<div style="padding:12px 14px;border-radius:12px;border:1px solid var(--border,#d8e2dc);background:rgba(15,107,79,.04);">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
          '<strong>' + entry.titleAr + '</strong>' +
          '<button type="button" class="ghost" id="btn-toggle-tafsir-inline">' + (visible ? 'إخفاء التفسير' : 'إظهار التفسير') + '</button>' +
        '</div>' +
        '<div id="tafsir-inline-body" style="margin-top:10px;line-height:1.8;display:' + (visible ? 'block' : 'none') + ';">' +
          '<p style="margin:0 0 8px;">' + entry.summaryAr + '</p>' +
          (notes ? '<ul style="margin:0;padding-right:18px;color:var(--muted,#556);">' + notes + '</ul>' : '') +
        '</div>' +
      '</div>';
    var btn = document.getElementById('btn-toggle-tafsir-inline');
    if (btn) {
      btn.addEventListener('click', function () {
        var next = localStorage.getItem('benaa_tafsir_open') === '0' ? '1' : '0';
        localStorage.setItem('benaa_tafsir_open', next);
        renderTafsirInside(surahId);
      });
    }
  }

  function initPortal() {
    var surahs = Array.isArray(window.BENAA_QURAN) ? window.BENAA_QURAN : [];
    var quizzes = Array.isArray(window.BENAA_QUIZZES) ? window.BENAA_QUIZZES : [];
    var selectEl = document.getElementById('quran-surah-select');
    var versesBox = document.getElementById('quran-verses-box');
    var audioEl = document.getElementById('quran-audio');
    var statusEl = document.getElementById('quran-status');
    var btnDone = document.getElementById('btn-quran-done');
    if (!selectEl || !versesBox || !audioEl) return;

    if (!surahs.length) {
      if (statusEl) statusEl.textContent = 'جاري تحميل بيانات السور من quran-data.js...';
      return false;
    }

    var state = loadState();
    var memorized = new Set(Array.isArray(state.memorized) ? state.memorized : []);

    selectEl.innerHTML = surahs.map(function (s) {
      return '<option value="' + s.id + '">' + s.number + '. ' + s.nameAr + ' (' + s.versesCount + ')</option>';
    }).join('');

    function renderSurah(id, seekSec) {
      var surah = surahs.find(function (s) { return s.id === id; }) || surahs[0];
      selectEl.value = surah.id;
      audioEl.src = surah.audioUrl || '';
      if (statusEl) {
        statusEl.textContent = memorized.has(surah.id)
          ? 'تم تسجيل حفظ/مراجعة ' + surah.nameAr
          : 'جاهز للاستماع — ' + (surah.summaryAr || '');
      }
      versesBox.innerHTML = (surah.verses || []).map(function (v, i) {
        return '<div style="display:flex;gap:10px;padding:8px 10px;border-radius:10px;background:rgba(15,107,79,.06);"><strong>' + (i + 1) + '</strong><span>' + v + '</span></div>';
      }).join('');
      saveState(Object.assign({}, loadState(), { lastSurahId: surah.id, lastTime: seekSec || 0 }));
      renderTafsirInside(surah.id);
    }

    if (!selectEl.dataset.bound) {
      selectEl.dataset.bound = '1';
      selectEl.addEventListener('change', function () { renderSurah(selectEl.value, 0); });
      audioEl.addEventListener('timeupdate', function () {
        saveState(Object.assign({}, loadState(), { lastSurahId: selectEl.value, lastTime: Math.floor(audioEl.currentTime || 0) }));
      });
      if (btnDone) {
        btnDone.addEventListener('click', function () {
          var id = selectEl.value;
          var firstTime = !memorized.has(id);
          memorized.add(id);
          saveState(Object.assign({}, loadState(), { lastSurahId: id, memorized: Array.from(memorized) }));
          renderSurah(id, Math.floor(audioEl.currentTime || 0));
          if (firstTime) awardPoints(20, 'تم تسجيل مراجعة السورة (+20 نقطة)');
          else if (statusEl) statusEl.textContent = 'السورة مسجلة مسبقًا ضمن المراجعات.';
        });
      }
    }

    var initialId = state.lastSurahId && surahs.some(function (s) { return s.id === state.lastSurahId; }) ? state.lastSurahId : surahs[0].id;
    renderSurah(initialId, Number(state.lastTime || 0));

    var quizHost = document.getElementById('quiz-box');
    if (quizHost && quizzes.length && !quizHost.dataset.bound) {
      quizHost.dataset.bound = '1';
      var idx = 0, score = 0;
      function renderQ() {
        var q = quizzes[idx];
        quizHost.innerHTML =
          '<div style="font-weight:700;margin-bottom:10px;">' + (idx + 1) + '/' + quizzes.length + ' — ' + q.questionAr + '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
            q.options.map(function (opt, i) { return '<button type="button" class="ghost quiz-opt" data-idx="' + i + '">' + opt + '</button>'; }).join('') +
          '</div>' +
          '<div id="quiz-feedback" style="margin-top:10px;color:var(--muted,#556);">الدرجة الحالية: ' + score + '</div>';
        quizHost.querySelectorAll('.quiz-opt').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var picked = Number(btn.getAttribute('data-idx'));
            var fb = document.getElementById('quiz-feedback');
            if (picked === q.correctIndex) {
              score += q.points;
              awardPoints(q.points, 'إجابة صحيحة (+' + q.points + ' نقاط)');
              if (fb) fb.textContent = 'أحسنت! الدرجة الحالية: ' + score;
            } else if (fb) {
              fb.textContent = 'الصحيح هو: ' + q.options[q.correctIndex];
            }
            setTimeout(function () { idx = (idx + 1) % quizzes.length; renderQ(); }, 900);
          });
        });
      }
      renderQ();
    }
    return true;
  }

  function boot() {
    ensureSection();
    if (!Array.isArray(window.BENAA_QURAN)) loadScriptOnce('./quran-data.js', 'benaa-quran-data-script');
    if (!window.BENAA_TAFSIR) loadScriptOnce('./quran-tafsir.js', 'benaa-quran-tafsir-script');

    var attempts = 0;
    var timer = setInterval(function () {
      attempts += 1;
      if (initPortal() || attempts >= 20) clearInterval(timer);
    }, 250);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
window.addEventListener('error', function (e) {
  var host = document.getElementById('quran-status') || document.body;
  if (host && !document.getElementById('benaa-err-note')) {
    var d = document.createElement('div');
    d.id = 'benaa-err-note';
    d.style.cssText = 'padding:10px;margin:10px 0;border:1px solid #c00;border-radius:8px;color:#900;background:#fff5f5;font-size:13px;';
    d.textContent = 'خطأ برمجي: ' + (e.message || 'تعذر تحميل أحد ملفات القرآن');
    host.appendChild(d);
  }
});
