(() => {
  "use strict";

  const CFG = {
    waNumber: "201115848902",
    dailyCap: 120,
    dailyGain: 25,
    raffleDays: 15,
    memberDiscountRate: 0.2,
    payment: {
      wallet: "01115848902",
      instapayHandle: "abnomer1212@instapay",
      instapayLink: "https://ipn.eg/S/abnomer1212/instapay/5nzhiF"
    },
    keys: {
      currency: "benaa_currency_v1",
      contest: "benaa_monthly_contest_v2",
      prefs: "benaa_contest_store_prefs_v1",
      cart: "benaa_store_cart_v1"
    },
    currencies: {
      EGP: { ar: "ج.م", en: "EGP" },
      SAR: { ar: "ر.س", en: "SAR" },
      AED: { ar: "د.إ", en: "AED" },
      QAR: { ar: "ر.ق", en: "QAR" }
    },
    storeItems: [
      { id: "summary-pack", category: "notes", tagAr: "PDF • مراجعة سريعة", tagEn: "PDF • Quick Revision", titleAr: "مذكرة ملخصات المسارات الأساسية", titleEn: "Core Tracks Summary Notes", prices: { EGP: 49, SAR: 5, AED: 5, QAR: 5 } },
      { id: "question-bank", category: "curricula", tagAr: "مناهج + نماذج", tagEn: "Curricula + Models", titleAr: "بنك الأسئلة والاختبارات المحلولة", titleEn: "Solved Question Bank", prices: { EGP: 79, SAR: 8, AED: 8, QAR: 8 } },
      { id: "teacher-kit", category: "kits", tagAr: "مذكرات + خطط متابعة", tagEn: "Notes + Study Planners", titleAr: "حقيبة المعلم والأسرة الشاملة", titleEn: "Teacher & Family Complete Kit", prices: { EGP: 129, SAR: 11, AED: 11, QAR: 11 } }
    ]
  };

  const CATALOG = Object.fromEntries(CFG.storeItems.map((item) => [item.id, item]));
  let renderTimer = null;
  let isRendering = false;

  const isEnglish = () => document.documentElement.lang === "en";
  const getCurrency = () => {
    const cur = localStorage.getItem(CFG.keys.currency) || "EGP";
    return CFG.currencies[cur] ? cur : "EGP";
  };

  const readJson = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key) || "null") ?? fallback; } catch { return fallback; }
  };
  const writeJson = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  };

  const getMonthKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}`; };
  const getDayKey = () => `${getMonthKey()}-${new Date().getDate()}`;

  const loadContest = () => {
    const month = getMonthKey(), day = getDayKey(), raw = readJson(CFG.keys.contest, null);
    if (!raw || raw.month !== month) return { month, points: 50, streak: 1, activeDays: 1, lastDay: day, todayEarned: 0 };
    return {
      month,
      points: Number(raw.points ?? 50),
      streak: Number(raw.streak ?? 1),
      activeDays: Number(raw.activeDays ?? 1),
      lastDay: raw.lastDay || day,
      todayEarned: raw.lastDay === day ? Number(raw.todayEarned ?? 0) : 0
    };
  };

  const loadPrefs = () => {
    const raw = readJson(CFG.keys.prefs, {});
    return {
      filter: ["all", "notes", "curricula", "kits"].includes(raw.filter) ? raw.filter : "all",
      hideBoard: Boolean(raw.hideBoard),
      memberDiscount: Boolean(raw.memberDiscount)
    };
  };

  const loadCart = () => {
    const raw = readJson(CFG.keys.cart, {}), clean = {};
    Object.entries(raw || {}).forEach(([id, qty]) => {
      const n = Number(qty);
      if (CATALOG[id] && Number.isFinite(n) && n > 0) clean[id] = Math.min(20, Math.floor(n));
    });
    return clean;
  };

  const formatMoney = (amount, currency, en, discount) => {
    const value = discount ? Math.max(1, Math.round(amount * (1 - CFG.memberDiscountRate))) : amount;
    return `${value} ${en ? CFG.currencies[currency].en : CFG.currencies[currency].ar}`;
  };

  const waUrl = (text) => `https://wa.me/${CFG.waNumber}?text=${encodeURIComponent(text)}`;

  const copySafe = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(text); return; } catch {}
    }
    const ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } finally { document.body.removeChild(ta); }
  };
  const injectStyles = () => {
    const id = "benaa-addons-unified-style";
    if (document.getElementById(id)) return;

    const style = document.createElement("style");
    style.id = id;
    style.textContent = `
      .benaa-addon-section { margin-top: 18px; padding: 18px; border-radius: 16px; border: 1px solid rgba(15, 23, 42, 0.14); background: #ffffff; color: #0f172a; }
      .benaa-addon-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 12px; }
      .benaa-addon-sub { font-size: 0.9rem; opacity: 0.82; }
      .benaa-pill-row { display: flex; flex-wrap: wrap; gap: 8px; margin: 10px 0 12px; }
      .benaa-pill { padding: 6px 12px; border-radius: 999px; border: 1px solid rgba(21, 128, 61, 0.38); background: transparent; color: #15803d; font-weight: 700; font-size: 0.85rem; cursor: pointer; }
      .benaa-pill.is-active { background: #15803d; color: #ffffff; }
      .benaa-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; margin-top: 12px; }
      .benaa-card { display: flex; flex-direction: column; justify-content: space-between; gap: 10px; padding: 14px; border-radius: 14px; border: 1px solid rgba(21, 128, 61, 0.22); background: rgba(21, 128, 61, 0.04); }
      .benaa-badge { display: inline-block; width: fit-content; font-size: 0.78rem; font-weight: 700; padding: 3px 9px; border-radius: 999px; background: rgba(21, 128, 61, 0.14); color: #15803d; }
      .benaa-price { font-size: 1.05rem; font-weight: 800; }
      .benaa-board { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }
      .benaa-board-row, .benaa-cart-row, .benaa-copy-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 12px; border-radius: 12px; border: 1px solid rgba(15, 23, 42, 0.12); background: rgba(248, 250, 252, 0.92); }
      .benaa-copy-row { margin-top: 10px; }
      .benaa-copy-meta { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1 1 180px; }
      .benaa-copy-label { font-size: 0.82rem; opacity: 0.78; }
      .benaa-copy-value { font-weight: 700; direction: ltr; unicode-bidi: isolate; word-break: break-all; }
      .benaa-actions { display: flex; flex-direction: column; gap: 10px; margin-top: 12px; }
      @media (min-width: 640px) { .benaa-actions { flex-direction: row; } }
      .benaa-btn, .benaa-copy-btn { min-height: 40px; padding: 8px 14px; border-radius: 12px; font-weight: 700; cursor: pointer; border: 1px solid #15803d; background: #15803d; color: #ffffff; text-decoration: none; display: inline-flex; align-items: center; justify-content: center; text-align: center; }
      .benaa-btn { flex: 1 1 0; }
      .benaa-btn.ghost { background: transparent; color: #15803d; }
      .benaa-copy-btn.is-copied { background: #0f766e; border-color: #0f766e; }
      .benaa-qty { display: inline-flex; align-items: center; gap: 6px; }
      .benaa-qty-btn { min-width: 34px; height: 34px; border-radius: 10px; border: 1px solid #15803d; background: #15803d; color: #ffffff; font-weight: 700; cursor: pointer; }
      .benaa-qty-btn.ghost { background: transparent; color: #15803d; }
      html[data-theme="dark"] .benaa-addon-section, body.dark .benaa-addon-section, body.dark-mode .benaa-addon-section, html.dark .benaa-addon-section { background: #0f172a; color: #f8fafc; border-color: rgba(148, 163, 184, 0.28); }
      html[data-theme="dark"] .benaa-card, html[data-theme="dark"] .benaa-board-row, html[data-theme="dark"] .benaa-cart-row, html[data-theme="dark"] .benaa-copy-row,
      body.dark .benaa-card, body.dark .benaa-board-row, body.dark .benaa-cart-row, body.dark .benaa-copy-row,
      body.dark-mode .benaa-card, body.dark-mode .benaa-board-row, body.dark-mode .benaa-cart-row, body.dark-mode .benaa-copy-row,
      html.dark .benaa-card, html.dark .benaa-board-row, html.dark .benaa-cart-row, html.dark .benaa-copy-row { background: #1e293b; color: #f8fafc; border-color: rgba(148, 163, 184, 0.25); }
      html[data-theme="dark"] .benaa-badge, html[data-theme="dark"] .benaa-pill, body.dark .benaa-badge, body.dark .benaa-pill, body.dark-mode .benaa-badge, body.dark-mode .benaa-pill, html.dark .benaa-badge, html.dark .benaa-pill { background: rgba(74, 222, 128, 0.14); color: #4ade80; border-color: rgba(74, 222, 128, 0.4); }
      html[data-theme="dark"] .benaa-pill.is-active, body.dark .benaa-pill.is-active, body.dark-mode .benaa-pill.is-active, html.dark .benaa-pill.is-active { background: #16a34a; color: #ffffff; }
      html[data-theme="dark"] .benaa-btn.ghost, html[data-theme="dark"] .benaa-qty-btn.ghost, body.dark .benaa-btn.ghost, body.dark .benaa-qty-btn.ghost, body.dark-mode .benaa-btn.ghost, body.dark-mode .benaa-qty-btn.ghost, html.dark .benaa-btn.ghost, html.dark .benaa-qty-btn.ghost { color: #4ade80; border-color: #4ade80; }
    `;
    document.head.appendChild(style);
  };

  const findPaymentBox = (panel) =>
    panel.querySelector("#payment-box, .payment-box, [data-payment-box]") ||
    Array.from(panel.querySelectorAll("div, section")).find((el) => {
      if (el.classList.contains("benaa-copy-box") || el.classList.contains("benaa-addon-section")) return false;
      const text = el.textContent || "";
      return text.includes(CFG.payment.wallet) || text.includes(CFG.payment.instapayHandle);
    });

  const makeCopyRow = (key, label, value, en) => {
    const row = document.createElement("div"); row.className = "benaa-copy-row"; row.dataset.copyKey = key;
    const meta = document.createElement("div"); meta.className = "benaa-copy-meta";
    const lbl = document.createElement("span"); lbl.className = "benaa-copy-label"; lbl.textContent = label;
    const val = document.createElement("span"); val.className = "benaa-copy-value"; val.textContent = value;
    const btn = document.createElement("button"); btn.type = "button"; btn.className = "benaa-copy-btn"; btn.textContent = en ? "Copy" : "نسخ";

    btn.addEventListener("click", async () => {
      await copySafe(value);
      btn.textContent = isEnglish() ? "Copied" : "تم النسخ";
      btn.classList.add("is-copied");
      window.setTimeout(() => { btn.textContent = isEnglish() ? "Copy" : "نسخ"; btn.classList.remove("is-copied"); }, 1800);
    });
    meta.append(lbl, val); row.append(meta, btn);
    return row;
  };

  const renderPaymentCopy = (en) => {
    const panel = document.getElementById("contact-panel");
    if (!panel) return;
    const box = findPaymentBox(panel);
    if (!box) return;
    let container = box.querySelector(".benaa-copy-box");
    if (!container) { container = document.createElement("div"); container.className = "benaa-copy-box"; box.appendChild(container); }
    container.replaceChildren(
      makeCopyRow("wallet", en ? "Wallet Number" : "رقم المحفظة", CFG.payment.wallet, en),
      makeCopyRow("instapay", en ? "InstaPay Handle" : "معرّف إنستاباي", CFG.payment.instapayHandle, en),
      makeCopyRow("link", en ? "InstaPay Payment Link" : "رابط الدفع المباشر", CFG.payment.instapayLink, en)
    );
  };
  const renderContest = (anchor, en, contest, prefs) => {
    document.getElementById("contest-panel")?.remove();
    let el = document.getElementById("benaa-monthly-contest");
    if (!el) { el = document.createElement("section"); el.id = "benaa-monthly-contest"; el.className = "benaa-addon-section"; anchor.insertAdjacentElement("afterend", el); }

    const eligible = contest.activeDays >= CFG.raffleDays;
    const leaders = [
      { name: en ? "Ahmed Mahmoud" : "أحمد محمود", pts: 480, tag: en ? "Mastery" : "إتقان" },
      { name: en ? "Mariam Hassan" : "مريم حسن", pts: 410, tag: en ? "Streak" : "مواظبة" },
      { name: en ? "Your Progress" : "تقدّمك الحالي", pts: contest.points, tag: `${contest.activeDays}d` }
    ].sort((a, b) => b.pts - a.pts);

    const scoreMsg = en
      ? `Hello Benaa Academy, monthly contest entry: ${contest.points} pts, ${contest.activeDays} active days, ${contest.streak}d streak.`
      : `مرحبًا أكاديمية بناء، مشاركة المسابقة الشهرية: ${contest.points} نقطة، ${contest.activeDays} أيام نشاط، سلسلة ${contest.streak} أيام.`;

    el.innerHTML = `
      <div class="benaa-addon-head">
        <div>
          <h3 style="margin:0;">${en ? "Monthly Contest & Mixed Rewards" : "المسابقة الشهرية والجوائز المتنوعة"}</h3>
          <div class="benaa-addon-sub">${en ? `Active-day raffle (${CFG.raffleDays}+ days): ${eligible ? "Eligible" : `${CFG.raffleDays - contest.activeDays}d left`}` : `سحب المواظبين (${CFG.raffleDays}+ يومًا): ${eligible ? "مؤهل" : `متبقي ${CFG.raffleDays - contest.activeDays} أيام`}`}</div>
        </div>
        <strong>${en ? `${contest.points} pts • ${contest.streak}d` : `${contest.points} نقطة • ${contest.streak} أيام`}</strong>
      </div>
      <div class="benaa-grid">
        <div class="benaa-card"><span class="benaa-badge">${en ? "1st — Mastery" : "المركز 1 — إتقان"}</span><strong>${en ? "Free Month + Notes Voucher" : "شهر مجاني + قسيمة مذكرات"}</strong><span class="benaa-addon-sub">${en ? "Top points + verified certificate" : "أعلى نقاط شهرية + شهادة إنجاز"}</span></div>
        <div class="benaa-card"><span class="benaa-badge">${en ? "2nd — Consistency" : "المركز 2 — مواظبة"}</span><strong>${en ? "50% Renewal + PDF Note" : "خصم 50% + مذكرة PDF"}</strong><span class="benaa-addon-sub">${en ? "Longest streak + badge" : "أطول استمرارية + وسام تقدير"}</span></div>
        <div class="benaa-card"><span class="benaa-badge">${en ? "Fair Raffle" : "سحب عادل"}</span><strong>${en ? "Curated Gift / Store Credit" : "هدية موسمية أو رصيد متجر"}</strong><span class="benaa-addon-sub">${en ? "For 15+ active days" : "لمن يحقق 15 يوم نشاط فأكثر"}</span></div>
      </div>
      ${prefs.hideBoard ? "" : `<div class="benaa-board">${leaders.map((r, i) => `<div class="benaa-board-row"><span><strong>#${i + 1}</strong> ${r.name} <small class="benaa-addon-sub">(${r.tag})</small></span><strong>${r.pts} ${en ? "pts" : "نقطة"}</strong></div>`).join("")}</div>`}
      <div class="benaa-actions">
        <button type="button" class="benaa-btn" data-action="claim-daily">${en ? `Log Today (+${CFG.dailyGain}, cap ${CFG.dailyCap}/d)` : `تسجيل نشاط اليوم (+${CFG.dailyGain}، حد ${CFG.dailyCap}/يوم)`}</button>
        <button type="button" class="benaa-btn ghost" data-action="toggle-board">${prefs.hideBoard ? (en ? "Show Leaderboard" : "إظهار المتصدرين") : en ? "Hide Leaderboard" : "إخفاء المتصدرين"}</button>
        <a class="benaa-btn ghost" target="_blank" rel="noopener" href="${waUrl(scoreMsg)}">${en ? "Submit Score" : "إرسال النتيجة"}</a>
      </div>
    `;
    return el;
  };

  const renderStoreAndCart = (contestEl, en, cur, prefs, cart) => {
    let storeEl = document.getElementById("benaa-materials-store");
    if (!storeEl) { storeEl = document.createElement("section"); storeEl.id = "benaa-materials-store"; storeEl.className = "benaa-addon-section"; contestEl.insertAdjacentElement("afterend", storeEl); }

    const filters = [{ id: "all", ar: "الكل", en: "All" }, { id: "notes", ar: "مذكرات", en: "Notes" }, { id: "curricula", ar: "مناهج", en: "Curricula" }, { id: "kits", ar: "حقائب", en: "Kits" }];
    const items = prefs.filter === "all" ? CFG.storeItems : CFG.storeItems.filter((item) => item.category === prefs.filter);

    storeEl.innerHTML = `
      <div class="benaa-addon-head">
        <div><h3 style="margin:0;">${en ? "Notes & Curricula Store" : "متجر المذكرات والمناهج"}</h3><div class="benaa-addon-sub">${en ? "Direct WhatsApp ordering in active currency" : "طلب مباشر عبر واتساب بالعملة النشطة"}</div></div>
        <button type="button" class="benaa-pill ${prefs.memberDiscount ? "is-active" : ""}" data-action="toggle-discount">${en ? "Family/Teacher 20% off" : "خصم الأسرة/المعلم 20%"}</button>
      </div>
      <div class="benaa-pill-row">${filters.map((f) => `<button type="button" class="benaa-pill ${prefs.filter === f.id ? "is-active" : ""}" data-filter="${f.id}">${en ? f.en : f.ar}</button>`).join("")}</div>
      <div class="benaa-grid">${items.map((item) => {
        const title = en ? item.titleEn : item.titleAr, tag = en ? item.tagEn : item.tagAr, price = formatMoney(item.prices[cur], cur, en, prefs.memberDiscount);
        const msg = en ? `Hello Benaa Academy, order request: ${title} (${price})${prefs.memberDiscount ? " [Family/Teacher 20%]" : ""}.` : `مرحبًا أكاديمية بناء، طلب مادة: ${title} (${price})${prefs.memberDiscount ? " [خصم الأسرة/المعلم 20%]" : ""}.`;
        return `<div class="benaa-card"><span class="benaa-badge">${tag}</span><strong>${title}</strong><div class="benaa-price">${price}</div><div class="benaa-actions" style="margin-top:4px;"><a class="benaa-btn" target="_blank" rel="noopener" href="${waUrl(msg)}">${en ? "Order" : "طلب"}</a><button type="button" class="benaa-btn ghost" data-cart-add="${item.id}">${en ? "+ Bundle" : "+ للسلة"}</button></div></div>`;
      }).join("")}</div>
    `;

    let cartEl = document.getElementById("benaa-cart-bar");
    if (!cartEl) { cartEl = document.createElement("section"); cartEl.id = "benaa-cart-bar"; cartEl.className = "benaa-addon-section"; storeEl.insertAdjacentElement("afterend", cartEl); }

    const entries = Object.entries(cart), unit = en ? CFG.currencies[cur].en : CFG.currencies[cur].ar;
    if (!entries.length) {
      cartEl.innerHTML = `<div class="benaa-addon-sub">${en ? "Bundle cart is empty — add items above for one WhatsApp order." : "سلة الطلب المجمّع فارغة — أضف عناصر من الأعلى لطلبها في رسالة واحدة."}</div>`;
      return cartEl;
    }

    let subtotal = 0; const lines = [];
    const rows = entries.map(([id, qty]) => {
      const item = CATALOG[id], title = en ? item.titleEn : item.titleAr, lineTotal = (item.prices[cur] || 0) * qty;
      subtotal += lineTotal; lines.push(`- ${title} × ${qty} (${lineTotal} ${unit})`);
      return `<div class="benaa-cart-row"><strong>${title}</strong><div class="benaa-qty"><button type="button" class="benaa-qty-btn ghost" data-cart-dec="${id}">-</button><strong>${qty}</strong><button type="button" class="benaa-qty-btn" data-cart-inc="${id}">+</button><button type="button" class="benaa-qty-btn ghost" data-cart-rm="${id}">×</button></div></div>`;
    }).join("");

    const total = prefs.memberDiscount ? Math.max(1, Math.round(subtotal * (1 - CFG.memberDiscountRate))) : subtotal;
    const bundleMsg = en ? `Hello Benaa Academy, bundle order:\n${lines.join("\n")}\nTotal: ${total} ${unit}${prefs.memberDiscount ? " (20% off)" : ""}.` : `مرحبًا أكاديمية بناء، طلب مجمّع:\n${lines.join("\n")}\nالإجمالي: ${total} ${unit}${prefs.memberDiscount ? " (خصم 20%)" : ""}.`;

    cartEl.innerHTML = `
      <div class="benaa-addon-head"><strong>${en ? "Bundle Order Summary" : "ملخص الطلب المجمّع"}</strong><strong>${total} ${unit}${prefs.memberDiscount ? (en ? " (-20%)" : " (خصم 20%)") : ""}</strong></div>
      <div class="benaa-board">${rows}</div>
      <div class="benaa-actions"><a class="benaa-btn" target="_blank" rel="noopener" href="${waUrl(bundleMsg)}">${en ? "Send Bundle on WhatsApp" : "إرسال الطلب المجمّع عبر واتساب"}</a><button type="button" class="benaa-btn ghost" data-action="clear-cart">${en ? "Clear Cart" : "تفريغ السلة"}</button></div>
    `;
    return cartEl;
  };

  const renderDigest = (afterEl, en, contest) => {
    let digestEl = document.getElementById("benaa-parent-digest");
    if (!digestEl) { digestEl = document.createElement("section"); digestEl.id = "benaa-parent-digest"; digestEl.className = "benaa-addon-section"; afterEl.insertAdjacentElement("afterend", digestEl); }

    const raffleText = contest.activeDays >= CFG.raffleDays ? (en ? "Eligible" : "مؤهل") : (en ? `${CFG.raffleDays - contest.activeDays}d left` : `متبقي ${CFG.raffleDays - contest.activeDays} أيام`);
    const summary = en
      ? `Weekly Digest — Benaa Academy: Points ${contest.points}, Streak ${contest.streak}d, Active Days ${contest.activeDays}, Raffle ${raffleText}.`
      : `ملخص المتابعة — أكاديمية بناء: النقاط ${contest.points}، الاستمرارية ${contest.streak} أيام، أيام النشاط ${contest.activeDays}، السحب ${raffleText}.`;

    digestEl.innerHTML = `
      <div class="benaa-addon-head" style="margin-bottom:0;"><div><strong>${en ? "Parent & Teacher Weekly Digest" : "ملخص المتابعة لولي الأمر والمعلم"}</strong><div class="benaa-addon-sub">${summary}</div></div></div>
      <div class="benaa-actions"><a class="benaa-btn ghost" target="_blank" rel="noopener" href="${waUrl(summary)}">${en ? "Share Digest on WhatsApp" : "إرسال الملخص عبر واتساب"}</a></div>
    `;
  };
  const renderAll = () => {
    if (isRendering) return;
    isRendering = true;
    try {
      const anchor = document.getElementById("contact-panel") || document.getElementById("plans-panel");
      if (!anchor) return;
      injectStyles();
      const en = isEnglish(), cur = getCurrency(), contest = loadContest(), prefs = loadPrefs(), cart = loadCart();
      renderPaymentCopy(en);
      const contestEl = renderContest(anchor, en, contest, prefs);
      const afterEl = renderStoreAndCart(contestEl, en, cur, prefs, cart) || contestEl;
      renderDigest(afterEl, en, contest);
    } finally { isRendering = false; }
  };

  const scheduleRender = (delay = 140) => {
    window.clearTimeout(renderTimer);
    renderTimer = window.setTimeout(renderAll, delay);
  };

  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    const actionBtn = target.closest("[data-action]");
    if (actionBtn) {
      const action = actionBtn.getAttribute("data-action");
      if (action === "claim-daily") {
        const s = loadContest(), today = getDayKey();
        if (s.lastDay !== today) { s.streak += 1; s.activeDays += 1; s.lastDay = today; s.todayEarned = 0; }
        const gain = Math.min(CFG.dailyGain, Math.max(0, CFG.dailyCap - s.todayEarned));
        if (gain > 0) { s.points += gain; s.todayEarned += gain; writeJson(CFG.keys.contest, s); }
        renderAll(); return;
      }
      if (action === "toggle-board") { const p = loadPrefs(); p.hideBoard = !p.hideBoard; writeJson(CFG.keys.prefs, p); renderAll(); return; }
      if (action === "toggle-discount") { const p = loadPrefs(); p.memberDiscount = !p.memberDiscount; writeJson(CFG.keys.prefs, p); renderAll(); return; }
      if (action === "clear-cart") { writeJson(CFG.keys.cart, {}); renderAll(); return; }
    }

    const filterBtn = target.closest("[data-filter]");
    if (filterBtn) { const p = loadPrefs(); p.filter = filterBtn.getAttribute("data-filter") || "all"; writeJson(CFG.keys.prefs, p); renderAll(); return; }

    const addBtn = target.closest("[data-cart-add]");
    if (addBtn) { const id = addBtn.getAttribute("data-cart-add"); if (CATALOG[id]) { const c = loadCart(); c[id] = Math.min(20, (c[id] || 0) + 1); writeJson(CFG.keys.cart, c); renderAll(); } return; }

    const incBtn = target.closest("[data-cart-inc]");
    if (incBtn) { const id = incBtn.getAttribute("data-cart-inc"); if (CATALOG[id]) { const c = loadCart(); c[id] = Math.min(20, (c[id] || 0) + 1); writeJson(CFG.keys.cart, c); renderAll(); } return; }

    const decBtn = target.closest("[data-cart-dec]");
    if (decBtn) { const id = decBtn.getAttribute("data-cart-dec"); const c = loadCart(); const n = (c[id] || 1) - 1; if (n <= 0) delete c[id]; else c[id] = n; writeJson(CFG.keys.cart, c); renderAll(); return; }

    const rmBtn = target.closest("[data-cart-rm]");
    if (rmBtn) { const id = rmBtn.getAttribute("data-cart-rm"); const c = loadCart(); delete c[id]; writeJson(CFG.keys.cart, c); renderAll(); return; }

    if (target.closest("#btn-lang, #btn-theme, #plans-currency-bar, #plans-grid")) scheduleRender(160);
  });

  document.addEventListener("DOMContentLoaded", () => scheduleRender(220));
  window.addEventListener("load", () => scheduleRender(420));
})();
