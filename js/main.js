/* =========================================================
   BEAM site script
   ---------------------------------------------------------
   SITE CONFIG — edit these values in ONE place.
   Every element with data-link="<key>" gets its href from here.
   ========================================================= */
const SITE = {
  links: {
    // TODO: paste the real Eventbrite event URL once it is live
    tickets: "https://www.eventbrite.com/",
    // TODO: paste the VISIONS FilmFreeway submission page URL
    filmfreeway: "https://filmfreeway.com/",
    instagram: "https://www.instagram.com/blackexpressionartsmedia/",
  },

  // Form handling. GitHub Pages is static, so forms post to a form service.
  // 1. Create free forms at https://formspree.io (one per form).
  // 2. Paste each form's ID below (the part after /f/ in the endpoint).
  // Until an ID is set, the form falls back to opening the visitor's email app.
  forms: {
    contact:     { formspreeId: "", mailto: "meewing@mit.edu,hmarsh@mit.edu,dasanwo@mit.edu", subject: "BEAM — General inquiry" },
    sponsorship: { formspreeId: "", mailto: "meewing@mit.edu,hmarsh@mit.edu,dasanwo@mit.edu", subject: "VISIONS — Partnership inquiry" },
  },

  // Event start, Eastern Time (used by the countdown)
  visionsStart: "2027-02-27T16:30:00-05:00",
};

document.documentElement.classList.remove("no-js");

/* ---------- links from config ---------- */
document.querySelectorAll("[data-link]").forEach((a) => {
  const url = SITE.links[a.dataset.link];
  if (url) a.href = url;
  if (a.dataset.link !== "internal") {
    a.target = "_blank";
    a.rel = "noopener";
  }
});

/* ---------- header state + mobile nav ---------- */
const header = document.querySelector(".site-header");
const onScroll = () => header && header.classList.toggle("is-scrolled", window.scrollY > 24);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

const toggle = document.querySelector(".nav-toggle");
const nav = document.getElementById("site-nav");
if (toggle && nav) {
  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Close" : "Menu";
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
  };
  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (e) => e.key === "Escape" && setOpen(false));
}

/* ---------- light streaks (decorative) ---------- */
const STREAK_SVG = `
<svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
  <defs>
    <filter id="streak-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
    <linearGradient id="sg-blue" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0" stop-color="#2a3cff" stop-opacity="0"/>
      <stop offset=".45" stop-color="#6f9bff"/>
      <stop offset=".7" stop-color="#ffffff"/>
      <stop offset="1" stop-color="#8a6bff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="sg-warm" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0" stop-color="#a3162f" stop-opacity="0"/>
      <stop offset=".5" stop-color="#e0405a"/>
      <stop offset="1" stop-color="#f6c5a0" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="sg-violet" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#8a6bff" stop-opacity="0"/>
      <stop offset=".5" stop-color="#cbbcff"/>
      <stop offset="1" stop-color="#6f9bff" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <g class="drift">
    <path class="s-glow" d="M640 -40 C 600 220, 420 360, 470 560 S 560 860, 430 1060" stroke="url(#sg-blue)" stroke-width="26" opacity=".55"/>
    <path d="M640 -40 C 600 220, 420 360, 470 560 S 560 860, 430 1060" stroke="url(#sg-blue)" stroke-width="3"/>
    <path d="M660 -40 C 625 230, 450 370, 495 565 S 585 860, 455 1060" stroke="url(#sg-blue)" stroke-width="1.2" opacity=".8"/>
  </g>
  <g class="drift-2">
    <path class="s-glow" d="M120 120 C 300 160, 520 220, 620 120 S 820 -40, 980 40" stroke="url(#sg-violet)" stroke-width="40" opacity=".35"/>
    <path d="M60 180 C 280 200, 500 260, 620 150 S 840 0, 1000 60" stroke="url(#sg-violet)" stroke-width="1.5" opacity=".9"/>
    <path d="M700 1040 C 640 860, 520 760, 520 600" stroke="url(#sg-warm)" stroke-width="2" opacity=".7"/>
  </g>
</svg>`;
document.querySelectorAll("[data-streak]").forEach((el) => el.insertAdjacentHTML("beforeend", STREAK_SVG));

/* ---------- countdown ---------- */
const cd = document.querySelector("[data-countdown]");
if (cd) {
  const target = new Date(SITE.visionsStart).getTime();
  const out = {
    d: cd.querySelector("[data-d]"),
    h: cd.querySelector("[data-h]"),
    m: cd.querySelector("[data-m]"),
    s: cd.querySelector("[data-s]"),
  };
  const pad = (n) => String(n).padStart(2, "0");
  const tick = () => {
    let diff = Math.max(0, target - Date.now());
    const d = Math.floor(diff / 864e5); diff -= d * 864e5;
    const h = Math.floor(diff / 36e5);  diff -= h * 36e5;
    const m = Math.floor(diff / 6e4);   diff -= m * 6e4;
    const s = Math.floor(diff / 1e3);
    out.d.textContent = d; out.h.textContent = pad(h); out.m.textContent = pad(m); out.s.textContent = pad(s);
    if (target - Date.now() <= 0) { cd.setAttribute("hidden", ""); clearInterval(timer); }
  };
  const timer = setInterval(tick, 1000);
  tick();
}

/* ---------- reveal on scroll ---------- */
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -10% 0px" });
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("is-in"));
}

/* ---------- forms ---------- */
document.querySelectorAll("form[data-form]").forEach((form) => {
  const cfg = SITE.forms[form.dataset.form];
  const status = form.querySelector(".form-status");
  const say = (msg, ok) => {
    if (!status) return;
    status.textContent = msg;
    status.className = "form-status " + (ok ? "is-ok" : "is-err");
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    if (data.get("_gotcha")) return; // spam honeypot

    // Fallback: no form service yet → compose an email
    if (!cfg || !cfg.formspreeId) {
      const lines = [];
      data.forEach((v, k) => { if (k !== "_gotcha" && v) lines.push(`${k}: ${v}`); });
      const href = `mailto:${cfg ? cfg.mailto : ""}?subject=${encodeURIComponent(cfg ? cfg.subject : "Website inquiry")}&body=${encodeURIComponent(lines.join("\n"))}`;
      window.location.href = href;
      say("Opening your email app to send this message…", true);
      return;
    }

    const btn = form.querySelector("[type=submit]");
    btn && (btn.disabled = true);
    say("Sending…", true);
    try {
      const res = await fetch(`https://formspree.io/f/${cfg.formspreeId}`, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error(res.statusText);
      form.reset();
      say("Thank you — your message is in. We’ll be in touch soon.", true);
    } catch (err) {
      say("Something went wrong. Please email us directly at the addresses listed.", false);
    } finally {
      btn && (btn.disabled = false);
    }
  });
});

/* ---------- footer year ---------- */
document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
