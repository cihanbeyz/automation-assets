/* =========================================================================
   LINTA — site engine (v2: high-end motion choreography, 60fps physics,
   accessible reduced-motion safety, and resilient state management)
   Edit CONFIG below to change prices, links, guarantee numbers, founding spots.
   ========================================================================= */
export const CONFIG = {
  brand: "Linta",
  ai: "Ava",
  email: "lintaagency@gmail.com",
  cal: {
    audit: "https://cal.com/linta/revenue-audit",        // 15 min
    strategy: "https://cal.com/linta/strategy-session",  // 30 min
  },
  paths: { models: "./models/" },
  // ---- fill these in as you get them; empty values hide the feature cleanly ----
  demoPhone: "",              // e.g. "+1 555 123 4567" -> shows a "Call Ava right now" box under the sample-call player
  audioDir: "assets/audio/",  // consented human-recorded samples only; no browser TTS fallback
  humanAudioApproved: false, // set true only after consented human recordings replace the sample files
  testimonials: [],           // [{quote:"...", name:"Mike R.", company:"R&R Heating", result:"Booked 11 after-hours jobs in 30 days"}] -> auto-renders a proof strip
  heroDemo: [
    { t: "sys", s: "MISSED CALL · 6:02 PM", d: 300 },
    { t: "sys", s: "FOLLOW-UP TEXT · 4 SECONDS LATER", d: 1200 },
    { t: "ava", s: "Hi, this is Ava at Summit Heating & Air. Sorry we missed your call. What can I help with?", d: 1400 },
    { t: "cx", s: "The AC is running, but the air is warm.", d: 1800 },
    { t: "ava", s: "Got it. What ZIP code is the home in? I will send this to the right technician.", d: 1500 },
    { t: "cx", s: "60614.", d: 1100 },
    { t: "ava", s: "Thanks. I have passed your request to the team. We will text you with the next available window.", d: 1800 },
    { t: "ok", s: "✓ REQUEST CAPTURED · TEAM NOTIFIED", d: 1400 },
  ],
  foundingSpotsLeft: null,    // null = no counter shown. Set a real number (e.g. 2) only if you track it; at 0 the offer hides.
  recoveryDefault: 50,        // editable planning assumption: share of missed-call opportunity Ava converts (not a verified performance claim)
  plans: [
    {
      id: "catch", name: "Catch", tag: "Stop the bleeding", monthly: 497, setup: 497,
      features: [
        "Ava answers after-hours, busy and missed calls",
        "Instant text-back on every missed call",
        "Bookings land straight in your calendar",
        "Weekly results report",
      ],
    },
    {
      id: "capture", name: "Capture", tag: "The full front desk", monthly: 797, setup: 997, rec: true,
      features: [
        "Everything in Catch",
        "Ava on every call, 24/7",
        "Knowledge base trained on your business",
        "Emergency triage and live transfer to your on-call",
        "Appointment reminders (fewer no-shows)",
        "Quote follow-up sequences",
      ],
    },
    {
      id: "dominate", name: "Dominate", tag: "Win the whole market", monthly: 1297, setup: 1497,
      features: [
        "Everything in Capture",
        "{reactivation}",
        "Review engine after every job",
        "{campaign}",
        "Monthly 30-minute strategy session",
        "Priority support",
      ],
    },
  ],
};

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (cur, target, lambda, dt) => lerp(cur, target, 1 - Math.exp(-lambda * dt));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;
const COARSE = matchMedia("(pointer: coarse)").matches;
const fmt$ = (n) => "$" + Math.round(n).toLocaleString("en-US");
const root = document.documentElement;
const FAST = root.classList.contains("skip-intro");
const LITE = root.classList.contains("lite");
const NICHE = (() => { try { return JSON.parse($("#niche")?.textContent || "null"); } catch { return null; } })();

/* =========================================================================
   1. LIQUID GLASS — damped pointer specular highlight + edge glint.
   ========================================================================= */
function liquidGlass() {
  if (COARSE || REDUCE) return;
  let raf = 0, active = null;
  let targetX = 50, targetY = 50, curX = 50, curY = 50, lastTs = 0;

  const step = (ts) => {
    raf = 0;
    if (!active || !active.isConnected) return;
    const dt = lastTs ? Math.min((ts - lastTs) / 1000, 0.05) : 0.016;
    lastTs = ts;
    curX = damp(curX, targetX, 14, dt);
    curY = damp(curY, targetY, 14, dt);
    active.style.setProperty("--lx", curX.toFixed(2) + "%");
    active.style.setProperty("--ly", curY.toFixed(2) + "%");
    const tiltX = ((curY - 50) / 50) * -1.4;
    const tiltY = ((curX - 50) / 50) * 1.4;
    active.style.setProperty("--gx", tiltX.toFixed(2) + "deg");
    active.style.setProperty("--gy", tiltY.toFixed(2) + "deg");
    if (Math.abs(targetX - curX) > 0.08 || Math.abs(targetY - curY) > 0.08) {
      raf = requestAnimationFrame(step);
    } else {
      lastTs = 0;
    }
  };

  addEventListener("pointermove", (e) => {
    const el = e.target.closest && e.target.closest(".lg");
    if (!el) return;
    if (active && active !== el) {
      active.classList.remove("lg-hot");
    }
    active = el;
    el.classList.add("lg-hot");
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    targetX = clamp(((e.clientX - r.left) / r.width) * 100, 0, 100);
    targetY = clamp(((e.clientY - r.top) / r.height) * 100, 0, 100);
    if (!raf) {
      lastTs = performance.now();
      raf = requestAnimationFrame(step);
    }
  }, { passive: true });

  addEventListener("pointerleave", () => {
    if (active) {
      active.classList.remove("lg-hot");
      targetX = 50;
      targetY = 50;
      if (!raf) {
        lastTs = performance.now();
        raf = requestAnimationFrame(step);
      }
    }
  }, { passive: true });
}

/* =========================================================================
   2. TEXT MOTION: staggered word reveal, kinetic type, smooth counters
   ========================================================================= */
function splitWords(el) {
  let i = 0;
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((tok) => {
          if (!tok) return;
          if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(" ")); return; }
          const w = document.createElement("span");
          w.className = "w";
          const k = document.createElement("i");
          // Gentle cadence cap so long headlines stay snappy
          k.style.setProperty("--i", Math.min(i++, 24));
          k.textContent = tok;
          w.appendChild(k);
          frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== "BR" && !n.hasAttribute("data-bind")) {
        walk(n);
      }
    });
  };
  walk(el);
}

function typeText(el) {
  const full = el.textContent;
  el.setAttribute("aria-label", full);
  el.textContent = "";
  if (REDUCE || LITE) {
    el.textContent = full;
    el.classList.add("done");
    return;
  }
  let n = 0;
  let last = performance.now();
  const baseInterval = 22;
  const tick = (now) => {
    if (now - last >= baseInterval) {
      last = now;
      n += 1;
      el.textContent = full.slice(0, n);
    }
    if (n < full.length) {
      requestAnimationFrame(tick);
    } else {
      el.classList.add("done");
    }
  };
  requestAnimationFrame(tick);
}

function countTo(el, instant) {
  const to = parseFloat(el.dataset.count);
  if (Number.isNaN(to)) return;
  const pre = el.dataset.pre || "";
  const suf = el.dataset.suf || "";
  const dec = +el.dataset.dec || 0;
  const render = (v) => {
    el.textContent = pre + v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
  };
  if (REDUCE || instant) {
    render(to);
    return;
  }
  const duration = 1350;
  const t0 = performance.now();
  const easeOutExpo = (x) => (x === 1 ? 1 : 1 - Math.pow(2, -10 * x));
  const step = (now) => {
    const p = clamp((now - t0) / duration);
    render(to * easeOutExpo(p));
    if (p < 1) requestAnimationFrame(step);
    else render(to);
  };
  requestAnimationFrame(step);
}

function motion() {
  if (FAST) {
    $$("[data-count]").forEach((el) => countTo(el, true));
    $$("[data-r], [data-split]").forEach((el) => el.classList.add("in"));
    return;
  }
  $$("[data-split]").forEach(splitWords);
  $$("[data-type]").forEach((el) => {
    el.__full = el.textContent;
    el.textContent = "";
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      io.unobserve(el);
      if (el.hasAttribute("data-type") && el.__full) {
        el.textContent = el.__full;
        typeText(el);
      }
      if (el.hasAttribute("data-count")) {
        countTo(el);
      }
      requestAnimationFrame(() => el.classList.add("in"));
    });
  }, { threshold: 0.14, rootMargin: "0px 0px -5% 0px" });

  const observeAll = () => {
    $$("[data-r],[data-split],[data-count],[data-type]").forEach((el) => io.observe(el));
  };

  if (root.classList.contains("ready")) {
    observeAll();
  } else {
    addEventListener("linta:ready", () => setTimeout(observeAll, 140), { once: true });
  }
}

/* =========================================================================
   MAGNETIC BUTTONS, SPRING 3D CARD TILT & SUBTLE PARALLAX FIELD
   ========================================================================= */
function interactions() {
  if (COARSE || REDUCE) return;

  // Spring-damped magnetic buttons
  const mags = $$(".mag").map((el) => ({
    el,
    tx: 0, ty: 0,
    cx: 0, cy: 0,
    vx: 0, vy: 0,
  }));

  // Spring-damped 3D tilt cards
  const cards = $$(".tcard").map((el) => ({
    el,
    tx: 0, ty: 0,
    cx: 0, cy: 0,
  }));

  let pointerX = innerWidth * 0.5;
  let pointerY = innerHeight * 0.5;
  let normX = 0, normY = 0;
  let raf = 0, lastTs = 0;

  const updateTargets = () => {
    normX = clamp((pointerX / Math.max(1, innerWidth)) - 0.5, -0.5, 0.5);
    normY = clamp((pointerY / Math.max(1, innerHeight)) - 0.5, -0.5, 0.5);

    for (let i = 0; i < mags.length; i++) {
      const m = mags[i];
      if (!m.el.isConnected) continue;
      const r = m.el.getBoundingClientRect();
      const cx = r.left + r.width * 0.5;
      const cy = r.top + r.height * 0.5;
      const dx = pointerX - cx;
      const dy = pointerY - cy;
      const dist = Math.hypot(dx, dy);
      const radius = Math.max(120, Math.min(180, Math.max(r.width, r.height) * 1.4));
      if (dist < radius) {
        const pull = (1 - dist / radius) * 0.32;
        m.tx = dx * pull;
        m.ty = dy * pull * 1.15;
      } else {
        m.tx = 0;
        m.ty = 0;
      }
    }
  };

  const animate = (ts) => {
    raf = 0;
    if (document.hidden) { lastTs = 0; return; }
    const dt = lastTs ? Math.min((ts - lastTs) / 1000, 0.05) : 0.016;
    lastTs = ts;

    let moving = false;

    // Global subtle parallax vars
    const curMx = parseFloat(root.style.getPropertyValue("--mx")) || 0;
    const curMy = parseFloat(root.style.getPropertyValue("--my")) || 0;
    const nextMx = damp(curMx, normX, 10, dt);
    const nextMy = damp(curMy, normY, 10, dt);
    root.style.setProperty("--mx", nextMx.toFixed(4));
    root.style.setProperty("--my", nextMy.toFixed(4));
    if (Math.abs(normX - nextMx) > 0.001 || Math.abs(normY - nextMy) > 0.001) moving = true;

    for (let i = 0; i < mags.length; i++) {
      const m = mags[i];
      if (!m.el.isConnected) continue;
      m.cx = damp(m.cx, m.tx, 16, dt);
      m.cy = damp(m.cy, m.ty, 16, dt);
      if (Math.abs(m.cx) > 0.04 || Math.abs(m.cy) > 0.04 || Math.abs(m.tx) > 0.01 || Math.abs(m.ty) > 0.01) {
        m.el.style.transform = `translate3d(${m.cx.toFixed(2)}px, ${m.cy.toFixed(2)}px, 0)`;
        moving = true;
      } else if (m.el.style.transform) {
        m.el.style.transform = "";
      }
    }

    for (let i = 0; i < cards.length; i++) {
      const c = cards[i];
      if (!c.el.isConnected) continue;
      c.cx = damp(c.cx, c.tx, 12, dt);
      c.cy = damp(c.cy, c.ty, 12, dt);
      if (Math.abs(c.cx) > 0.001 || Math.abs(c.cy) > 0.001 || Math.abs(c.tx) > 0.001 || Math.abs(c.ty) > 0.001) {
        c.el.style.setProperty("--tx", c.cx.toFixed(4));
        c.el.style.setProperty("--ty", c.cy.toFixed(4));
        moving = true;
      }
    }

    if (moving) raf = requestAnimationFrame(animate);
    else lastTs = 0;
  };

  const kick = () => {
    updateTargets();
    if (!raf) {
      lastTs = performance.now();
      raf = requestAnimationFrame(animate);
    }
  };

  addEventListener("pointermove", (e) => {
    pointerX = e.clientX;
    pointerY = e.clientY;
    kick();
  }, { passive: true });

  cards.forEach((c) => {
    c.el.addEventListener("pointermove", (e) => {
      const r = c.el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      c.tx = clamp((e.clientX - r.left) / r.width - 0.5, -0.5, 0.5);
      c.ty = clamp((e.clientY - r.top) / r.height - 0.5, -0.5, 0.5);
      c.el.classList.add("tilting");
      kick();
    }, { passive: true });
    c.el.addEventListener("pointerleave", () => {
      c.tx = 0;
      c.ty = 0;
      c.el.classList.remove("tilting");
      kick();
    }, { passive: true });
  });
}

/* =========================================================================
   3. STORY — 3D model scroll sync, copy slides, dim + hand-off to sales page
   ========================================================================= */
function story(N) {
  const track = $("#track"), canvas = $("#stage"), slides = $$("#copy article"), stops = N.stops || [0.18, 0.44, 0.7];
  if (!track || !canvas) return;
  let S = null, cur = -1, hidden = false, raf = 0;
  const dry = N.dry || null;
  const last = {};
  const setv = (el, k, v) => {
    const s = v.toFixed(4);
    if (last[k] !== s) { last[k] = s; el.style.setProperty(k, s); }
  };

  let viewportHeight = window.innerHeight;
  let trackHeight = track.offsetHeight;
  let smoothP = 0;

  const refreshMetrics = () => {
    viewportHeight = window.innerHeight;
    trackHeight = track.offsetHeight;
    sched();
  };

  function onScroll() {
    raf = 0;
    const y = scrollY, vh = viewportHeight, endY = Math.max(1, trackHeight - vh);
    const rawP = clamp(y / endY);
    smoothP = REDUCE ? rawP : damp(smoothP, rawP, 18, 0.016);
    const p = smoothP;

    if (S) S.setProgress(p);
    setv(root, "--p", p);
    setv(root, "--cool", sm(0.45, 0.7, p));
    if (dry) setv(root, "--dry", sm(dry[0], dry[1], p));
    const out = sm(endY - 0.2 * vh, endY + 0.55 * vh, y);
    setv(root, "--dim", out);
    setv(root, "--copyO", 1 - sm(endY - 0.3 * vh, endY + 0.1 * vh, y));
    setv(canvas, "--cv", 1 - out);

    const hide = out >= 0.999;
    if (hide !== hidden) {
      hidden = hide;
      canvas.style.display = hide ? "none" : "block";
    }

    const i = stops.filter((s) => p >= s).length;
    if (i !== cur) {
      slides.forEach((s, k) => {
        const active = k === i;
        s.classList.toggle("on", active);
        s.classList.toggle("past", k < i);
      });
      cur = i;
    }

    if (!REDUCE && Math.abs(rawP - smoothP) > 0.0005) {
      sched();
    }
  }

  const sched = () => { if (!raf) raf = requestAnimationFrame(onScroll); };
  addEventListener("scroll", sched, { passive: true });
  addEventListener("resize", refreshMetrics, { passive: true });
  if ("ResizeObserver" in window) {
    const trackObserver = new ResizeObserver(refreshMetrics);
    trackObserver.observe(track);
  }
  onScroll();

  (async () => {
    await new Promise((res) => {
      const t = () => (canvas.clientWidth && canvas.clientHeight ? res() : requestAnimationFrame(t));
      t();
    });
    try {
      const m = await import(CONFIG.paths.models + N.model + "?v=17");
      await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 24)));
      S = m.mount(canvas);
      window.dispatchEvent(new Event("linta:model-ready"));
      canvas.classList.add("on");
      setTimeout(() => canvas.classList.add("settled"), 1100);
      onScroll();
    } catch (e) {
      console.error("3D model failed to load:", e);
      window.dispatchEvent(new Event("linta:model-ready"));
    }
  })();
}

/* =========================================================================
   4. CALCULATOR + BLEED METER + PLANS
   ========================================================================= */
function renderPlans(N) {
  const host = $("#plans"); if (!host) return;
  N = N || { reactivation: "Past-customer reactivation campaigns", campaign: "Seasonal and referral campaigns" };
  const tracked = Number.isFinite(CONFIG.foundingSpotsLeft), spots = tracked ? CONFIG.foundingSpotsLeft : Infinity;
  const fill = (t) => t.replace("{reactivation}", N.reactivation).replace("{campaign}", N.campaign);
  host.innerHTML = CONFIG.plans.map((p, idx) => `
    <article class="plan lg ${p.rec ? "rec" : ""}" ${p.rec ? "data-lg" : ""} style="--stagger:${idx}" data-r>
      ${p.rec ? '<span class="badge">MOST POPULAR</span>' : ""}
      <h3>${p.name}</h3>
      <div class="tagl">${p.tag}</div>
      <div class="price">${fmt$(p.monthly)}<small> /month</small></div>
      <div class="setup">${spots > 0 ? `<s>${fmt$(p.setup)} setup</s><b>$0 setup for Founding Partners</b>` : `${fmt$(p.setup)} one-time setup`}</div>
      <ul>${p.features.map((f) => `<li>${fill(f)}</li>`).join("")}</ul>
      <a class="btn ${p.rec ? "primary" : "lg"} mag" href="${CONFIG.cal.audit}" target="_blank" rel="noopener">Book my free audit <span class="arr">→</span></a>
    </article>`).join("");
  const sp = $("#spots"); if (sp) { if (tracked && spots > 0) { sp.hidden = false; sp.textContent = `${spots} of 3 spots open`; } else sp.hidden = true; }
  const fd = $("#found"); if (fd && tracked && spots <= 0) fd.hidden = true;
}

function calculator(N) {
  const c = $("#calc"); if (!c) return;
  const ids = ["calls", "miss", "job", "close", "rec", "spam", "cap", "season"], el = {};
  ids.forEach((k) => (el[k] = $("#c-" + k)));
  const g = (s) => $(s);
  const out = {
    jobs: g("#o-jobs"), filt: g("#o-filtered"), year: g("#o-year"), leak: g("#o-leak"), day: g("#o-day"), hour: g("#o-hour"),
    every: g("#o-every"), rec: g("#o-rec"), fee: g("#o-fee"), net: g("#o-net"), pay: g("#o-pay"), be: g("#o-be"), roi: g("#o-roi"),
  };
  const bars = { r: g("#bar-rec") };
  let plan = "capture", found = false, annual = 0;

  function tween(node, to, f = fmt$) {
    if (!node) return;
    if (node.__frame) cancelAnimationFrame(node.__frame);
    const from = typeof node.__shown === "number" ? node.__shown : to;
    if (REDUCE || Math.abs(to - from) < 0.05) {
      node.__shown = to;
      node.textContent = f(to);
      node.__frame = 0;
      return;
    }
    const duration = 380;
    const t0 = performance.now();
    const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);
    const step = (now) => {
      const p = clamp((now - t0) / duration);
      const value = lerp(from, to, easeOutCubic(p));
      node.__shown = value;
      node.textContent = f(value);
      if (p < 1) node.__frame = requestAnimationFrame(step);
      else {
        node.__shown = to;
        node.textContent = f(to);
        node.__frame = 0;
      }
    };
    node.__frame = requestAnimationFrame(step);
  }

  function model(v, p, withFounding) {
    const missed = v.calls * ((v.season || 100) / 100) * (v.miss / 100) * 4.33;
    const junk = missed * (v.spam / 100);
    const real = missed - junk;
    const wonRaw = real * (v.close / 100);
    const lost = Math.min(wonRaw, v.cap);
    const opp = lost * v.job;
    const recJobs = lost * (v.rec / 100);
    const recGross = recJobs * v.job;
    const fee = p.monthly + (withFounding ? 0 : p.setup);
    return {
      missed, junk, real, lost, capped: wonRaw > v.cap, opp, annual: opp * 12,
      recJobs, recGross, fee, net: recGross - fee,
      beJobs: Math.max(1, Math.ceil(fee / Math.max(1, v.job))),
      roi: recGross / Math.max(1, p.monthly),
    };
  }

  const money = (n) => fmt$(n);
  function liveNumbers() {
    const now = new Date(), y = now.getFullYear();
    const y0 = new Date(y, 0, 1), y1 = new Date(y + 1, 0, 1), d0 = new Date(y, now.getMonth(), now.getDate());
    const yearMs = y1 - y0, perYearFrac = (now - y0) / yearMs, perDayFrac = (now - d0) / 86400000;
    const days = yearMs / 86400000;
    return { ytd: annual * perYearFrac, today: (annual / days) * perDayFrac };
  }
  function paintLive() {
    const L = liveNumbers();
    $$("[data-live=ytd]").forEach((n) => (n.textContent = money(L.ytd)));
    $$("[data-live=today]").forEach((n) => (n.textContent = money(L.today)));
  }

  function update(pulse = true) {
    const v = {};
    ids.forEach((k) => {
      if (!el[k]) return;
      v[k] = +el[k].value;
      const pct = ((el[k].value - el[k].min) / Math.max(1, el[k].max - el[k].min)) * 100;
      el[k].style.setProperty("--fill", pct.toFixed(2) + "%");
    });
    if ($("#v-calls")) $("#v-calls").textContent = v.calls;
    if ($("#v-miss")) $("#v-miss").textContent = v.miss + "%";
    if ($("#v-job")) $("#v-job").textContent = fmt$(v.job);
    if ($("#v-close")) $("#v-close").textContent = v.close + "%";
    if ($("#v-rec")) $("#v-rec").textContent = v.rec + "%";
    if ($("#v-spam")) $("#v-spam").textContent = v.spam + "%";
    if ($("#v-cap")) $("#v-cap").textContent = v.cap + " jobs";
    if ($("#v-season")) $("#v-season").textContent = (v.season || 100) + "%";

    const p = CONFIG.plans.find((x) => x.id === plan) || CONFIG.plans[1] || CONFIG.plans[0];
    const m = model(v, p, found);
    annual = m.annual;

    tween(out.jobs, m.lost, (n) => (Math.round(n * 10) / 10).toFixed(1));
    if (out.filt) out.filt.textContent = `Already removed: ${Math.round(m.junk)} spam / existing-customer calls a month` + (m.capped ? " · capped at what your crew can take" : "");
    tween(out.year, m.annual);
    tween(out.leak, m.opp);
    tween(out.day, m.annual / 365);
    tween(out.hour, m.annual / 8760);
    if (out.every) {
      const days = m.lost > 0 ? 30.44 / m.lost : 0;
      out.every.textContent = m.lost <= 0 ? "—" : days >= 2 ? `1 job every ${days.toFixed(1)} days` : `1 job every ${Math.max(1, Math.round(days * 24))} hours`;
    }
    tween(out.rec, m.recGross);
    tween(out.fee, m.fee);
    tween(out.net, m.net, (n) => (n < 0 ? "−" : "") + fmt$(Math.abs(n)));
    tween(out.pay, m.recJobs, (n) => n.toFixed(1) + " jobs/mo");
    tween(out.be, m.beJobs, (n) => Math.round(n) + (Math.round(n) === 1 ? " job" : " jobs"));
    tween(out.roi, m.roi, (n) => "$" + n.toFixed(1));
    if (bars.r) {
      const ratio = clamp(m.recGross / Math.max(m.opp, 1)) * 100;
      bars.r.style.width = ratio.toFixed(1) + "%";
    }

    const B = {
      year: money(m.annual),
      month: money(m.opp),
      day: money(m.annual / 365),
      hour: money(m.annual / 8760),
      jobs: String(Math.round(m.lost)),
      price: money(p.monthly),
    };
    $$("[data-bind]").forEach((n) => { const t = B[n.dataset.bind]; if (t !== undefined) n.textContent = t; });
    paintLive();

    const cta = $("#c-cta");
    if (cta) {
      cta.href = `${CONFIG.cal.audit}?notes=${encodeURIComponent(`Calculator scenario: ${v.calls} calls/wk, ${v.miss}% missed, ${v.spam}% spam/existing removed, ${fmt$(v.job)} avg job, ${v.close}% close rate, crew capacity ${v.cap} jobs/mo, ${v.rec}% recovery. Modeled revenue at risk: ${fmt$(m.opp)}/mo (${fmt$(m.annual)}/yr). Modeled recovered: ${fmt$(m.recGross)}/mo. Plan: ${p.name}. Founding waiver: ${found ? "yes" : "no"}. Illustrative, not verified.`)}`;
    }
    if (pulse && !REDUCE) {
      $$(".res .card", c).forEach((cd, i) => {
        cd.classList.remove("pulse");
        void cd.offsetWidth;
        cd.style.setProperty("--p-delay", (i * 25) + "ms");
        cd.classList.add("pulse");
      });
    }
  }

  const d = N.calc || {};
  ids.forEach((k) => {
    const r = el[k];
    if (!r) return;
    if (d[k] !== undefined) r.value = d[k];
    r.addEventListener("input", () => update(true));
  });
  if (el.rec && d.rec === undefined) el.rec.value = CONFIG.recoveryDefault;
  $$("#plansel button").forEach((b) => {
    b.addEventListener("click", () => {
      plan = b.dataset.p;
      $$("#plansel button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      update(true);
    });
  });
  const founding = $("#c-found");
  if (founding) founding.addEventListener("change", (e) => { found = e.target.checked; update(true); });

  update(false);
  setInterval(paintLive, REDUCE ? 5000 : 1000);
  window.__lintaModel = model;
}

/* =========================================================================
   Shared helpers: smooth chat scripts, "Hear Ava" player, hero phone, proof strip
   ========================================================================= */
function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function appendBubble(screen, wave, line, maxBubbles = 7) {
  if (!screen) return;
  const bubble = document.createElement("div");
  bubble.className = "bub " + line.t + (REDUCE ? " bub-in" : "");
  bubble.textContent = line.s;
  screen.appendChild(bubble);

  if (!REDUCE) {
    requestAnimationFrame(() => bubble.classList.add("bub-in"));
  }

  if (wave) wave.classList.toggle("idle", line.t !== "ava");

  // Smoothly retire oldest bubbles beyond capacity
  while (screen.children.length > maxBubbles) {
    const oldest = screen.firstElementChild;
    if (!oldest) break;
    oldest.remove();
  }

  screen.scrollTop = screen.scrollHeight;
}

function loopScript(box, screen, wave, script) {
  if (!box || !screen || !Array.isArray(script) || !script.length) return;
  let timers = [], running = false;
  const clear = () => { timers.forEach(clearTimeout); timers = []; };

  function play() {
    clear();
    screen.innerHTML = "";
    let t = 360;
    script.forEach((ln) => {
      t += ln.d ?? 1500;
      timers.push(setTimeout(() => {
        if (!running) return;
        appendBubble(screen, wave, ln, 7);
      }, t));
    });
    timers.push(setTimeout(() => {
      if (running) play();
    }, t + 3800));
  }

  new IntersectionObserver((en) => {
    const on = en[0].isIntersecting;
    if (on && !running) {
      running = true;
      play();
    } else if (!on && running) {
      running = false;
      clear();
    }
  }, { threshold: 0.3 }).observe(box);
}

function heroPhone() {
  const box = $("#hero-phone"); if (!box) return;
  loopScript(box, $(".phone-screen", box), null, CONFIG.heroDemo);
}

function hearAva(N) {
  const btn = $("#hear-btn");
  const phoneBtn = $("#hear-phone-btn");
  const phoneClock = $("#hear-phone-time");
  if (!btn || !N || !N.demos || !N.demos.voice) return;

  const script = N.demos.voice;
  const screen = $("#hear-screen");
  const wave = $("#hear-wave");
  const clock = $("#hear-time");
  const note = $("#hear-note");
  const after = $("#hear-after");
  const icon = $(".ic", btn);
  const label = $(".tx", btn);
  const src = CONFIG.audioDir + "ava-" + N.key + ".mp3";

  let state = "idle";
  let timers = [];
  let audio = null;
  let started = 0;
  let clockTimer = 0;
  let hasRecording = false;
  let probeComplete = false;
  let transcriptFallbackStarted = false;

  const fmtT = (ms) => {
    const seconds = Math.max(0, Math.floor(ms / 1000));
    return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
  };

  const setBtn = (glyph, text) => {
    if (icon) icon.textContent = glyph;
    if (label) label.textContent = text;
    btn.setAttribute("aria-pressed", String(state === "playing"));
    if (phoneBtn) {
      const pIcon = $(".phone-play-icon", phoneBtn);
      const pLabel = $(".phone-play-label", phoneBtn);
      if (pIcon) pIcon.textContent = glyph === "■" ? "Ⅱ" : glyph;
      if (pLabel) {
        pLabel.textContent = text
          .replace("Play sample call", "Play sample call")
          .replace("Read sample conversation", "Read transcript")
          .replace("Replay recording", "Replay sample")
          .replace("Replay transcript", "Replay transcript")
          .replace("Checking sample recording", "Loading sample")
          .replace("Stop", "Pause sample");
      }
      phoneBtn.setAttribute("aria-pressed", String(state === "playing"));
      phoneBtn.setAttribute("aria-label", pLabel ? pLabel.textContent : text);
      phoneBtn.disabled = btn.disabled;
    }
  };

  const idle = () => {
    if (!screen) return;
    screen.innerHTML = "";
    appendBubble(screen, wave, {
      t: "sys",
      s: hasRecording ? "SAMPLE CALL · PRESS PLAY" : "SAMPLE TRANSCRIPT · PRESS TO READ",
    }, 8);
    if (wave) wave.classList.add("idle");
  };

  const stop = () => {
    timers.forEach(clearTimeout);
    timers = [];
    clearInterval(clockTimer);
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
      audio = null;
    }
    if (wave) wave.classList.add("idle");
  };

  const finish = () => {
    stop();
    state = "done";
    setBtn("↻", hasRecording ? "Replay recording" : "Replay transcript");
    if (after) after.hidden = false;
  };

  const startClock = () => {
    started = performance.now();
    clearInterval(clockTimer);
    clockTimer = setInterval(() => {
      const value = fmtT(performance.now() - started);
      if (clock) clock.textContent = value;
      if (phoneClock) phoneClock.textContent = value;
    }, 250);
  };

  function textOnly(message) {
    if (note) {
      note.hidden = false;
      note.textContent = message || "The sample audio is not available right now, so here is the written transcript.";
    }
    let elapsed = 300;
    script.forEach((line) => {
      elapsed += line.d ?? 1500;
      timers.push(setTimeout(() => {
        if (state === "playing") appendBubble(screen, wave, line, 8);
      }, elapsed));
    });
    timers.push(setTimeout(() => {
      if (state === "playing") finish();
    }, elapsed + 1200));
  }

  function useTranscriptFallback(message) {
    if (transcriptFallbackStarted || state !== "playing") return;
    transcriptFallbackStarted = true;
    hasRecording = false;
    if (audio) {
      audio.pause();
      audio = null;
    }
    setBtn("▤", "Read sample conversation");
    textOnly(message || "The audio could not be played in this browser, so here is the written transcript.");
  }

  function fileMode() {
    if (note) {
      note.hidden = false;
      note.textContent = "Consented human-performed sample audio with fictional company and caller details. This is a demonstration, not a real customer call.";
    }
    audio = new Audio(src);
    audio.preload = "none";

    const starts = script.map((line, i) => line.at ?? (i * 2));
    let index = 0;

    audio.addEventListener("timeupdate", () => {
      while (index < script.length && audio.currentTime >= starts[index]) {
        appendBubble(screen, wave, script[index++], 8);
      }
    });
    audio.addEventListener("ended", finish, { once: true });
    audio.addEventListener("error", () => {
      useTranscriptFallback("The audio could not be played in this browser, so here is the written transcript.");
    }, { once: true });

    const playback = audio.play();
    if (playback && typeof playback.catch === "function") {
      playback.catch(() => {
        useTranscriptFallback("The audio could not be played in this browser, so here is the written transcript.");
      });
    }
  }

  async function probeRecording() {
    btn.disabled = true;
    setBtn("…", "Checking sample recording");
    if (CONFIG.humanAudioApproved !== true) {
      hasRecording = false;
      probeComplete = true;
      btn.disabled = false;
      setBtn("▤", "Read sample conversation");
      if (note) {
        note.hidden = false;
        note.textContent = "Human-recorded demo audio has not been supplied yet. Read the sample transcript here; no AI-generated or device-generated voice is played.";
      }
      idle();
      return;
    }
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    try {
      const response = await fetch(src, { method: "HEAD", cache: "no-store", signal: controller.signal });
      const type = response.headers.get("content-type") || "";
      hasRecording = response.ok && /audio|octet-stream/i.test(type);
    } catch {
      hasRecording = false;
    } finally {
      clearTimeout(timeout);
    }
    probeComplete = true;
    btn.disabled = false;
    if (hasRecording) {
      setBtn("▶", "Play sample call");
      if (note) {
        note.hidden = false;
        note.textContent = "Consented human-performed sample audio with fictional company and caller details. This is a demonstration, not a real customer call.";
      }
    } else {
      setBtn("▤", "Read sample conversation");
      if (note) {
        note.hidden = false;
        note.textContent = "No approved human-recorded sample is available yet. Read the written transcript below; no synthetic or device-generated voice is played.";
      }
    }
    idle();
  }

  if (phoneBtn) {
    phoneBtn.addEventListener("click", () => {
      if (!btn.disabled) btn.click();
    });
  }

  btn.addEventListener("click", () => {
    if (!probeComplete) return;
    if (state === "playing") {
      stop();
      state = "idle";
      setBtn(hasRecording ? "▶" : "▤", hasRecording ? "Play sample call" : "Read sample conversation");
      idle();
      if (clock) clock.textContent = "0:00";
      if (phoneClock) phoneClock.textContent = "0:00";
      return;
    }

    stop();
    if (screen) screen.innerHTML = "";
    if (after) after.hidden = true;
    if (clock) clock.textContent = "0:00";
    if (phoneClock) phoneClock.textContent = "0:00";
    state = "playing";
    transcriptFallbackStarted = false;
    setBtn("■", "Stop");
    startClock();
    if (hasRecording) fileMode();
    else textOnly();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && state === "playing") {
      stop();
      state = "idle";
      setBtn(hasRecording ? "▶" : "▤", hasRecording ? "Play sample call" : "Read sample conversation");
      idle();
      if (clock) clock.textContent = "0:00";
      if (phoneClock) phoneClock.textContent = "0:00";
    }
  });

  const callBox = $("#hear-call");
  if (callBox && CONFIG.demoPhone) {
    callBox.hidden = false;
    const link = $("a", callBox);
    if (link) {
      link.textContent = CONFIG.demoPhone;
      link.href = "tel:" + CONFIG.demoPhone.replace(/[^+\d]/g, "");
    }
  }

  idle();
  probeRecording();
}

function renderProof() {
  const host = $("#proof"); if (!host || !CONFIG.testimonials.length) return;
  host.innerHTML = `<div class="grid g3 proof">${CONFIG.testimonials.slice(0, 3).map((t, i) => `<figure class="tm lg" style="--stagger:${i}" data-r><blockquote>“${esc(t.quote)}”</blockquote><figcaption><b>${esc(t.name)}</b>, ${esc(t.company)}${t.result ? `<span class="rtag">${esc(t.result)}</span>` : ""}</figcaption></figure>`).join("")}</div>`;
}

function bindCfg() {
  $$("[data-cfg]").forEach((n) => {
    const [id, key] = n.dataset.cfg.split("."), p = CONFIG.plans.find((x) => x.id === id); if (!p) return;
    n.textContent = (key === "monthly" || key === "setup") ? fmt$(p[key]) : p[key];
  });
}

/* =========================================================================
   5. AVA DEMOS — looping example conversations
   ========================================================================= */
function demos(N) {
  if (!N || !N.demos) return;
  $$("[data-demo]").forEach((box) => {
    const script = N.demos[box.dataset.demo]; if (!script) return;
    loopScript(box, $(".screen", box), $(".wave", box), script);
  });
}

/* =========================================================================
   6. FAQ, nav, sticky CTA, anchors, curtain, landing transitions
   ========================================================================= */
function faq() {
  $$(".qa").forEach((q) => {
    const b = $("button", q);
    const panel = $(".qa-panel", q) || $("[role='region']", q) || q.lastElementChild;
    if (!b) return;
    b.addEventListener("click", () => {
      const open = q.classList.contains("open");
      $$(".qa.open").forEach((o) => {
        o.classList.remove("open");
        const ob = $("button", o);
        if (ob) ob.setAttribute("aria-expanded", "false");
        const op = $(".qa-panel", o) || $("[role='region']", o);
        if (op && !REDUCE) op.style.maxHeight = "";
      });
      if (!open) {
        q.classList.add("open");
        b.setAttribute("aria-expanded", "true");
        if (panel && !REDUCE) {
          panel.style.maxHeight = panel.scrollHeight + "px";
        }
      } else if (panel && !REDUCE) {
        panel.style.maxHeight = "";
      }
    });
  });
}

function anchors() {
  $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
    const id = a.getAttribute("href");
    if (!id || id === "#") return;
    const t = $(id); if (!t) return;
    e.preventDefault();
    const y = t.getBoundingClientRect().top + scrollY - 24;
    if (window.__lenis) window.__lenis.scrollTo(y, { duration: 1.25 });
    else scrollTo({ top: y, behavior: REDUCE ? "auto" : "smooth" });
  }));
}

function sticky() {
  const s = $(".sticky-cta"); if (!s) return;
  const fin = $("#final");
  let finalOn = false;
  if (fin) {
    new IntersectionObserver((en) => {
      finalOn = en[0].isIntersecting;
      upd();
    }, { threshold: 0.15 }).observe(fin);
  }
  const trk = $("#track");
  const upd = () => {
    const inStory = trk && scrollY < trk.offsetHeight - innerHeight * 0.5;
    s.classList.toggle("on", scrollY > innerHeight * 0.6 && !finalOn && !inStory);
  };
  addEventListener("scroll", upd, { passive: true });
  upd();
}

function curtain() {
  const c = $(".curtain"); if (!c) return;
  if (FAST) {
    root.classList.add("ready");
    dispatchEvent(new Event("linta:ready"));
    return;
  }
  const start = performance.now(), ldr = $(".ldr", c), nm = $(".brand-lockup span", c);
  if (nm) {
    nm.innerHTML = [...nm.textContent].map((ch, i) => `<i style="--i:${i}">${ch === " " ? "&nbsp;" : esc(ch)}</i>`).join("");
  }
  if (ldr) {
    ldr.insertAdjacentHTML(
      "afterbegin",
      '<svg class="ring" viewBox="0 0 200 200" aria-hidden="true"><circle class="rt" cx="100" cy="100" r="94"/><circle class="ra" cx="100" cy="100" r="94" pathLength="100"/></svg><i class="sp"></i>'
    );
    ldr.insertAdjacentHTML("beforeend", '<p class="pct" aria-hidden="true"><span>0</span>%</p>');
  }
  const pct = $(".pct span", c), state = $(".load-state", c);
  const msg = ["Warming up the line", "Loading your trade", "Ava is ready"];
  let loaded = document.readyState === "complete", modelReady = !NICHE, done = false, p = 0, raf = 0, safety = 0, prev = start;

  const finish = () => {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf);
    clearTimeout(safety);
    c.style.setProperty("--pr", 1);
    c.classList.add("done");
    root.classList.add("ready", "intro");
    dispatchEvent(new Event("linta:ready"));
    setTimeout(() => root.classList.remove("intro"), 3000);
  };

  if (!loaded) {
    addEventListener("load", () => (loaded = true), { once: true });
    setTimeout(() => (loaded = true), 1400);
  }
  if (!modelReady) addEventListener("linta:model-ready", () => (modelReady = true), { once: true });
  safety = setTimeout(finish, NICHE ? 3400 : 2200);
  const minShow = REDUCE ? 120 : (LITE ? 550 : 780);

  (function tick(now) {
    now = now || performance.now();
    const dt = Math.min((now - prev) / 1000, 0.1);
    prev = now;
    const el = now - start;
    const floor = (document.readyState !== "loading" ? 0.3 : 0.1) + (loaded ? 0.4 : 0);
    const target = loaded && modelReady ? 1 : Math.min(0.92, Math.max(floor, el / 2800));
    p = damp(p, target, REDUCE ? 40 : 9.5, dt);
    c.style.setProperty("--pr", p.toFixed(4));
    if (pct) pct.textContent = String(Math.round(p * 100));
    if (state) state.textContent = p > 0.94 ? msg[2] : p > 0.44 ? msg[1] : msg[0];
    if (loaded && modelReady && p > 0.975 && el > minShow) {
      finish();
      return;
    }
    raf = requestAnimationFrame(tick);
  })();
}

async function smooth() {
  if (COARSE || REDUCE) return;
  try {
    const { default: Lenis } = await import("./vendor/lenis.mjs?v=1");
    const l = new Lenis({
      lerp: 0.115,
      wheelMultiplier: 0.96,
      smoothWheel: true,
    });
    window.__lenis = l;
    root.classList.add("lenis", "lenis-smooth");
    let raf = 0, alive = true;
    const frame = (ts) => {
      raf = 0;
      if (!alive || document.hidden) return;
      l.raf(ts);
      raf = requestAnimationFrame(frame);
    };
    const start = () => { if (alive && !document.hidden && !raf) raf = requestAnimationFrame(frame); };
    const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; };
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()), { passive: true });
    window.addEventListener("pagehide", (e) => {
      stop();
      if (e.persisted) return;
      alive = false;
      l.destroy();
    });
    window.addEventListener("pageshow", (e) => {
      if (e.persisted && alive) start();
    });
    start();
  } catch (e) {
    /* CDN unavailable: native scrolling remains functional. */
  }
}

function landing() {
  const cards = $$(".tcard"); if (!cards.length) return;
  const add = (rel, href, as, extra = {}) => {
    if (!href || document.querySelector(`link[rel="${rel}"][href="${href}"]`)) return;
    const l = document.createElement("link");
    l.rel = rel; l.href = href; if (as) l.as = as;
    Object.assign(l, extra);
    document.head.appendChild(l);
  };
  const warm = (c) => {
    if (c.__w) return;
    c.__w = true;
    add("prefetch", c.getAttribute("href"));
    if (c.dataset.model) {
      add("modulepreload", CONFIG.paths.models + "core.js?v=17");
      add("modulepreload", CONFIG.paths.models + c.dataset.model + "?v=17");
    }
    if (c.dataset.bg) add("preload", c.dataset.bg, "image");
  };

  cards.forEach((c, idx) => {
    c.style.setProperty("--stagger", idx);
    ["pointerenter", "focus", "touchstart"].forEach((ev) => c.addEventListener(ev, () => warm(c), { passive: true }));
    c.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const href = c.getAttribute("href");
      if (!href) return;
      e.preventDefault();
      warm(c);
      const w = $(".wipe");
      if (!w || REDUCE) {
        location.href = href;
        return;
      }
      w.style.setProperty("--wx", (e.clientX || innerWidth * 0.5) + "px");
      w.style.setProperty("--wy", (e.clientY || innerHeight * 0.5) + "px");
      if (c.dataset.c) w.style.setProperty("--ac", c.dataset.c);
      if (c.dataset.c2) w.style.setProperty("--ac2", c.dataset.c2);
      requestAnimationFrame(() => w.classList.add("go"));
      setTimeout(() => (location.href = href), LITE ? 280 : 480);
    });
  });

  const conn = navigator.connection || {};
  if (!conn.saveData && !/2g/.test(conn.effectiveType || "")) {
    (window.requestIdleCallback || ((f) => setTimeout(f, 2200)))(() => {
      add("modulepreload", "./vendor/three.module.min.js?v=1");
    });
  }
}

/* ---------- safe same-origin caching ---------- */
if ("serviceWorker" in navigator &&
    (location.protocol === "https:" || location.hostname === "localhost")) {
  addEventListener("load", () => {
    const scriptURL = new URL("./service-worker.js", import.meta.url);
    const scopeURL = new URL("./", import.meta.url);
    navigator.serviceWorker.register(scriptURL, { scope: scopeURL.pathname }).catch(() => {});
  }, { once: true });
}

/* ---------- boot ---------- */
function boot() {
  if ($("#plans")) renderPlans(NICHE);
  bindCfg();
  renderProof();
  curtain();
  smooth();
  motion();
  liquidGlass();
  interactions();
  faq();
  anchors();
  sticky();
  landing();
  heroPhone();
  $$("[data-year]").forEach((n) => (n.textContent = String(new Date().getFullYear())));
  if (NICHE) {
    calculator(NICHE);
    demos(NICHE);
    hearAva(NICHE);
    story(NICHE);
  }
}

addEventListener("pageshow", (e) => {
  if (!e.persisted) return;

  const wipe = $(".wipe");
  if (wipe) {
    wipe.style.transition = "none";
    wipe.classList.remove("go");
    void wipe.offsetHeight;
    wipe.style.removeProperty("transition");
  }

  const curtainEl = $(".curtain");
  if (curtainEl) {
    curtainEl.style.transition = "none";
    curtainEl.classList.add("done");
    void curtainEl.offsetHeight;
    curtainEl.style.removeProperty("transition");
  }

  root.classList.add("ready");
  root.classList.remove("intro");
  $$("[data-r], [data-split]").forEach((el) => el.classList.add("in"));
  $$("[data-type]").forEach((el) => {
    if (!el.textContent.trim() && el.__full) el.textContent = el.__full;
    if (el.textContent.trim()) el.classList.add("done");
  });
  window.dispatchEvent(new Event("linta:ready"));
});

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
