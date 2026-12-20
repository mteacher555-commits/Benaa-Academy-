(function () {
  var STORAGE_KEY = 'benaa_quran_state_v1';
  var SCRIPTS = ['./quran-data.js', './quran-tafsir.js'];
  var loadedFlags = {};
  var quizIndex = 0;
  var quizScore = 0;

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : {};
      return {
        lastSurahId: parsed.lastSurahId || 'fatiha',
        completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : [],
        tafsirOpen: parsed.tafsirOpen !== false
      };
    } catch (_) {
      return { lastSurahId: 'fatiha', completedIds: [], tafsirOpen: true };
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function showErrorNote(message) {
    var host = document.getElementById('quran-status') || document.getElementById('quran-quiz-section') || document.body;
    if (!host) return;
    var note = document.getElementById('benaa-err-note');
    if (!note) {
      note = document.createElement('div');
      note.id = 'benaa-err-note';
      note.style.cssText =
        'padding:10px 12px;margin:10px 0;border:1px solid #c62828;border-radius:10px;color:#8e1b1b;background:#fff5f5;font-size:13px;';
      host.appendChild(note);
    }
    note.textContent = 'خطأ برمجي: ' + message;
  }

  window.addEventListener('error', function (event) {
    if (event && event.message) {
      showErrorNote(event.message);
    }
  });

  function loadScriptSequential(list, idx, done) {
    if (idx >= list.length) {
      if (typeof done === 'function') done();
      return;
    }
    var src = list[idx];
    if (loadedFlags[src]) {
      loadScriptSequential(list, idx + 1, done);
      return;
    }
    var existing = document.querySelector('script[data-benaa-quran-src="' + src + '"]');
    if (existing) {
      loadedFlags[src] = true;
      loadScriptSequential(list, idx + 1, done);
      return;
    }
    var script = document.createElement('script');
    script.src = src;
    script.setAttribute('data-benaa-quran-src', src);
    script.onload = function () {
      loadedFlags[src] = true;
      loadScriptSequential(list, idx + 1, done);
    };
    script.onerror = function () {
      showErrorNote('تعذر تحميل ' + src);
      loadScriptSequential(list, idx + 1, done);
    };
    (document.body || document.documentElement).appendChild(script);
  }

  function ensureSection() {
    var section = document.getElementById('quran-quiz-section');
    if (section) return section;

    var main = document.querySelector('main.container') || document.querySelector('main') || document.body;
    var anchor = document.getElementById('disclaimer-box');

    section = document.createElement('section');
    section.id = 'quran-quiz-section';
    section.style.cssText = 'margin-top:28px;display:grid;gap:16px;';

    section.innerHTML =
      '<article style="padding:18px;border-radius:14px;border:1px solid var(--border,#d8e2dc);background:var(--surface,#fff);">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">' +
          '<div>' +
            '<h2 style="margin:0 0 4px;">بوابة القرآن الكريم ومشغّل التلاوة</h2>' +
            '<div id="quran-status" style="font-size:13px;color:var(--muted,#556);">جاري تجهيز السور والتفسير...</div>' +
          '</div>' +
          '<select id="quran-surah-select" style="padding:8px 12px;border-radius:10px;border:1px solid var(--border,#cbd5e1);background:var(--surface,#fff);color:inherit;"></select>' +
        '</div>' +
        '<div id="quran-summary" style="margin-top:12px;line-height:1.8;color:var(--muted,#475569);"></div>' +
        '<audio id="quran-audio" controls preload="none" style="width:100%;margin-top:12px;"></audio>' +
        '<div id="quran-verses" style="margin-top:14px;display:grid;gap:8px;"></div>' +
        '<div id="quran-tafsir-box" style="margin-top:14px;padding:12px 14px;border-radius:12px;border:1px solid var(--border,#d8e2dc);background:rgba(15,107,79,.04);">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
            '<strong id="tafsir-title">التفسير الميسّر</strong>' +
            '<button type="button" class="ghost" id="btn-toggle-tafsir">إخفاء التفسير</button>' +
          '</div>' +
          '<div id="tafsir-body" style="margin-top:10px;"></div>' +
        '</div>' +
        '<div style="margin-top:14px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">' +
          '<button type="button" id="btn-quran-done">تحديد السورة كمكتملة</button>' +
          '<span id="quran-completed-badge" style="font-size:13px;color:var(--muted,#556);"></span>' +
        '</div>' +
      '</article>' +
      '<article id="quran-quiz-card" style="padding:18px;border-radius:14px;border:1px solid var(--border,#d8e2dc);background:var(--surface,#fff);">' +
        '<h3 style="margin:0 0 10px;">اختبار ذاتي سريع</h3>' +
        '<div id="quran-quiz-host"></div>' +
      '</article>';

    if (anchor && anchor.parentNode) {
      anchor.parentNode.insertBefore(section, anchor);
    } else {
      main.appendChild(section);
    }
    return section;
  }

  function renderTafsir(surah, state) {
    var titleEl = document.getElementById('tafsir-title');
    var bodyEl = document.getElementById('tafsir-body');
    var toggleBtn = document.getElementById('btn-toggle-tafsir');
    var tafsirMap = window.BENAA_TAFSIR || {};
    var entry = tafsirMap[surah.id] || {
      titleAr: 'التفسير الميسّر — سورة ' + surah.nameAr,
      summaryAr: surah.summaryAr || '',
      notesAr: []
    };

    if (titleEl) titleEl.textContent = entry.titleAr;
    if (bodyEl) {
      var notes = Array.isArray(entry.notesAr) ? entry.notesAr : [];
      var notesHtml = notes.length
        ? '<ul style="margin:8px 0 0;padding-right:18px;color:var(--muted,#556);">' +
          notes.map(function (n) { return '<li style="margin-bottom:4px;">' + n + '</li>'; }).join('') +
          '</ul>'
        : '';
      bodyEl.innerHTML = '<p style="margin:0;line-height:1.8;">' + (entry.summaryAr || '') + '</p>' + notesHtml;
      bodyEl.style.display = state.tafsirOpen ? 'block' : 'none';
    }
    if (toggleBtn) {
      toggleBtn.textContent = state.tafsirOpen ? 'إخفاء التفسير' : 'إظهار التفسير';
      if (!toggleBtn.dataset.bound) {
        toggleBtn.dataset.bound = '1';
        toggleBtn.addEventListener('click', function () {
          var current = loadState();
          current.tafsirOpen = !current.tafsirOpen;
          saveState(current);
          var list = Array.isArray(window.BENAA_QURAN) ? window.BENAA_QURAN : [];
          var activeSurah = list.find(function (s) { return s.id === current.lastSurahId; }) || list[0];
          if (activeSurah) renderTafsir(activeSurah, current);
        });
      }
    }
  }

  function renderQuiz() {
    var host = document.getElementById('quran-quiz-host');
    var quizzes = Array.isArray(window.BENAA_QUIZZES) ? window.BENAA_QUIZZES : [];
    if (!host) return;
    if (!quizzes.length) {
      host.textContent = 'لا توجد أسئلة متاحة حاليًا.';
      return;
    }

    var q = quizzes[quizIndex % quizzes.length];
    host.innerHTML =
      '<div style="font-weight:700;margin-bottom:10px;">' + (quizIndex + 1) + '. ' + q.questionAr + '</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
        (q.options || []).map(function (opt, i) {
          return '<button type="button" class="ghost quiz-opt" data-idx="' + i + '">' + opt + '</button>';
        }).join('') +
      '</div>' +
      '<div id="quiz-feedback" style="margin-top:10px;color:var(--muted,#556);"></div>';

    host.querySelectorAll('.quiz-opt').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var picked = Number(btn.getAttribute('data-idx'));
        var fb = document.getElementById('quiz-feedback');
        if (picked === q.correctIndex) {
          quizScore += Number(q.points || 10);
          if (fb) fb.textContent = 'إجابة صحيحة! الدرجة الحالية: ' + quizScore;
        } else if (fb) {
          fb.textContent = 'الإجابة الصحيحة هي: ' + q.options[q.correctIndex];
        }
        setTimeout(function () {
          quizIndex = (quizIndex + 1) % quizzes.length;
          renderQuiz();
        }, 1200);
      });
    });
  }

  function renderSurah(surah, state) {
    if (!surah) return;
    state.lastSurahId = surah.id;
    saveState(state);

    var statusEl = document.getElementById('quran-status');
    var summaryEl = document.getElementById('quran-summary');
    var audioEl = document.getElementById('quran-audio');
    var versesEl = document.getElementById('quran-verses');
    var badgeEl = document.getElementById('quran-completed-badge');

    if (statusEl) {
      statusEl.textContent = 'سورة ' + surah.nameAr + ' — عدد الآيات: ' + (surah.versesCount || (surah.verses || []).length);
    }
    if (summaryEl) summaryEl.textContent = surah.summaryAr || '';
    if (audioEl && surah.audioUrl && audioEl.src !== surah.audioUrl) {
      audioEl.src = surah.audioUrl;
    }
    if (versesEl) {
      var verses = Array.isArray(surah.verses) ? surah.verses : [];
      versesEl.innerHTML = verses.map(function (v, idx) {
        return '<div style="padding:10px 12px;border-radius:10px;background:rgba(0,0,0,.03);line-height:2;">' +
          '<strong>(' + (idx + 1) + ')</strong> ' + v +
        '</div>';
      }).join('');
    }
    if (badgeEl) {
      var done = state.completedIds.indexOf(surah.id) !== -1;
      badgeEl.textContent = done ? 'تم إكمال هذه السورة' : 'لم تُستكمل بعد';
    }

    renderTafsir(surah, state);
  }

  function initPortal() {
    var surahs = Array.isArray(window.BENAA_QURAN) ? window.BENAA_QURAN : [];
    if (!surahs.length) return false;

    ensureSection();
    var state = loadState();
    var selectEl = document.getElementById('quran-surah-select');
    var doneBtn = document.getElementById('btn-quran-done');

    if (selectEl) {
      selectEl.innerHTML = surahs.map(function (s) {
        return '<option value="' + s.id + '">' + s.number + '. ' + s.nameAr + '</option>';
      }).join('');
      var currentSurah = surahs.find(function (s) { return s.id === state.lastSurahId; }) || surahs[0];
      selectEl.value = currentSurah.id;

      if (!selectEl.dataset.bound) {
        selectEl.dataset.bound = '1';
        selectEl.addEventListener('change', function () {
          var nextState = loadState();
          var picked = surahs.find(function (s) { return s.id === selectEl.value; }) || surahs[0];
          renderSurah(picked, nextState);
        });
      }
      renderSurah(currentSurah, state);
    }

    if (doneBtn && !doneBtn.dataset.bound) {
      doneBtn.dataset.bound = '1';
      doneBtn.addEventListener('click', function () {
        var nextState = loadState();
        var activeId = (selectEl && selectEl.value) || nextState.lastSurahId;
        if (nextState.completedIds.indexOf(activeId) === -1) {
          nextState.completedIds.push(activeId);
          saveState(nextState);
        }
        var picked = surahs.find(function (s) { return s.id === activeId; }) || surahs[0];
        renderSurah(picked, nextState);
      });
    }

    renderQuiz();
    return true;
  }

  function boot() {
    ensureSection();
    loadScriptSequential(SCRIPTS, 0, function () {
      var attempts = 0;
      var timer = setInterval(function () {
        attempts += 1;
        if (initPortal() || attempts >= 30) {
          clearInterval(timer);
          if (!Array.isArray(window.BENAA_QURAN) || !window.BENAA_QURAN.length) {
            showErrorNote('لم يتم تحميل بيانات السور من quran-data.js');
          }
        }
      }, 250);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
