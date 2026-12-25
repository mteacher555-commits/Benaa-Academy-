(function () {
  var STORAGE_KEY = 'benaa_daily_challenges_v1';

  var CHALLENGES = [
    { id: 'quran_recite', title: 'تلاوة ورد اليوم بتدبر', points: 15 },
    { id: 'tafsir_read', title: 'قراءة تفسير آية أو سورة قصيرة', points: 10 },
    { id: 'adab_act', title: 'تطبيق خُلق أو خدمة للأسرة', points: 10 }
  ];

  function getTodayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }

  function loadState() {
    var today = getTodayKey();
    try {
      var parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      if (parsed.date === today && Array.isArray(parsed.done)) {
        return { date: today, done: parsed.done };
      }
    } catch (e) {}
    return { date: today, done: [] };
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function addBonusPoints(pts) {
    try {
      var current = Number(localStorage.getItem('benaa_points') || '0');
      localStorage.setItem('benaa_points', String(current + pts));
      var ptsEl = document.getElementById('points-val');
      if (ptsEl) ptsEl.textContent = String(current + pts);
    } catch (e) {}
  }

  function renderChallenges() {
    var main = document.querySelector('main');
    if (!main) return;

    var existing = document.getElementById('benaa-daily-challenges-card');
    if (existing) existing.remove();

    var state = loadState();
    var card = document.createElement('section');
    card.id = 'benaa-daily-challenges-card';
    card.className = 'card section';
    card.style.cssText = 'margin-top:16px;';

    var header = document.createElement('div');
    header.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px;';

    var title = document.createElement('h2');
    title.className = 'section-title';
    title.style.margin = '0';
    title.textContent = 'تحديات اليوم (' + state.done.length + '/' + CHALLENGES.length + ')';

    var resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'ghost';
    resetBtn.textContent = 'إعادة ضبط اليوم';
    resetBtn.addEventListener('click', function () {
      var fresh = { date: getTodayKey(), done: [] };
      saveState(fresh);
      renderChallenges();
    });

    header.appendChild(title);
    header.appendChild(resetBtn);
    card.appendChild(header);

    var list = document.createElement('div');
    list.style.cssText = 'display:grid;gap:10px;';

    CHALLENGES.forEach(function (ch) {
      var isDone = state.done.indexOf(ch.id) !== -1;
      var row = document.createElement('div');
      row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 12px;border-radius:12px;border:1px solid #d9e6e0;';

      var label = document.createElement('span');
      label.textContent = ch.title + ' (+' + ch.points + ')';

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = isDone ? 'done' : 'primary';
      btn.disabled = isDone;
      btn.textContent = isDone ? 'مكتمل' : 'إتمام';
      btn.addEventListener('click', function () {
        if (state.done.indexOf(ch.id) !== -1) return;
        state.done.push(ch.id);
        saveState(state);
        addBonusPoints(ch.points);
        renderChallenges();
      });

      row.appendChild(label);
      row.appendChild(btn);
      list.appendChild(row);
    });

    card.appendChild(list);

    var anchor = document.getElementById('benaa-brand-identity-bar');
    if (anchor && anchor.nextSibling) {
      main.insertBefore(card, anchor.nextSibling);
    } else {
      main.insertBefore(card, main.firstChild);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderChallenges);
  } else {
    renderChallenges();
  }
})();
