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

  // Forms post to Formspree (https://formspree.io). Paste each form's ID
  // (the part after /f/ in its endpoint). Until then, forms open the visitor's email app.
  forms: {
    contact:     { formspreeId: "", mailto: "meewing@mit.edu,hmarsh@mit.edu,dasanwo@mit.edu", subject: "BEAM — General inquiry" },
    sponsorship: { formspreeId: "", mailto: "meewing@mit.edu,hmarsh@mit.edu,dasanwo@mit.edu", subject: "VISIONS — Partnership inquiry" },
  },

  // Event start, Eastern Time (used by the countdown)
  visionsStart: "2027-02-27T16:30:00-05:00",
};

const root = document.documentElement;
root.classList.remove("no-js");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- links from config ---------- */
document.querySelectorAll("[data-link]").forEach((a) => {
  const url = SITE.links[a.dataset.link];
  if (!url) return;
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener";
});

/* ---------- header + mobile nav ---------- */
const header = document.querySelector(".site-header");
const toggle = document.querySelector(".nav-toggle");
const nav = document.getElementById("site-nav");
if (toggle && nav) {
  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
  };
  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (e) => e.key === "Escape" && setOpen(false));
}

/* ---------- scroll-linked: header state, prism parallax, story steps ---------- */
const prisms = document.querySelectorAll(".prism");
const story = document.querySelector(".glass-story");
const steps = story ? [...story.querySelectorAll(".story-step")] : [];
const dots = story ? [...story.querySelectorAll(".story-progress li")] : [];
let storyProgress = 0;

function onScroll() {
  const y = window.scrollY;
  header && header.classList.toggle("is-scrolled", y > 20);
  if (!reduceMotion) prisms.forEach((p) => p.style.setProperty("--sy", y));

  if (story) {
    const r = story.getBoundingClientRect();
    const total = r.height - window.innerHeight;
    storyProgress = Math.min(1, Math.max(0, -r.top / total));
    const i = Math.min(steps.length - 1, Math.floor(storyProgress * steps.length * 0.9999));
    steps.forEach((s, n) => s.classList.toggle("is-active", n === i));
    dots.forEach((d, n) => d.classList.toggle("is-active", n === i));
  }
}
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll);

/* ---------- fluid glass (WebGL) ---------- */
(function fluidGlass() {
  const canvas = document.querySelector("[data-glass]");
  if (!canvas) return;
  const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false, powerPreference: "high-performance" });
  if (!gl) return;
  root.classList.add("has-webgl");

  const vert = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;
  const frag = `
    precision highp float;
    uniform vec2 u_res;
    uniform float u_time;
    uniform float u_scroll;
    uniform vec2 u_mouse;

    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p){
      vec2 i = floor(p), f = fract(p);
      vec2 u = f*f*(3.0-2.0*f);
      return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y);
    }
    float fbm(vec2 p){
      float v = 0.0, a = 0.5;
      for (int i = 0; i < 5; i++){ v += a*noise(p); p = p*2.02 + 17.3; a *= 0.5; }
      return v;
    }
    // crimson -> orange -> amber -> warm white -> cyan -> blue -> violet -> crimson
    vec3 spectrum(float x){
      x = fract(x);
      vec3 c0 = vec3(0.77,0.05,0.13), c1 = vec3(1.0,0.36,0.12), c2 = vec3(1.0,0.70,0.22),
           c3 = vec3(1.0,0.93,0.84), c4 = vec3(0.24,0.80,1.0), c5 = vec3(0.16,0.28,1.0), c6 = vec3(0.45,0.18,1.0);
      float s = x*7.0;
      vec3 c = mix(c0,c1,clamp(s,0.0,1.0));
      c = mix(c,c2,clamp(s-1.0,0.0,1.0));
      c = mix(c,c3,clamp(s-2.0,0.0,1.0));
      c = mix(c,c4,clamp(s-3.0,0.0,1.0));
      c = mix(c,c5,clamp(s-4.0,0.0,1.0));
      c = mix(c,c6,clamp(s-5.0,0.0,1.0));
      c = mix(c,c0,clamp(s-6.0,0.0,1.0));
      return c;
    }
    void main(){
      vec2 p = (gl_FragCoord.xy - 0.5*u_res) / u_res.y;
      float s = u_scroll;
      float t = u_time*0.05 + s*2.2;

      // fluted glass: vertical ribs that refract (and mirror) the light behind them
      float ribs = mix(7.0, 18.0, smoothstep(0.0, 1.0, s));
      float glassAmt = 0.35 + 0.65*smoothstep(0.05, 0.4, s);
      float cell = (p.x + 0.02*sin(t)) * ribs;
      float f = fract(cell) - 0.5;
      vec2 q = p;
      q.x = mix(p.x, (floor(cell) + 0.5)/ribs - f*(1.6/ribs), glassAmt);

      // flowing liquid field
      vec2 w = q*1.25 + u_mouse*0.08;
      w += 0.55*vec2(fbm(w + t), fbm(w - t + 3.7));
      float n = fbm(w*1.15 + vec2(0.0, s*1.4));

      // soft glowing slab that travels as you scroll
      vec2 c = vec2(mix(-0.32, 0.32, s) + 0.06*sin(t*1.7), 0.04*cos(t*1.3));
      float d = length((q - c) * vec2(mix(1.5, 1.05, s), 0.85));
      float mask = smoothstep(0.82, 0.0, d + 0.32*(n - 0.5));

      float hue = q.x*0.85 + n*0.55 + s*0.55 + 0.05;
      vec3 col = spectrum(hue) * mask * 1.05;
      col += vec3(1.0, 0.96, 0.92) * pow(mask, 5.0) * 0.28;          // hot core

      // rib edges catch the light
      float edge = smoothstep(0.40, 0.5, abs(f));
      col += edge * glassAmt * (0.10*mask + 0.012);
      col *= 1.0 - 0.18*glassAmt*smoothstep(0.0, 0.5, abs(f));        // subtle shading inside each rib

      col *= smoothstep(1.35, 0.25, length(p));                        // vignette
      col += (hash(gl_FragCoord.xy + fract(u_time)) - 0.5) * 0.035;    // grain
      gl_FragColor = vec4(col, 1.0);
    }`;

  const compile = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(sh)); return null; }
    return sh;
  };
  const vs = compile(gl.VERTEX_SHADER, vert), fs = compile(gl.FRAGMENT_SHADER, frag);
  if (!vs || !fs) { root.classList.remove("has-webgl"); return; }
  const prog = gl.createProgram();
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const U = {
    res: gl.getUniformLocation(prog, "u_res"),
    time: gl.getUniformLocation(prog, "u_time"),
    scroll: gl.getUniformLocation(prog, "u_scroll"),
    mouse: gl.getUniformLocation(prog, "u_mouse"),
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.floor(canvas.clientWidth * dpr), h = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
  };

  let smooth = storyProgress, mx = 0, my = 0, tmx = 0, tmy = 0, visible = false, raf = 0;
  const start = performance.now();
  window.addEventListener("pointermove", (e) => {
    tmx = (e.clientX / window.innerWidth - 0.5) * 2;
    tmy = (e.clientY / window.innerHeight - 0.5) * -2;
  }, { passive: true });

  const frame = (now) => {
    resize();
    smooth += (storyProgress - smooth) * 0.08;      // eased, liquid-feeling scroll
    mx += (tmx - mx) * 0.05; my += (tmy - my) * 0.05;
    gl.uniform2f(U.res, canvas.width, canvas.height);
    gl.uniform1f(U.time, reduceMotion ? 0 : (now - start) / 1000);
    gl.uniform1f(U.scroll, smooth);
    gl.uniform2f(U.mouse, mx, my);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (visible) raf = requestAnimationFrame(frame);
  };

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    cancelAnimationFrame(raf);
    if (visible) raf = requestAnimationFrame(frame);
  }).observe(canvas);
})();

/* ---------- countdown ---------- */
const cd = document.querySelector("[data-countdown]");
if (cd) {
  const target = new Date(SITE.visionsStart).getTime();
  const el = (k) => cd.querySelector(`[data-${k}]`);
  const out = { d: el("d"), h: el("h"), m: el("m"), s: el("s") };
  const pad = (n) => String(n).padStart(2, "0");
  const tick = () => {
    let diff = target - Date.now();
    if (diff <= 0) { cd.hidden = true; clearInterval(timer); return; }
    const d = Math.floor(diff / 864e5); diff -= d * 864e5;
    const h = Math.floor(diff / 36e5);  diff -= h * 36e5;
    const m = Math.floor(diff / 6e4);   diff -= m * 6e4;
    out.d.textContent = d; out.h.textContent = pad(h); out.m.textContent = pad(m); out.s.textContent = pad(Math.floor(diff / 1e3));
  };
  const timer = setInterval(tick, 1000);
  tick();
}

/* ---------- reveal on scroll ---------- */
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !reduceMotion) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px" });
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("is-in"));
}

/* ---------- forms ---------- */
document.querySelectorAll("form[data-form]").forEach((form) => {
  const cfg = SITE.forms[form.dataset.form];
  const status = form.querySelector(".form-status");
  const say = (msg, ok) => { if (status) { status.textContent = msg; status.className = "form-status " + (ok ? "is-ok" : "is-err"); } };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    if (data.get("_gotcha")) return; // spam honeypot

    if (!cfg || !cfg.formspreeId) {
      const lines = [];
      data.forEach((v, k) => { if (k !== "_gotcha" && v) lines.push(`${k}: ${v}`); });
      window.location.href = `mailto:${cfg ? cfg.mailto : ""}?subject=${encodeURIComponent(cfg ? cfg.subject : "Website inquiry")}&body=${encodeURIComponent(lines.join("\n"))}`;
      say("Opening your email app…", true);
      return;
    }

    const btn = form.querySelector("[type=submit]");
    if (btn) btn.disabled = true;
    say("Sending…", true);
    try {
      const res = await fetch(`https://formspree.io/f/${cfg.formspreeId}`, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(res.statusText);
      form.reset();
      say("Thank you — we’ll be in touch soon.", true);
    } catch {
      say("Something went wrong. Please email us directly.", false);
    } finally {
      if (btn) btn.disabled = false;
    }
  });
});

document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
