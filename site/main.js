/* FBL//OS: Fahim Bin Lokman's portfolio. No framework, no build step.
   The Arcade reads apps/apps.json, which Jarvis (Sentry) rewrites and pushes whenever an app is finished;
   everything else on the page is edited right here in the data block below. */
"use strict";

// ------------------------------------------------------------------ data (edit freely)
const ROLES = ["Senior Cloud & AI Engineer", "Solutions Architect", "LLM · RAG · Vector search", "Kubernetes wrangler (CKA)",
  "Builder of autonomous agents", "MLOps on AWS & OpenStack"];
const ATTRIBUTES = [["AI / ML & LLMs", 95], ["Cloud architecture", 93], ["Kubernetes & DevOps", 92], ["Full-stack engineering", 90], ["MLOps", 88]];
const QUESTS = [
  { when: "Aug 2024 – now", title: "Senior Cloud & AI Engineer", org: "Cyber Core Technology", now: true,
    text: "Lead delivery of AI solutions: architecting RAG-based systems, running MLOps workflows and optimising cloud infrastructure on AWS and OpenStack." },
  { when: "Side quest · ongoing", title: "Creator of Sentry", org: "Personal R&D", now: true,
    text: "An autonomous build agent on my own AI hardware: it researches ideas, plans, codes, tests, reviews and publishes apps by itself. See the Arcade." },
  { when: "Jan 2021 – Nov 2024", title: "Full-stack Developer", org: "The Cloud · Food Ecosystem",
    text: "Built scalable web applications on MERN and PHP stacks, engineered backend services and integrated data visualisation dashboards." },
  { when: "Earlier", title: "PHP Developer · PHP Web Developer", org: "The Cloud · NatWeb Solutions",
    text: "Production web development across commerce and business platforms." },
  { when: "Earlier", title: "CEO & Lead Developer", org: "Wismit IT", text: "Founded and led a software studio: clients, delivery and code." },
  { when: "2015 – 2016", title: "MSc Computer Science", org: "University of South Wales", text: "Master of Science in Computer Science." },
];
const TREE = [
  { name: "AI / ML", icon: "🧠", color: "#3ef0ff", nodes: ["Generative AI", "LLMs", "RAG", "Vector search", "Vector databases", "Autonomous agents", "Model serving"] },
  { name: "Cloud", icon: "☁️", color: "#9a7bff", nodes: ["AWS", "OpenStack", "Kubernetes", "Serverless", "Docker", "Reference architectures", "Cost optimisation"] },
  { name: "DevOps & MLOps", icon: "⚙️", color: "#b6ff3e", nodes: ["CI/CD", "Model registry", "Observability", "Git", "Infrastructure as code", "Security"] },
  { name: "Full-stack", icon: "⌨️", color: "#ff3ecf", nodes: ["TypeScript", "React.js", "Node.js", "PHP Laravel", "Django", "Flask"] },
  { name: "Languages", icon: "🔣", color: "#ffc24a", nodes: ["Python", "JavaScript", "TypeScript", "PHP", "SQL"] },
  { name: "Data", icon: "🗄️", color: "#4dd8a7", nodes: ["MySQL", "MariaDB", "AWS RDS", "Vector databases", "Dashboards"] },
];
const MISSIONS = [
  { title: "Semantic Similarity", img: "assets/projects/semantic-similarity.jpg", meta: "Jan 2023 · AI / NLP",
    text: "Upload two documents and get a meaning-based similarity score, not just matching words." },
  { title: "Cloud Dashboard", img: "assets/projects/cloud-dashboard.jpg", meta: "Aug 2021 · Full stack",
    text: "Multi-vendor operations dashboard: live order tickets, dispatch and pickup status in one screen." },
  { title: "800getfood", img: "assets/projects/800getfood.jpg", meta: "Feb 2020 · Full stack",
    text: "Food ordering platform with restaurant discovery and a rider app for deliveries." },
  { title: "Tasker App", img: "assets/projects/tasker.jpg", meta: "Jun 2019 · Full stack",
    text: "On-demand services marketplace: pick a category, from cleaning to repairs, and book a tasker." },
  { title: "Cloud Storage Platform", img: "assets/projects/cloud-storage.jpg", meta: "UI / UX design",
    text: "Product and interface design for a cloud storage platform." },
];
const ACHIEVEMENTS = [
  ["boot", "🕹️", "Press Start", "Booted FBL//OS"],
  ["explorer", "🧭", "Explorer", "Visited every level"],
  ["collector", "💾", "Collector", "Opened 3 cartridges in the Arcade"],
  ["hunter", "🐛", "Exterminator", "Scored 15+ in Bug Hunt"],
  ["core", "⚛️", "Core Overload", "Pulsed the neural core 10 times"],
  ["handshake", "🤝", "Handshake", "Copied the email address"],
  ["cv", "📄", "Recruiter Mode", "Downloaded the CV"],
  ["konami", "🌈", "Cheat Code", "↑ ↑ ↓ ↓ ← → ← → B A"],
];
const KINDS = { game: ["Games", "#ff3ecf"], plugin: ["Plugins", "#3ef0ff"], tool: ["Desktop tools", "#ffc24a"], web: ["Web apps", "#b6ff3e"] };

// ------------------------------------------------------------------ helpers
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(pointer: fine)").matches;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const store = {
  get(k, d) { try { const v = localStorage.getItem("fbl:" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("fbl:" + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
};
const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const fmtDate = (iso) => iso ? new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "";
const mouse = { x: innerWidth / 2, y: innerHeight / 2, nx: 0, ny: 0 };
addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.nx = e.clientX / innerWidth - .5; mouse.ny = e.clientY / innerHeight - .5; }, { passive: true });

// ------------------------------------------------------------------ sound (off until asked)
const SFX = (() => {
  let ctx = null, on = store.get("sfx", false);
  const btn = $("#sfx");
  const paint = () => { btn.textContent = on ? "🔊" : "🔇"; btn.setAttribute("aria-pressed", on); };
  function tone(f, d = .06, type = "square", vol = .03, delay = 0) {
    if (!on) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + delay;
      o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + d + .02);
    } catch (e) { /* no audio */ }
  }
  btn.addEventListener("click", () => { on = !on; store.set("sfx", on); paint(); tone(660, .08); });
  paint();
  return {
    tick: () => tone(1400, .02, "square", .012), blip: () => tone(880, .06),
    win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .12, "triangle", .04, i * .08)),
    squash: () => { tone(180, .08, "sawtooth", .04); tone(90, .1, "square", .03, .03); },
  };
})();
document.addEventListener("pointerover", (e) => { if (e.target.closest("[data-sfx], .cart, #filters button")) SFX.tick(); });
document.addEventListener("click", (e) => { if (e.target.closest("[data-sfx], .cart, #filters button")) SFX.blip(); });

// ------------------------------------------------------------------ toasts + achievements
function toast(html, plain = false) {
  const t = document.createElement("div"); t.className = "toast" + (plain ? " plain" : ""); t.innerHTML = html;
  $("#toasts").appendChild(t);
  setTimeout(() => { t.classList.add("out"); setTimeout(() => t.remove(), 400); }, 3600);
}
const Trophies = (() => {
  const got = new Set(store.get("trophies", []));
  const paint = () => {
    $("#trophy-count").textContent = `${got.size}/${ACHIEVEMENTS.length}`;
    $("#trophy-list").innerHTML = ACHIEVEMENTS.map(([id, ico, name, how]) =>
      `<li class="${got.has(id) ? "" : "locked"}"><span class="ico">${ico}</span><div><b>${esc(name)}</b><small>${got.has(id) ? esc(how) : "Locked · " + esc(how)}</small></div></li>`).join("");
  };
  function unlock(id) {
    if (got.has(id)) return;
    const a = ACHIEVEMENTS.find((x) => x[0] === id); if (!a) return;
    got.add(id); store.set("trophies", [...got]); paint(); SFX.win();
    toast(`<span class="ico">${a[1]}</span><div><small>ACHIEVEMENT UNLOCKED</small><b>${esc(a[2])}</b></div>`);
  }
  $("#trophies").addEventListener("click", () => openModal($("#trophy-panel")));
  paint();
  return { unlock };
})();

// ------------------------------------------------------------------ modals
function openModal(m) { m.hidden = false; document.body.style.overflow = "hidden"; }
function closeModal(m) { m.hidden = true; if ($$(".modal").every((x) => x.hidden)) document.body.style.overflow = ""; }
$$(".modal").forEach((m) => {
  m.addEventListener("click", (e) => { if (e.target === m || e.target.closest(".close")) closeModal(m); });
});
addEventListener("keydown", (e) => { if (e.key === "Escape") $$(".modal").forEach((m) => !m.hidden && closeModal(m)); });

// ------------------------------------------------------------------ boot sequence
(function boot() {
  const el = $("#boot"), log = $("#boot-log"), bar = $(".boot-bar i");
  const lines = ["FBL//OS v5.0 · cold boot", "mounting /cloud ........ AWS · OpenStack · Kubernetes", "loading neural modules . LLM · RAG · vector search",
    "waking autonomous agent  sentry ........ online", "syncing arcade feed ..... cartridges found", "calibrating holograms ...", "ALL SYSTEMS NOMINAL"];
  let done = false, i = 0;
  const finish = () => {
    if (done) return; done = true; el.classList.add("done"); store.set("booted", Date.now());
    setTimeout(() => el.remove(), 700); Trophies.unlock("boot"); glitch();
  };
  if (reduced || Date.now() - store.get("booted", 0) < 30 * 60 * 1000) { el.remove(); done = true; return; }   // once per visit
  const next = () => {
    if (done) return;
    if (i < lines.length) {
      log.innerHTML += (i === lines.length - 1 ? `<span class="ok">${lines[i]}</span>` : lines[i] + ' <span class="ok">[ok]</span>') + "\n";
      bar.style.width = ((i + 1) / lines.length * 100) + "%"; i++; SFX.tick(); setTimeout(next, 220 + Math.random() * 160);
    } else { const go = $("#boot-go"); go.hidden = false; go.focus(); setTimeout(finish, 2200); }
  };
  setTimeout(next, 300);
  el.addEventListener("click", finish);
  addEventListener("keydown", finish, { once: true });
})();

// ------------------------------------------------------------------ background: warp starfield + neon grid
const Space = (() => {
  const cv = $("#bg"), g = cv.getContext("2d");
  let W = 0, H = 0, dpr = 1, stars = [], speed = 1, boost = 0, hyper = 0, lastY = scrollY;
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(420, W * H / 4200));
    stars = Array.from({ length: n }, () => ({ x: (Math.random() - .5) * 2, y: (Math.random() - .5) * 2, z: Math.random(), h: Math.random() < .2 ? 320 : 186 }));
  }
  addEventListener("resize", size); size();
  addEventListener("scroll", () => { boost = Math.min(10, boost + Math.abs(scrollY - lastY) * .02); lastY = scrollY; }, { passive: true });
  function frame(t) {
    speed += ((1 + boost + hyper * 14) - speed) * .08; boost *= .92; hyper = Math.max(0, hyper - .004);
    g.fillStyle = hyper > 0 ? "rgba(5,6,15,.35)" : "#05060f"; g.fillRect(0, 0, W, H);
    // nebula glow
    const cx = W * (.5 + mouse.nx * .06), cy = H * (.45 + mouse.ny * .06);
    const neb = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * .7);
    neb.addColorStop(0, "rgba(60, 40, 140, .22)"); neb.addColorStop(.4, "rgba(20, 60, 120, .10)"); neb.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = neb; g.fillRect(0, 0, W, H);
    // stars
    for (const s of stars) {
      const pz = s.z; s.z -= .0016 * speed; if (s.z <= .02) { s.z = 1; s.x = (Math.random() - .5) * 2; s.y = (Math.random() - .5) * 2; continue; }
      const k = 1 / s.z, px = cx + s.x * W * .5 * k * .5, py = cy + s.y * H * .5 * k * .5;
      if (px < 0 || px > W || py < 0 || py > H) { s.z = 1; continue; }
      const k0 = 1 / pz, ox = cx + s.x * W * .5 * k0 * .5, oy = cy + s.y * H * .5 * k0 * .5;
      const a = Math.min(1, (1 - s.z) * 1.4);
      g.strokeStyle = `hsla(${hyper > 0 ? (t / 6 + s.x * 200) % 360 : s.h}, 100%, ${70 + 20 * a}%, ${a})`;
      g.lineWidth = Math.max(.6, (1 - s.z) * 2.4); g.beginPath(); g.moveTo(ox, oy); g.lineTo(px, py); g.stroke();
    }
    // synthwave floor
    const hz = H * .72, off = (t * .00006 * speed * 10) % 1;
    const floor = g.createLinearGradient(0, hz, 0, H); floor.addColorStop(0, "rgba(255,62,207,0)"); floor.addColorStop(1, "rgba(255,62,207,.10)");
    g.fillStyle = floor; g.fillRect(0, hz, W, H - hz);
    g.lineWidth = 1;
    for (let i = 0; i < 14; i++) {
      const p = Math.pow((i + off) / 14, 2.2), y = hz + p * (H - hz);
      g.strokeStyle = `rgba(255, 62, 207, ${.05 + p * .25})`; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
    }
    for (let i = -16; i <= 16; i++) {
      g.strokeStyle = "rgba(62, 240, 255, .10)"; g.beginPath(); g.moveTo(cx + i * 24, hz); g.lineTo(cx + i * W * .14, H); g.stroke();
    }
    if (!reduced) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return { hyperdrive() { hyper = 1; } };
})();

// ------------------------------------------------------------------ hero: neural core (wireframe icosphere)
(function core() {
  const cv = $("#core"), g = cv.getContext("2d");
  const t0 = (1 + Math.sqrt(5)) / 2;
  let V = [[-1, t0, 0], [1, t0, 0], [-1, -t0, 0], [1, -t0, 0], [0, -1, t0], [0, 1, t0], [0, -1, -t0], [0, 1, -t0], [t0, 0, -1], [t0, 0, 1], [-t0, 0, -1], [-t0, 0, 1]];
  let F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
  V = V.map(norm);
  { // subdivide once -> 42 vertices
    const cache = {}, mid = (a, b) => { const k = a < b ? a + "_" + b : b + "_" + a; if (cache[k] == null) { V.push(norm(V[a].map((x, i) => (x + V[b][i]) / 2))); cache[k] = V.length - 1; } return cache[k]; };
    F = F.flatMap(([a, b, c]) => { const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); return [[a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]]; });
  }
  const E = new Set(); F.forEach(([a, b, c]) => [[a, b], [b, c], [c, a]].forEach(([x, y]) => E.add(x < y ? x + "," + y : y + "," + x)));
  const edges = [...E].map((s) => s.split(",").map(Number));
  const amp = V.map(() => 0);
  let rx = .4, ry = 0, vx = 0, vy = .004, drag = null, pulses = [], clicks = 0, W = 0, dpr = 1, visible = true;
  const orbit = Array.from({ length: 70 }, () => ({ a: Math.random() * 6.28, r: 1.25 + Math.random() * .5, s: .002 + Math.random() * .006, y: (Math.random() - .5) * .9 }));
  function size() { dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; cv.width = cv.height = W * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); }
  new ResizeObserver(size).observe(cv); size();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(cv);
  cv.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved += Math.abs(dx) + Math.abs(dy);
    vy = dx * .0015; vx = dy * .0015; drag.x = e.clientX; drag.y = e.clientY;
  });
  cv.addEventListener("pointerup", () => {
    if (drag && drag.moved < 6) {
      pulses.push({ r: 0, a: 1 }); V.forEach((_, i) => { amp[i] = .18 + Math.random() * .2; }); vy += .03; SFX.squash();
      if (++clicks >= 10) Trophies.unlock("core");
    }
    drag = null;
  });
  function rot([x, y, z]) {
    const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
    const x1 = x * cy + z * sy, z1 = -x * sy + z * cy; const y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
    return [x1, y1, z2];
  }
  function frame(t) {
    requestAnimationFrame(frame);
    if (!visible || !W) return;
    if (!drag) { vy += ((.004 + mouse.nx * .01) - vy) * .02; vx += ((mouse.ny * .006) - vx) * .02; }
    ry += vy; rx += vx;
    const c = W / 2, R = W * .3;
    g.clearRect(0, 0, W, W);
    const glow = g.createRadialGradient(c, c, R * .1, c, c, R * 1.6);
    glow.addColorStop(0, "rgba(62,240,255,.20)"); glow.addColorStop(.5, "rgba(124,107,255,.08)"); glow.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = glow; g.fillRect(0, 0, W, W);
    const P = V.map((v, i) => {
      amp[i] *= .94; const wob = 1 + amp[i] + Math.sin(t * .002 + i) * .015;
      const [x, y, z] = rot(v.map((q) => q * wob)); const p = 2.6 / (2.6 + z);
      return [c + x * R * p, c + y * R * p, z];
    });
    g.lineWidth = 1;
    for (const [a, b] of edges) {
      const z = (P[a][2] + P[b][2]) / 2, al = .15 + (1 - (z + 1) / 2) * .6;
      g.strokeStyle = `rgba(62, 240, 255, ${al})`; g.beginPath(); g.moveTo(P[a][0], P[a][1]); g.lineTo(P[b][0], P[b][1]); g.stroke();
    }
    P.forEach(([x, y, z], i) => {
      const front = 1 - (z + 1) / 2, r = 1.5 + front * 2.5 + amp[i] * 10;
      g.fillStyle = i % 7 === 0 ? `rgba(255, 62, 207, ${.4 + front * .6})` : `rgba(230, 250, 255, ${.3 + front * .7})`;
      g.beginPath(); g.arc(x, y, r, 0, 6.29); g.fill();
    });
    for (const o of orbit) {
      o.a += o.s * (1 + Math.abs(vy) * 40);
      const [x, y, z] = rot([Math.cos(o.a) * o.r, o.y, Math.sin(o.a) * o.r]); const p = 2.6 / (2.6 + z);
      g.fillStyle = `rgba(182, 255, 62, ${.25 + (1 - (z + 1) / 2) * .6})`; g.fillRect(c + x * R * p, c + y * R * p, 2, 2);
    }
    pulses = pulses.filter((p) => p.a > .02);
    for (const p of pulses) { p.r += W * .012; p.a *= .94; g.strokeStyle = `rgba(255, 62, 207, ${p.a})`; g.lineWidth = 2; g.beginPath(); g.arc(c, c, R * .9 + p.r, 0, 6.29); g.stroke(); }
  }
  requestAnimationFrame(frame);
})();

// ------------------------------------------------------------------ hero: glitch + role typer
function glitch() { const h = $("h1.glitch"); h.classList.remove("glitching"); void h.offsetWidth; h.classList.add("glitching"); setTimeout(() => h.classList.remove("glitching"), 380); }
setInterval(() => { if (!reduced && Math.random() < .5) glitch(); }, 3800);
(function typer() {
  const el = $("#role"); let r = 0, i = 0, del = false;
  if (reduced) { el.textContent = ROLES[0]; return; }
  (function step() {
    const word = ROLES[r];
    i += del ? -1 : 1; el.textContent = word.slice(0, i);
    let wait = del ? 28 : 55 + Math.random() * 40;
    if (!del && i === word.length) { del = true; wait = 1600; } else if (del && i === 0) { del = false; r = (r + 1) % ROLES.length; wait = 300; }
    setTimeout(step, wait);
  })();
})();

// ------------------------------------------------------------------ HUD: levels, XP bar, reveals
(function hud() {
  const links = $$("#levels a"), visited = new Set();
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const id = e.target.id;
    links.forEach((a) => a.classList.toggle("active", a.dataset.level === id));
    if (!visited.has(id)) {
      visited.add(id); links.find((a) => a.dataset.level === id)?.classList.add("visited");
      if (visited.size === links.length) Trophies.unlock("explorer");
    }
  }), { rootMargin: "-45% 0px -50% 0px" });
  $$("section.level").forEach((s) => io.observe(s));
  const xp = $("#xp i"), label = $("#xp-label");
  const onScroll = () => {
    const p = Math.max(0, Math.min(1, scrollY / (document.documentElement.scrollHeight - innerHeight || 1)));
    xp.style.width = (p * 100) + "%"; label.textContent = p > .985 ? "MAX LEVEL" : `XP ${Math.round(p * 100)}%`;
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  $("#menu").addEventListener("click", () => $("#levels").classList.toggle("open"));
  links.forEach((a) => a.addEventListener("click", () => $("#levels").classList.remove("open")));
  const rv = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); rv.unobserve(e.target); } }), { threshold: .12 });
  window.reveal = (el) => rv.observe(el);
  $$(".reveal").forEach(reveal);
  $("#year").textContent = new Date().getFullYear();
})();

// ------------------------------------------------------------------ profile + skill tree + missions
(function profile() {
  $("#attributes").innerHTML = ATTRIBUTES.map(([n, v]) => `<div class="attr"><div class="attr-top"><span>${esc(n)}</span><span>${v}</span></div><div class="attr-bar"><i data-v="${v}"></i></div></div>`).join("");
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { $$("#attributes i").forEach((i) => { i.style.width = i.dataset.v + "%"; }); io.disconnect(); } }, { threshold: .3 });
  io.observe($("#attributes"));
  $("#quests").innerHTML = QUESTS.map((q) => `<li class="${q.now ? "now" : ""}"><div class="when">${esc(q.when)}</div><h4>${esc(q.title)}</h4>
    <div class="org">${esc(q.org)}</div><p>${esc(q.text)}</p></li>`).join("");
  $("#tree").innerHTML = TREE.map((b) => `<div class="branch reveal" style="--c:${b.color}"><h3><i>${b.icon}</i>${esc(b.name)}</h3>
    <div class="nodes">${b.nodes.map((n, i) => `<span class="node" style="--i:${i}">${esc(n)}</span>`).join("")}</div></div>`).join("");
  $("#mission-list").innerHTML = MISSIONS.map((m) => `<article class="mission reveal"><div class="shot"><img src="${m.img}" alt="${esc(m.title)} screenshot" loading="lazy"><span class="stamp">COMPLETE</span></div>
    <div class="body"><h3>${esc(m.title)}</h3><div class="meta">${esc(m.meta)}</div><p>${esc(m.text)}</p></div></article>`).join("");
  $$("#tree .reveal, #mission-list .reveal").forEach(reveal);
  $$('a[download]').forEach((a) => a.addEventListener("click", () => Trophies.unlock("cv")));
})();

// ------------------------------------------------------------------ the Arcade (apps/apps.json from Jarvis)
const Arcade = (() => {
  let apps = [], filter = "all", query = "", sort = "new", list = [], opened = new Set(store.get("opened", []));
  const grid = $("#cartridges");
  const colorOf = (a) => (KINDS[a.kind] || KINDS.web)[1];
  const initials = (name) => name.replace(/([a-z])([A-Z])/g, "$1 $2").split(/[\s_-]+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

  function procedural(app, w = 320, h = 200) {
    const wrap = document.createElement("div"); wrap.className = "proc";
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const g = cv.getContext("2d");
    const seed = hash(app.slug); let s = seed; const rnd = () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) >>> 0) % 1000) / 1000;
    const hue = seed % 360, col = colorOf(app);
    const bg = g.createLinearGradient(0, 0, w, h); bg.addColorStop(0, `hsl(${hue}, 60%, 14%)`); bg.addColorStop(1, `hsl(${(hue + 60) % 360}, 70%, 8%)`);
    g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = col; g.fillStyle = col;
    if (app.kind === "game") { for (let i = 0; i < 70; i++) { g.globalAlpha = rnd() * .5; const z = 8 + Math.floor(rnd() * 3) * 8; g.fillRect(Math.floor(rnd() * w / 8) * 8, Math.floor(rnd() * h / 8) * 8, z, z); } }
    else if (app.kind === "plugin") { g.lineWidth = 1.5; for (let i = 0; i < 16; i++) { g.globalAlpha = .2 + rnd() * .4; let x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { if (rnd() < .5) x += (rnd() - .5) * 120; else y += (rnd() - .5) * 80; g.lineTo(x, y); } g.stroke(); g.beginPath(); g.arc(x, y, 3, 0, 6.29); g.fill(); } }
    else { g.lineWidth = 1; for (let i = 1; i < 12; i++) { g.globalAlpha = .35 - i * .025; g.beginPath(); g.arc(w * (.3 + rnd() * .4), h * .5, i * 16, 0, 6.29); g.stroke(); } }
    g.globalAlpha = 1;
    wrap.append(cv); const t = document.createElement("span"); t.textContent = initials(app.name); wrap.append(t);
    wrap.style.setProperty("--kc", col);
    return wrap;
  }

  function card(app, i) {
    const b = document.createElement("button"); b.className = "cart"; b.style.setProperty("--kc", colorOf(app)); b.style.setProperty("--i", Math.min(i, 12));
    const fresh = app.finished && Date.now() - Date.parse(app.finished) < 7 * 864e5;
    const desk = (app.images || []).find((x) => x.view === "desktop") || (app.images || [])[0];
    b.innerHTML = `<div class="glare"></div><div class="cover">${desk ? `<img src="${esc(desk.src)}" alt="" loading="lazy">` : ""}</div>
      <div class="chips"><span><span class="kind">${esc(app.kindName || app.kind)}</span>${fresh ? ` <span class="score newbadge">NEW</span>` : ""}</span>${app.score ? `<span class="score">★ ${esc(app.score)}/10</span>` : ""}</div>
      <div class="body"><h3>${esc(app.name)}</h3><p>${esc(app.pitch)}</p><div class="foot"><span>${esc(fmtDate(app.finished))}</span><span class="play">▶ INSERT</span></div></div>`;
    if (!desk) b.querySelector(".cover").append(procedural(app));
    b.setAttribute("aria-label", `${app.name}: ${app.kindName}. Open details`);
    b.addEventListener("click", () => show(app));
    if (finePointer && !reduced) {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        b.style.transform = `rotateY(${(px - .5) * 14}deg) rotateX(${(.5 - py) * 12}deg) translateZ(10px)`;
        b.style.setProperty("--gx", px * 100 + "%"); b.style.setProperty("--gy", py * 100 + "%");
      });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    }
    return b;
  }

  function render() {
    const q = query.trim().toLowerCase();
    list = apps.filter((a) => (filter === "all" || a.kind === filter) && (!q || (a.name + " " + a.pitch + " " + (a.tags || []).join(" ")).toLowerCase().includes(q)));
    list.sort(sort === "score" ? (a, b) => (b.score || 0) - (a.score || 0) : sort === "name" ? (a, b) => a.name.localeCompare(b.name) : (a, b) => (b.finished || "").localeCompare(a.finished || ""));
    grid.replaceChildren(...(list.length ? list.map(card) : [Object.assign(document.createElement("div"), { className: "empty", textContent: "No cartridges match. Try another filter." })]));
  }

  function filters() {
    const counts = apps.reduce((m, a) => (m[a.kind] = (m[a.kind] || 0) + 1, m), {});
    const opts = [["all", "All", apps.length], ...Object.entries(KINDS).filter(([k]) => counts[k]).map(([k, [n]]) => [k, n, counts[k]])];
    $("#filters").innerHTML = opts.map(([k, n, c]) => `<button role="tab" data-k="${k}" class="${k === filter ? "on" : ""}" aria-selected="${k === filter}">${esc(n)}<b>${c}</b></button>`).join("");
    $$("#filters button").forEach((b) => b.addEventListener("click", () => { filter = b.dataset.k; filters(); render(); }));
  }

  function show(app) {
    const m = $("#modal"), shots = $(".m-shots", m), thumbs = $(".m-thumbs", m), imgs = app.images || [];
    m.style.setProperty("--kc", colorOf(app));
    $(".m-kind", m).textContent = `${app.kindName || app.kind} · built by Sentry`;
    $("#m-title").textContent = app.name; $(".m-pitch", m).textContent = app.pitch;
    $(".m-meta", m).innerHTML = [app.score ? `<span class="good">★ ${esc(app.score)}/10 code review</span>` : "", app.finished ? `<span>🏁 ${esc(fmtDate(app.finished))}</span>` : "",
      ...(app.tags || []).map((t) => `<span>#${esc(t)}</span>`)].join("");
    $(".m-actions", m).innerHTML = app.repo ? `<a class="btn primary" href="${esc(app.repo)}" target="_blank" rel="noopener">⌥ View source on GitHub</a>`
      : `<span class="note">🔒 Source in a private repository · ask me for a demo</span>`;
    shots.replaceChildren(); thumbs.replaceChildren();
    if (!imgs.length) shots.append(procedural(app, 640, 400));
    imgs.forEach((im, i) => {
      const img = document.createElement("img"); img.src = im.src; img.alt = `${app.name} ${im.view} screenshot`; if (!i) img.classList.add("on"); shots.append(img);
      if (imgs.length > 1) {
        const t = document.createElement("button"); t.innerHTML = `<img src="${esc(im.src)}" alt="">`; t.title = im.view; if (!i) t.classList.add("on");
        t.addEventListener("click", () => { $$("img", shots).forEach((x, k) => x.classList.toggle("on", k === i)); $$("button", thumbs).forEach((x, k) => x.classList.toggle("on", k === i)); });
        thumbs.append(t);
      }
    });
    m.dataset.slug = app.slug; openModal(m);
    opened.add(app.slug); store.set("opened", [...opened]); if (opened.size >= 3) Trophies.unlock("collector");
  }
  addEventListener("keydown", (e) => {
    const m = $("#modal"); if (m.hidden || !["ArrowLeft", "ArrowRight"].includes(e.key) || !list.length) return;
    const i = list.findIndex((a) => a.slug === m.dataset.slug); show(list[(i + (e.key === "ArrowRight" ? 1 : -1) + list.length) % list.length]);
  });

  $("#search").addEventListener("input", (e) => { query = e.target.value; render(); });
  $("#sort").addEventListener("change", (e) => { sort = e.target.value; render(); });
  fetch("apps/apps.json", { cache: "no-cache" }).then((r) => r.json()).then((data) => {
    apps = (data.apps || []).filter((a) => a && a.name);
    $("#arcade-count").textContent = apps.length; $("#stat-apps").textContent = apps.length;
    $("#arcade-updated").textContent = data.updated ? "last drop " + fmtDate(data.updated) : "";
    filters(); render();
  }).catch(() => { grid.innerHTML = `<div class="empty">The Arcade feed is warming up. Check back in a minute.</div>`; });
  return { get apps() { return apps; } };
})();

// ------------------------------------------------------------------ comms
$$(".copy").forEach((b) => b.addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(b.dataset.copy); toast(`<span class="ico">📋</span><div><small>COPIED</small><b>${esc(b.dataset.copy)}</b></div>`, true); }
  catch (e) { location.href = "mailto:" + b.dataset.copy; }
  Trophies.unlock("handshake");
}));
// Netlify Forms delivers the message to my inbox; if forms aren't switched on yet, fall back to the visitor's email app.
const MY_EMAIL = "fahim.lokman@cyberc-tech.com";
$("#contact").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target, f = new FormData(form), button = $("button[type=submit]", form), status = $("#contact-status");
  button.disabled = true; button.textContent = "⟶ Transmitting…";
  try {
    const r = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(f).toString() });
    if (!r.ok) throw new Error("forms off");
    form.reset(); status.textContent = "✓ Message received. I'll get back to you soon.";
    toast(`<span class="ico">📡</span><div><small>TRANSMISSION COMPLETE</small><b>Message delivered</b></div>`, true); SFX.win();
  } catch (err) {
    const body = `${f.get("message")}\n\n— ${f.get("name")} (${f.get("email")})`;
    location.href = `mailto:${MY_EMAIL}?subject=${encodeURIComponent("Portfolio: message from " + f.get("name"))}&body=${encodeURIComponent(body)}`;
    status.textContent = "Your email app is opening with the message ready to send.";
  } finally { button.disabled = false; button.textContent = "⟶ Transmit"; }
});

// ------------------------------------------------------------------ custom cursor (mouse only)
(function cursor() {
  if (!finePointer || reduced) return;
  document.body.classList.add("has-cursor");
  const c = $("#cursor"), ring = $(".ring", c), dot = $(".dot", c); let rx = mouse.x, ry = mouse.y;
  (function loop() {
    rx += (mouse.x - rx) * .2; ry += (mouse.y - ry) * .2;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`; dot.style.transform = `translate(${mouse.x}px, ${mouse.y}px) translate(-50%, -50%)`;
    requestAnimationFrame(loop);
  })();
  document.addEventListener("pointerover", (e) => c.classList.toggle("hot", !!e.target.closest("a, button, input, select, textarea, .cart, #core")));
  addEventListener("pointerdown", () => c.classList.add("down")); addEventListener("pointerup", () => c.classList.remove("down"));
})();

// ------------------------------------------------------------------ Bug Hunt (30 s mini game)
const BugHunt = (() => {
  const root = $("#game"), cv = $("#game-canvas"), g = cv.getContext("2d"), msg = $("#g-msg");
  let W, H, bugs, parts, score, combo, lastHit, ends, state = "idle", raf = 0, spawnAt = 0;
  let best = store.get("bughunt", 0);
  const size = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; };
  function open() { root.hidden = false; document.body.style.overflow = "hidden"; size(); $("#g-best").textContent = best; ready(); }
  function close() { root.hidden = true; document.body.style.overflow = ""; cancelAnimationFrame(raf); state = "idle"; }
  function ready() {
    state = "ready"; bugs = []; parts = []; score = 0; combo = 1;
    msg.innerHTML = `<h2>BUG HUNT</h2><p>Squash the bugs before they ship to production.<br>Click / tap to start · combos multiply · 30 seconds</p>`;
    paint(0); hud(30);
  }
  function start() { state = "play"; ends = performance.now() + 30000; spawnAt = 0; msg.innerHTML = ""; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
  function over() {
    state = "over"; if (score > best) { best = score; store.set("bughunt", best); }
    if (score >= 15) Trophies.unlock("hunter");
    msg.innerHTML = `<h2>${score >= best && score ? "NEW HIGH SCORE" : "SHIPPED!"}</h2><p>Score ${score} · best ${best}<br>Click to play again · Esc to exit</p>`;
    $("#g-best").textContent = best;
  }
  function hud(left) { $("#g-score").textContent = score; $("#g-combo").textContent = "x" + combo; $("#g-time").textContent = Math.ceil(left); }
  function spawn(now) {
    const side = Math.floor(Math.random() * 4), sp = 1.2 + (30000 - (ends - now)) / 30000 * 2.6 + Math.random();
    const p = [[-30, Math.random() * H], [W + 30, Math.random() * H], [Math.random() * W, -30], [Math.random() * W, H + 30]][side];
    const tx = W * (.2 + Math.random() * .6), ty = H * (.2 + Math.random() * .6), a = Math.atan2(ty - p[1], tx - p[0]);
    bugs.push({ x: p[0], y: p[1], a, sp, r: 18 + Math.random() * 10, t: Math.random() * 6, gold: Math.random() < .08 });
  }
  function drawBug(b) {
    g.save(); g.translate(b.x, b.y); g.rotate(b.a + Math.PI / 2);
    const col = b.gold ? "#ffc24a" : "#ff3ecf";
    g.strokeStyle = col; g.lineWidth = 2; g.shadowColor = col; g.shadowBlur = 16;
    for (let i = -1; i <= 1; i++) for (const s of [-1, 1]) {
      const w = Math.sin(b.t * 12 + i) * 4; g.beginPath(); g.moveTo(s * b.r * .5, i * b.r * .45); g.lineTo(s * (b.r + 6), i * b.r * .6 + w); g.stroke();
    }
    g.fillStyle = "#0b0f22"; g.beginPath(); g.ellipse(0, 0, b.r * .62, b.r, 0, 0, 6.29); g.fill(); g.stroke();
    g.fillStyle = col; g.beginPath(); g.arc(0, -b.r * .85, b.r * .35, 0, 6.29); g.fill();
    g.fillStyle = "#3ef0ff"; g.font = `700 ${b.r * .7}px JetBrains Mono, monospace`; g.textAlign = "center"; g.textBaseline = "middle"; g.shadowBlur = 0;
    g.fillText(b.gold ? "$" : "{}", 0, b.r * .1);
    g.restore();
  }
  function paint(now) {
    g.clearRect(0, 0, W, H);
    g.strokeStyle = "rgba(62,240,255,.06)"; g.lineWidth = 1;
    for (let x = 0; x < W; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = 0; y < H; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    bugs.forEach(drawBug);
    parts = parts.filter((p) => p.l > 0);
    for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vx *= .95; p.vy *= .95; p.l -= .025; g.globalAlpha = Math.max(0, p.l); g.fillStyle = p.c; g.fillRect(p.x, p.y, 3, 3); if (p.text) { g.font = "700 18px Orbitron, sans-serif"; g.fillText(p.text, p.x, p.y); } }
    g.globalAlpha = 1;
  }
  function loop(now) {
    const left = (ends - now) / 1000;
    if (left <= 0) { hud(0); paint(now); over(); return; }
    if (now > spawnAt) { spawn(now); spawnAt = now + Math.max(260, 900 - (30 - left) * 22); }
    for (const b of bugs) { b.t += .016; b.a += Math.sin(b.t * 2) * .03; b.x += Math.cos(b.a) * b.sp; b.y += Math.sin(b.a) * b.sp; }
    bugs = bugs.filter((b) => b.x > -80 && b.x < W + 80 && b.y > -80 && b.y < H + 80);
    if (now - lastHit > 1400) combo = 1;
    paint(now); hud(left); raf = requestAnimationFrame(loop);
  }
  cv.addEventListener("pointerdown", (e) => {
    if (state === "ready" || state === "over") { if (state === "over") ready(); start(); return; }
    if (state !== "play") return;
    const hit = bugs.findIndex((b) => Math.hypot(b.x - e.clientX, b.y - e.clientY) < b.r + 12);
    if (hit < 0) { combo = 1; return; }
    const b = bugs.splice(hit, 1)[0], pts = (b.gold ? 5 : 1) * combo;
    score += pts; combo = Math.min(8, combo + 1); lastHit = performance.now(); SFX.squash();
    for (let i = 0; i < 26; i++) { const a = Math.random() * 6.29, s = 2 + Math.random() * 6; parts.push({ x: b.x, y: b.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 1, c: i % 2 ? "#ff3ecf" : "#3ef0ff" }); }
    parts.push({ x: b.x, y: b.y - 20, vx: 0, vy: -1, l: 1, c: "#b6ff3e", text: "+" + pts });
  });
  $("#play").addEventListener("click", open);
  $("#g-quit").addEventListener("click", close);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !root.hidden) close(); });
  addEventListener("resize", () => { if (!root.hidden) size(); });
  return { open };
})();

// ------------------------------------------------------------------ cheat code
(function konami() {
  const code = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"]; let at = 0;
  addEventListener("keydown", (e) => {
    at = (e.key.toLowerCase() === code[at].toLowerCase()) ? at + 1 : (e.key === code[0] ? 1 : 0);
    if (at === code.length) {
      at = 0; document.body.classList.add("hyper"); Space.hyperdrive(); Trophies.unlock("konami");
      toast(`<span class="ico">🚀</span><div><small>CHEAT ACTIVATED</small><b>HYPERDRIVE ENGAGED</b></div>`, true);
      setTimeout(() => document.body.classList.remove("hyper"), 9000);
    }
  });
})();
