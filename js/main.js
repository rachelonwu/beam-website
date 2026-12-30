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
    // TODO: paste the link to the submission guidelines PDF
    guidelines: "",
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

/* ---------- liquid glass (WebGL) ---------- */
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

    // Liquid glass, after the dimensional glass of Apple's newer icons:
    // a thick glass body filled with flowing colour, with bright specular rims,
    // slight chromatic dispersion at the edges, and a soft glow around it.

    float smin(float a, float b, float k){
      float h = clamp(0.5 + 0.5*(b - a)/k, 0.0, 1.0);
      return mix(b, a, h) - k*h*(1.0 - h);
    }
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p){
      vec2 i = floor(p), f = fract(p);
      vec2 u = f*f*(3.0 - 2.0*f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
    }
    float fbm(vec2 p){
      float v = 0.0, a = 0.5;
      for (int i = 0; i < 4; i++){ v += a*noise(p); p = p*2.03 + 11.7; a *= 0.5; }
      return v;
    }

    // the glass shape: drops that merge, rise, split into three, and reunite as you scroll
    float shape(vec2 p, float s, float t){
      float rise   = smoothstep(0.18, 0.40, s) * (1.0 - smoothstep(0.42, 0.58, s));
      float spread = smoothstep(0.42, 0.62, s) * (1.0 - smoothstep(0.80, 0.97, s));
      float grow   = smoothstep(0.80, 1.0, s);
      vec2 q = p - u_mouse*0.025;
      q.y = q.y / (1.0 + 0.42*rise) - 0.03*rise;
      float r = 0.30 - 0.12*spread + 0.06*grow;
      float a = t*0.35 + s*4.0;
      float d = 1e5;
      for (int i = 0; i < 3; i++){
        float fi = float(i);
        float ang = a + fi*2.0944;
        vec2 c = vec2(cos(ang), sin(ang)) * (0.36*spread + 0.035);
        float ri = r * (1.0 + 0.05*sin(t*1.3 + fi*2.1));
        d = smin(d, length(q - c) - ri, 0.16);
      }
      d += 0.012*sin(q.x*9.0 + t*1.1) * sin(q.y*8.0 - t*0.9);   // surface wobble
      return d;
    }

    // the site's spectrum as a seamless loop (no white band, so the fill stays rich)
    vec3 spectrum(float x){
      x = fract(x) * 6.0;
      vec3 c0 = vec3(0.77, 0.09, 0.16);   // crimson
      vec3 c1 = vec3(1.00, 0.35, 0.16);   // orange
      vec3 c2 = vec3(1.00, 0.69, 0.18);   // amber
      vec3 c3 = vec3(0.21, 0.79, 1.00);   // cyan
      vec3 c4 = vec3(0.18, 0.30, 1.00);   // blue
      vec3 c5 = vec3(0.48, 0.17, 1.00);   // violet
      vec3 c = mix(c0, c1, smoothstep(0.0, 1.0, x));
      c = mix(c, c2, smoothstep(1.0, 2.0, x));
      c = mix(c, c3, smoothstep(2.0, 3.0, x));
      c = mix(c, c4, smoothstep(3.0, 4.0, x));
      c = mix(c, c5, smoothstep(4.0, 5.0, x));
      c = mix(c, c0, smoothstep(5.0, 6.0, x));
      return c;
    }

    // flowing liquid colour inside the glass
    vec3 fill(vec2 q, float t, float s){
      vec2 w = q*1.5;
      w += 0.6*vec2(fbm(w + t*0.12), fbm(w - t*0.10 + 4.3));
      float x = dot(q, vec2(0.883, 0.469))*0.55 + fbm(w*1.2)*0.55 + s*0.9 + t*0.015;
      return spectrum(x);
    }

    void main(){
      float m = min(u_res.y, u_res.x * 0.95);                  // size to width on portrait screens
      vec2 p = (gl_FragCoord.xy - 0.5*u_res) / m;
      float s = u_scroll;
      float t = u_time*0.6;
      float px = 1.0 / m;

      float d = shape(p, s, t);
      vec2 e = vec2(2.0*px, 0.0);
      vec2 grad = vec2(shape(p + e.xy, s, t) - shape(p - e.xy, s, t),
                       shape(p + e.yx, s, t) - shape(p - e.yx, s, t));
      vec2 n = normalize(grad + 1e-6);

      // thick lens with a rounded bevel
      float bevel = 0.12;
      float depth = clamp(-d / bevel, 0.0, 1.0);
      float h = sqrt(1.0 - (1.0 - depth)*(1.0 - depth));
      float edge = 1.0 - h;
      vec2 refr = n * pow(edge, 1.5) * 0.10;

      vec3 inside;
      inside.r = fill(p + refr*1.25, t, s).r;
      inside.g = fill(p + refr,       t, s).g;
      inside.b = fill(p + refr*0.75, t, s).b;
      // deeper in the middle, luminous toward the rim: keeps the text readable
      inside *= 0.40 + 0.50*pow(edge, 0.8);

      vec2 L = normalize(vec2(-0.55, 0.85) + u_mouse*0.25);
      float rim   = pow(edge, 3.5);
      float spec  = pow(max(dot(n, L), 0.0), 3.0) * rim;
      float spec2 = pow(max(dot(n, -L), 0.0), 3.0) * rim;
      inside += vec3(1.0) * spec * 1.4;                          // bright lit edge
      inside += vec3(1.0, 0.9, 1.0) * spec2 * 0.35;              // soft bounce light
      inside += vec3(1.0) * rim * 0.04;

      // outside: near-black, with a soft glow of the glass's own colour
      vec3 halo = fill(p - n*0.05, t, s);
      vec3 outside = vec3(0.010, 0.010, 0.014) + halo * exp(-max(d, 0.0)*7.0) * 0.22;

      float inMask = smoothstep(px*1.5, -px*1.5, d);
      vec3 col = mix(outside, inside, inMask);
      col += vec3(1.0) * smoothstep(px*2.0, 0.0, abs(d)) * 0.4;      // crisp outline

      col *= smoothstep(1.5, 0.35, length(p));
      col += (hash(gl_FragCoord.xy + fract(u_time)) - 0.5) * 0.03;
      gl_FragColor = vec4(col, 1.0);
    }
    `;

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

  let smooth = storyProgress, mx = 0, my = 0, tmx = 0, tmy = 0, visible = false, raf = 0, last = 0;
  const start = performance.now();
  window.addEventListener("pointermove", (e) => {
    tmx = (e.clientX / window.innerWidth - 0.5) * 2;
    tmy = (e.clientY / window.innerHeight - 0.5) * -2;
  }, { passive: true });

  const frame = (now) => {
    resize();
    const dt = Math.min(0.1, last ? (now - last) / 1000 : 0.016);
    last = now;
    const k = 1 - Math.exp(-dt * 4.5);              // frame-rate independent easing
    smooth += (storyProgress - smooth) * k;
    mx += (tmx - mx) * k * 0.6; my += (tmy - my) * k * 0.6;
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
    last = 0;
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

/* ---------- minimum word count on message fields ---------- */
const countWords = (text) => (text.trim().match(/\S+/g) || []).length;
document.querySelectorAll("textarea[data-min-words]").forEach((ta) => {
  const min = Number(ta.dataset.minWords);
  const max = Number(ta.dataset.maxWords) || Infinity;
  const out = document.getElementById(ta.getAttribute("aria-describedby"));
  const update = () => {
    const n = countWords(ta.value);
    const ok = n >= min && n <= max;
    if (out) {
      out.textContent = `${n} / ${max === Infinity ? min : max} words`;
      out.classList.toggle("is-met", ok);
    }
    ta.setCustomValidity(ok ? "" : n < min
      ? `Please write at least ${min} words (${n} so far).`
      : `Please keep it to ${max} words or fewer (${n} so far).`);
  };
  ta.addEventListener("input", update);
  ta.form && ta.form.addEventListener("reset", () => setTimeout(update));
  update();
});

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
