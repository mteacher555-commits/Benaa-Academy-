(function () {
  var BRAND_CONFIG = {
    primaryName: 'أكاديمية بناء',
    secondaryName: 'بناء الإنسان',
    tagline: 'علم • تلاوة • تزكية وأثر',
    storageKey: 'benaa_identity_v1'
  };

  function createLogoSvg() {
    return (
      '<svg width="44" height="44" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<rect x="2" y="2" width="40" height="40" rx="12" fill="#0f6b4f"/>' +
        '<path d="M12 29V20.5C12 15.25 16.25 11 22 11C27.75 11 32 15.25 32 20.5V29" stroke="#f5f1e6" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M16.5 29V22.5C16.5 19.46 18.96 17 22 17C25.04 17 27.5 19.46 27.5 22.5V29" stroke="#e5b84b" stroke-width="2.2" stroke-linecap="round"/>' +
        '<path d="M9 32.5H35" stroke="#f5f1e6" stroke-width="2.6" stroke-linecap="round"/>' +
        '<circle cx="22" cy="8.2" r="1.8" fill="#e5b84b"/>' +
      '</svg>'
    );
  }

  function getProgressStats() {
    var completed = [];
    var lastSurah = 'الفاتحة';
    try {
      completed = JSON.parse(localStorage.getItem('benaa_completed') || '[]');
      if (!Array.isArray(completed)) completed = [];
    } catch (e) {
      completed = [];
    }
    try {
      var savedSurah = localStorage.getItem('benaa_last_surah');
      if (savedSurah) lastSurah = savedSurah;
    } catch (e) {}
    return {
      count: completed.length,
      last: lastSurah
    };
  }

  function renderIdentityWidget() {
    var main = document.querySelector('main');
    if (!main) return;

    var existing = document.getElementById('benaa-brand-identity-bar');
    if (existing) existing.remove();

    var stats = getProgressStats();
    var bar = document.createElement('section');
    bar.id = 'benaa-brand-identity-bar';
    bar.style.cssText =
      'display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;' +
      'padding:14px 16px;margin:0 0 16px;border-radius:16px;background:#ffffff;' +
      'border:1px solid #d9e6e0;box-shadow:0 4px 14px rgba(15,107,79,0.06);';

    bar.innerHTML =
      '<div style="display:flex;align-items:center;gap:12px;">' +
        createLogoSvg() +
        '<div>' +
          '<div style="font-weight:800;font-size:17px;color:#0f6b4f;">' +
            BRAND_CONFIG.primaryName + ' — ' + BRAND_CONFIG.secondaryName +
          '</div>' +
          '<div style="font-size:13px;color:#4b5d56;">' + BRAND_CONFIG.tagline + '</div>' +
        '</div>' +
      '</div>' +
      '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">' +
        '<span style="padding:6px 10px;border-radius:999px;background:#eef6f2;color:#0f6b4f;font-size:13px;">' +
          'الإنجاز المحفوظ: <strong>' + stats.count + '</strong>' +
        '</span>' +
        '<button type="button" id="benaa-copy-progress-btn" style="padding:8px 12px;border-radius:10px;border:1px solid #0f6b4f;background:#0f6b4f;color:#fff;cursor:pointer;font-size:13px;">' +
          'نسخ ملخص التقدم' +
        '</button>' +
      '</div>';

    main.insertBefore(bar, main.firstChild);

    var copyBtn = document.getElementById('benaa-copy-progress-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var latest = getProgressStats();
        var summary =
          BRAND_CONFIG.primaryName + ' — ' + BRAND_CONFIG.secondaryName +
          ' | الدروس المكتملة: ' + latest.count +
          ' | آخر سورة: ' + latest.last;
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
