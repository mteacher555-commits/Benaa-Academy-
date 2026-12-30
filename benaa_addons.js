(() => {
  "use strict";

  const CFG = {
    waNumber: "201115848902",
    dailyCap: 120,
    dailyGain: 25,
    memberDiscountRate: 0.2,
    payment: {
      wallet: "01115848902",
      instapayHandle: "abnomer1212@instapay",
      instapayLink: "https://ipn.eg/"
    },
    keys: {
      currency: "benaa_currency_v1",
      contest: "benaa_monthly_contest_v1",
      prefs: "benaa_contest_store_prefs_v1",
      cart: "benaa_store_cart_v1"
    },
    currencies: {
      EGP: { ar: "ج.م", en: "EGP", rate: 1 },
      SAR: { ar: "ر.س", en: "SAR", rate: 0.08 },
      AED: { ar: "د.إ", en: "AED", rate: 0.078 },
      QAR: { ar: "ر.ق", en: "QAR", rate: 0.077 }
    },
    items: [
      { id: "summary-pack", nameAr: "حقيبة الملخصات", nameEn: "Summary Pack", priceEgp: 120 },
      { id: "question-bank", nameAr: "بنك الأسئلة", nameEn: "Question Bank", priceEgp: 150 },
      { id: "teacher-kit", nameAr: "حقيبة المعلم", nameEn: "Teacher Kit", priceEgp: 220 }
    ]
  };

  const isEn = () =>
    document.documentElement.lang === "en" ||
    document.documentElement.dir === "ltr";

  const readJson = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  };

  const writeJson = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // تجاهل أخطاء التخزين في أوضاع التصفح المقيدة
    }
  };

  const monthKey = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  };

  const dayKey = () => {
    const d = new Date();
    return `${monthKey()}-${String(d.getDate()).padStart(2, "0")}`;
  };

  const getCurrency = () => {
    const saved = localStorage.getItem(CFG.keys.currency);
    return CFG.currencies[saved] ? saved : "EGP";
  };

  const setCurrency = (code) => {
    if (!CFG.currencies[code]) return;
    localStorage.setItem(CFG.keys.currency, code);
    render();
  };

  const formatPrice = (egpAmount) => {
    const code = getCurrency();
    const cur = CFG.currencies[code];
    const value = (egpAmount * cur.rate).toFixed(code === "EGP" ? 0 : 1);
    return `${value} ${isEn() ? cur.en : cur.ar}`;
  };

  const loadContest = () => {
    const m = monthKey();
    const day = dayKey();
    const raw = readJson(CFG.keys.contest, null);
    if (!raw || raw.month !== m) {
      const fresh = { month: m, points: 50, streak: 1, lastDay: day, todayEarned: 0 };
      writeJson(CFG.keys.contest, fresh);
      return fresh;
    }
    return {
      month: m,
      points: Number(raw.points ?? 50),
      streak: Number(raw.streak ?? 1),
      lastDay: raw.lastDay || day,
      todayEarned: raw.lastDay === day ? Number(raw.todayEarned ?? 0) : 0
    };
  };

  const claimDailyPoints = () => {
    const state = loadContest();
    const day = dayKey();
    if (state.lastDay === day && state.todayEarned >= CFG.dailyCap) return state;

    const gained = Math.min(CFG.dailyGain, CFG.dailyCap - (state.lastDay === day ? state.todayEarned : 0));
    const next = {
      month: monthKey(),
      points: state.points + gained,
      streak: state.lastDay === day ? state.streak : state.streak + 1,
      lastDay: day,
      todayEarned: (state.lastDay === day ? state.todayEarned : 0) + gained
    };
    writeJson(CFG.keys.contest, next);
    render();
    return next;
  };

  const loadPrefs = () => {
    const raw = readJson(CFG.keys.prefs, {});
    return { memberDiscount: Boolean(raw.memberDiscount) };
  };

  const savePrefs = (prefs) => writeJson(CFG.keys.prefs, prefs);

  const loadCart = () => {
    const raw = readJson(CFG.keys.cart, []);
    return Array.isArray(raw) ? raw : [];
  };

  const saveCart = (cart) => {
    const clean = Array.isArray(cart) ? cart : [];
    writeJson(CFG.keys.cart, clean);
    return clean;
  };

  const addToCart = (id) => {
    const cart = loadCart();
    const found = cart.find((x) => x.id === id);
    if (found) found.qty += 1;
    else cart.push({ id, qty: 1 });
    saveCart(cart);
    render();
  };

  const changeQty = (id, delta) => {
    const cart = loadCart()
      .map((x) => (x.id === id ? { ...x, qty: x.qty + delta } : x))
      .filter((x) => x.qty > 0);
    saveCart(cart);
    render();
  };

  const calcTotalEgp = (cart, discount) => {
    const subtotal = cart.reduce((sum, entry) => {
      const item = CFG.items.find((i) => i.id === entry.id);
      return sum + (item ? item.priceEgp * entry.qty : 0);
    }, 0);
    return discount ? subtotal * (1 - CFG.memberDiscountRate) : subtotal;
  };

  const buildOrderText = (cart, totalEgp) => {
    const en = isEn();
    const lines = cart.map((entry) => {
      const item = CFG.items.find((i) => i.id === entry.id);
      const title = item ? (en ? item.nameEn : item.nameAr) : entry.id;
      return `- ${title} × ${entry.qty}`;
    });
    const header = en ? "Benaa Academy Order:" : "طلب من أكاديمية بناء:";
    const totalLine = en ? `Total: ${formatPrice(totalEgp)}` : `الإجمالي: ${formatPrice(totalEgp)}`;
    return [header, ...lines, totalLine].join("\n");
  };

  const injectStyles = () => {
    if (document.getElementById("benaa-addons-style")) return;
    const style = document.createElement("style");
    style.id = "benaa-addons-style";
    style.textContent = `
      #benaa-addons-root {
        margin: 16px auto;
        padding: 16px;
        max-width: 920px;
        border-radius: 16px;
        border: 1px solid rgba(148, 163, 184, 0.35);
        background: var(--card-bg, rgba(255, 255, 255, 0.92));
        color: var(--text-color, #0f172a);
        display: grid;
        gap: 14px;
      }
      html[data-theme="dark"] #benaa-addons-root,
      body.dark #benaa-addons-root,
      body.dark-mode #benaa-addons-root {
        background: #0f172a;
        color: #f8fafc;
        border-color: rgba(148, 163, 184, 0.25);
      }
      .ba-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: space-between; }
      .ba-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; }
      .ba-card { padding: 12px; border-radius: 12px; border: 1px solid rgba(148, 163, 184, 0.28); display: grid; gap: 8px; }
      .ba-btn {
        min-height: 42px; padding: 8px 14px; border-radius: 10px; border: 1px solid #15803d;
        background: #15803d; color: #fff; font-weight: 700; cursor: pointer; text-decoration: none;
        display: inline-flex; align-items: center; justify-content: center;
      }
      .ba-btn.ghost { background: transparent; color: #15803d; }
      html[data-theme="dark"] .ba-btn.ghost,
      body.dark .ba-btn.ghost { color: #4ade80; border-color: #4ade80; }
      .ba-cart-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 8px 0; border-bottom: 1px dashed rgba(148, 163, 184, 0.3); }
    `;
    document.head.appendChild(style);
  };

  const ensureRoot = () => {
    let root = document.getElementById("benaa-addons-root");
    if (root) return root;
    root = document.createElement("section");
    root.id = "benaa-addons-root";
    const anchor = document.querySelector("main") || document.body;
    anchor.appendChild(root);
    return root;
  };

  const render = () => {
    injectStyles();
    const root = ensureRoot();
    const en = isEn();
    const contest = loadContest();
    const prefs = loadPrefs();
    const cart = loadCart();
    const totalEgp = calcTotalEgp(cart, prefs.memberDiscount);
    const curCode = getCurrency();

    const curButtons = Object.keys(CFG.currencies)
      .map((code) => `<button type="button" class="ba-btn ${code === curCode ? "" : "ghost"}" data-cur="${code}">${code}</button>`)
      .join("");

    const itemCards = CFG.items
      .map((item) => `
        <div class="ba-card">
          <strong>${en ? item.nameEn : item.nameAr}</strong>
          <span>${formatPrice(item.priceEgp)}</span>
          <button type="button" class="ba-btn" data-add="${item.id}">${en ? "Add to Cart" : "إضافة للسلة"}</button>
        </div>
      `)
      .join("");

    const cartHtml = cart.length
      ? cart.map((entry) => {
          const item = CFG.items.find((i) => i.id === entry.id);
          const title = item ? (en ? item.nameEn : item.nameAr) : entry.id;
          return `
            <div class="ba-cart-row">
              <span>${title}</span>
              <div class="ba-row">
                <button type="button" class="ba-btn ghost" data-qty="${entry.id}:-1">-</button>
                <strong>${entry.qty}</strong>
                <button type="button" class="ba-btn ghost" data-qty="${entry.id}:1">+</button>
              </div>
            </div>
          `;
        }).join("")
      : `<p>${en ? "Cart is empty." : "السلة فارغة حالياً."}</p>`;

    const waUrl = `https://wa.me/${CFG.waNumber}?text=${encodeURIComponent(buildOrderText(cart, totalEgp))}`;

    root.innerHTML = `
      <div class="ba-row">
        <div>
          <strong>${en ? "Monthly Contest" : "المسابقة الشهرية"}:</strong>
          <span>${contest.points} ${en ? "pts" : "نقطة"} • 🔥 ${contest.streak}</span>
        </div>
        <button type="button" class="ba-btn" id="ba-claim">${en ? "Claim +25" : "تحصيل +25"}</button>
      </div>

      <div class="ba-row">
        <span>${en ? "Currency" : "العملة"}:</span>
        <div class="ba-row">${curButtons}</div>
      </div>

      <div class="ba-grid">${itemCards}</div>

      <div>
        <div class="ba-row">
          <strong>${en ? "Cart" : "السلة"}</strong>
          <label class="ba-row" style="cursor:pointer;">
            <input type="checkbox" id="ba-disc" ${prefs.memberDiscount ? "checked" : ""}>
            <span>${en ? "20% Member Discount" : "خصم الأعضاء 20%"}</span>
          </label>
        </div>
        ${cartHtml}
        <div class="ba-row" style="margin-top:10px;">
          <strong>${en ? "Total" : "الإجمالي"}: ${formatPrice(totalEgp)}</strong>
          <div class="ba-row">
            <a class="ba-btn ghost" href="${CFG.payment.instapayLink}" target="_blank" rel="noopener">InstaPay</a>
            <a class="ba-btn" href="${waUrl}" target="_blank" rel="noopener">${en ? "Order on WhatsApp" : "إرسال الطلب واتساب"}</a>
          </div>
        </div>
      </div>
    `;

    root.querySelector("#ba-claim")?.addEventListener("click", claimDailyPoints);
    root.querySelector("#ba-disc")?.addEventListener("change", (e) => {
      savePrefs({ memberDiscount: e.target.checked });
      render();
    });
    root.querySelectorAll("[data-cur]").forEach((btn) =>
      btn.addEventListener("click", () => setCurrency(btn.dataset.cur))
    );
    root.querySelectorAll("[data-add]").forEach((btn) =>
      btn.addEventListener("click", () => addToCart(btn.dataset.add))
    );
    root.querySelectorAll("[data-qty]").forEach((btn) => {
      const [id, d] = btn.dataset.qty.split(":");
      btn.addEventListener("click", () => changeQty(id, Number(d)));
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render, { once: true });
  } else {
    render();
  }
})();
window.addEventListener("benaa:en-points", (e) => {
  const total = Number(e.detail?.total || 0);
  window.BENAA_CONTEST_EN_POINTS = total;
  if (typeof window.benaaSyncContestPoints === "function") {
    window.benaaSyncContestPoints(total);
  }
});
