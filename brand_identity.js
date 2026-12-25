(function () {
  var BRAND_CONFIG = {
    primaryName: 'أكاديمية بناء',
    secondaryName: 'بناء الإنسان',
    tagline: 'علم • تلاوة • تزكية وأثر',
    storageKey: 'benaa_identity_v1'
  };

  function createLogoSvg() {
    return (
      '<svg width="44" height="44" viewBox="0 0 48 48" fill="none" aria-hidden="true">' +
        '<rect x="3" y="3" width="42" height="42" rx="12" fill="#0f6b4f"/>' +
        '<path d="M14 33V17l10-5 10 5v16" stroke="#f4efe6" stroke-width="2.6" stroke-linejoin="round"/>' +
        '<path d="M24 12v21M19 23h10" stroke="#e3b341" stroke-width="2.4" stroke-linecap="round"/>' +
      '</svg>'
    );
  }

  function getProgressStats() {
    var completedCount = 0;
    var lastSurah = '—';
    try {
      var raw = localStorage.getItem('benaa_quran_state_v1');
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed.completedIds)) completedCount = parsed.completedIds.length;
        if (parsed.lastSurahId) lastSurah = parsed.lastSurahId;
      }
    } catch (_) {}
    return { completedCount: completedCount, lastSurah: lastSurah };
  }

  function renderIdentityWidget() {
    if (document.getElementById('benaa-brand-bar')) return;

    var main = document.querySelector('main.container') || document.querySelector('main') || document.body;
    if (!main) return;

    var stats = getProgressStats();
    var bar = document.createElement('section');
    bar.id = 'benaa-brand-bar';
    bar.style.cssText =
      'margin:18px 0;padding:16px 18px;border-radius:16px;' +
      'border:1px solid var(--border,#d8e2dc);background:var(--surface,#fff);' +
      'display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;';

    bar.innerHTML =
      '<div style="display:flex;align-items:center;gap:12px;">' +
        createLogoSvg() +
        '<div>' +
          '<div style="font-size:18px;font-weight:800;line-height:1.3;">' +
            BRAND_CONFIG.primaryName +
            ' <span style="color:#0f6b4f;">— ' + BRAND_CONFIG.secondaryName + '</span>' +
          '</div>' +
          '<div style="font-size:13px;color:var(--muted,#556);">' + BRAND_CONFIG.tagline + '</div>' +
        '</div>' +
      '</div>' +
      '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;">' +
        '<span style="padding:6px 10px;border-radius:999px;background:rgba(15,107,79,.08);font-size:13px;">' +
          'الإنجاز المحفوظ: <strong>' + stats.completedCount + '</strong>' +
        '</span>' +
        '<button type="button" class="ghost" id="btn-copy-summary">نسخ ملخص التقدم</button>' +
      '</div>';

    main.insertBefore(bar, main.firstChild);

    var copyBtn = document.getElementById('btn-copy-summary');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var latest = getProgressStats();
        var summary =
          BRAND_CONFIG.primaryName + ' — ' + BRAND_CONFIG.secondaryName +
          ' | السور المكتملة: ' + latest.completedCount +
          ' | آخر سورة: ' + latest.lastSurah;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(summary).then(function () {
            copyBtn.textContent = 'تم النسخ';
          }).catch(function () {});
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderIdentityWidget);
  } else {
    renderIdentityWidget();
  }
})();
