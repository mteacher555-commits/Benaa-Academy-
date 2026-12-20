(function () {
  var STORAGE_OPEN_KEY = 'benaa_tafsir_open';

  window.BENAA_TAFSIR = {
    fatiha: {
      titleAr: 'التفسير الميسّر — سورة الفاتحة',
      summaryAr:
        'تفتتح السورة بذكر أسماء الله الحسنى (الرحمن الرحيم)، وتُقرّر أن الحمد والثناء الكامل لله وحده رب العالمين، وتُذكّر بيوم الجزاء، ثم تُعلّم العبد الإخلاص في العبادة والاستعانة، وختامها سؤال الهداية إلى صراط الأنبياء والصالحين بعيدًا عن طريق المغضوب عليهم والضالين.',
      notesAr: [
        'الاستعانة بالله تجمع بين التوكل والعمل.',
        'الصراط المستقيم هو الإسلام والعمل بالحق.'
      ]
    },
    ikhlas: {
      titleAr: 'التفسير الميسّر — سورة الإخلاص',
      summaryAr:
        'تُبيّن تفرد الله بالألوهية والكمال؛ فهو أحد لا شريك له، وصمد تقصده الخلائق في حوائجها، لم يلد ولم يولد لأنه غني عن الصاحبة والولد، ولم يكن له نظير أو مكافئ في ذاته وصفاته.',
      notesAr: [
        '«الصمد»: السيد كامل السؤدد الذي يُصمد إليه في كل أمر.',
        'السورة خالصة في تقرير التوحيد العلمي والعملي.'
      ]
    },
    falaq: {
      titleAr: 'التفسير الميسّر — سورة الفلق',
      summaryAr:
        'يأمر الله نبيه والمؤمنين بالتحصّن به وحده من كل شر واقع أو متوقع: من شر المخلوقات عمومًا، ومن شر الليل إذا أظلم، ومن شر السحر والعقد، ومن شر الحاسد إذا أظهر حسده وعمل بمقتضاه.',
      notesAr: [
        'الاستعاذة بالله من أعظم أسباب الطمأنينة والوقاية.',
        'تُقرأ مع الناس والإخلاص صباحًا ومساءً وعند النوم.'
      ]
    }
  };

  function isOpen() {
    try {
      return localStorage.getItem(STORAGE_OPEN_KEY) !== '0';
    } catch (_) {
      return true;
    }
  }

  function setOpen(val) {
    try {
      localStorage.setItem(STORAGE_OPEN_KEY, val ? '1' : '0');
    } catch (_) {}
  }

  function getSelectedSurahId() {
    var selectEl = document.getElementById('quran-surah-select');
    if (selectEl && selectEl.value) return selectEl.value;
    try {
      var st = JSON.parse(localStorage.getItem('benaa_quran_state_v1') || '{}');
      if (st && st.lastSurahId) return st.lastSurahId;
    } catch (_) {}
    return 'fatiha';
  }

  function buildBodyHtml(entry) {
    var notes = Array.isArray(entry.notesAr) ? entry.notesAr : [];
    var notesHtml = notes.length
      ? '<ul style="margin:8px 0 0;padding-right:18px;color:var(--muted,#556);">' +
        notes.map(function (n) { return '<li style="margin-bottom:4px;">' + n + '</li>'; }).join('') +
        '</ul>'
      : '';
    return '<p style="margin:0;line-height:1.8;">' + entry.summaryAr + '</p>' + notesHtml;
  }

  function ensureTafsirContainer() {
    var existing = document.getElementById('quran-tafsir-box');
    if (existing) return existing;

    var box = document.createElement('div');
    box.id = 'quran-tafsir-box';
    box.style.cssText =
      'margin-top:12px;padding:12px 14px;border-radius:12px;border:1px solid var(--border,#d8e2dc);background:rgba(15,107,79,.04);';
    box.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
        '<strong id="tafsir-title">التفسير الميسّر</strong>' +
        '<button type="button" class="ghost" id="btn-toggle-tafsir">إظهار / إخفاء التفسير</button>' +
      '</div>' +
      '<div id="tafsir-body" style="margin-top:10px;"></div>';

    var audioEl = document.getElementById('quran-audio');
    var doneBtn = document.getElementById('btn-quran-done');
    var hostArticle = audioEl ? (audioEl.closest('article') || audioEl.parentElement) : null;

    if (hostArticle && doneBtn && doneBtn.parentElement && doneBtn.parentElement.parentElement === hostArticle) {
      hostArticle.insertBefore(box, doneBtn.parentElement);
    } else if (hostArticle) {
      hostArticle.appendChild(box);
    } else {
      var section = document.getElementById('quran-quiz-section');
      if (!section) {
        var main = document.querySelector('main.container') || document.querySelector('main') || document.body;
        var anchor = document.getElementById('disclaimer-box');
        section = document.createElement('section');
        section.id = 'quran-quiz-section';
        section.style.cssText = 'margin-top:28px;display:grid;gap:16px;';
        if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(section, anchor);
        else main.appendChild(section);
      }
      var article = document.createElement('article');
      article.style.cssText =
        'padding:18px;border-radius:14px;border:1px solid var(--border,#d8e2dc);background:var(--surface,#fff);';
      article.appendChild(box);
      section.appendChild(article);
    }

    return box;
  }

  function renderTafsir() {
    var box = ensureTafsirContainer();
    if (!box) return;

    var surahId = getSelectedSurahId();
    var entry = window.BENAA_TAFSIR[surahId] || window.BENAA_TAFSIR.fatiha;
    var titleEl = document.getElementById('tafsir-title');
    var bodyEl = document.getElementById('tafsir-body');
    var toggleBtn = document.getElementById('btn-toggle-tafsir');
    var open = isOpen();

    if (titleEl) titleEl.textContent = entry.titleAr;
    if (bodyEl) {
      bodyEl.innerHTML = buildBodyHtml(entry);
      bodyEl.style.display = open ? 'block' : 'none';
    }
    if (toggleBtn) {
      toggleBtn.textContent = open ? 'إخفاء التفسير' : 'إظهار التفسير';
      if (!toggleBtn.dataset.bound) {
        toggleBtn.dataset.bound = '1';
        toggleBtn.addEventListener('click', function () {
          setOpen(!isOpen());
          renderTafsir();
        });
      }
    }

    var selectEl = document.getElementById('quran-surah-select');
    if (selectEl && !selectEl.dataset.tafsirBound) {
      selectEl.dataset.tafsirBound = '1';
      selectEl.addEventListener('change', renderTafsir);
    }
  }

  function boot() {
    renderTafsir();
    setTimeout(renderTafsir, 500);
    setTimeout(renderTafsir, 1500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
