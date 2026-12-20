(function () {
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

  function mountTafsirBox() {
    const selectEl = document.getElementById('quran-surah-select');
    const audioEl = document.getElementById('quran-audio');
    if (!selectEl || !audioEl) return;

    const hostArticle = audioEl.closest('article') || audioEl.parentElement;
    if (!hostArticle || document.getElementById('quran-tafsir-box')) return;

    const box = document.createElement('div');
    box.id = 'quran-tafsir-box';
    box.style.cssText =
      'margin-top:12px;padding:12px 14px;border-radius:12px;border:1px solid var(--border,#d8e2dc);background:rgba(15,107,79,.04);';
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <strong id="tafsir-title">التفسير الميسّر</strong>
        <button type="button" class="ghost" id="btn-toggle-tafsir">إظهار / إخفاء التفسير</button>
      </div>
      <div id="tafsir-body" style="margin-top:10px;line-height:1.8;"></div>
    `;

    const doneBtn = document.getElementById('btn-quran-done');
    if (doneBtn && doneBtn.parentElement) {
      hostArticle.insertBefore(box, doneBtn.parentElement);
    } else {
      hostArticle.appendChild(box);
    }

    const bodyEl = document.getElementById('tafsir-body');
    const titleEl = document.getElementById('tafsir-title');
    const toggleBtn = document.getElementById('btn-toggle-tafsir');

    let visible = localStorage.getItem('benaa_tafsir_open') !== '0';

    function renderTafsir() {
      const id = selectEl.value || 'fatiha';
      const entry = window.BENAA_TAFSIR[id];
      if (!entry || !bodyEl || !titleEl) return;

      titleEl.textContent = entry.titleAr;
      bodyEl.style.display = visible ? 'block' : 'none';
      const pointsHtml = (entry.notesAr || [])
        .map((n) => `<li style="margin-bottom:4px;">${n}</li>`)
        .join('');
      bodyEl.innerHTML = `
        <p style="margin:0 0 8px;">${entry.summaryAr}</p>
        <ul style="margin:0;padding-right:18px;color:var(--muted,#556);">${pointsHtml}</ul>
      `;
    }

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        visible = !visible;
        localStorage.setItem('benaa_tafsir_open', visible ? '1' : '0');
        renderTafsir();
      });
    }

    selectEl.addEventListener('change', renderTafsir);
    renderTafsir();
  }

  function start() {
    mountTafsirBox();
    setTimeout(mountTafsirBox, 400);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
