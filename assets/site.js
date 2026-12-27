// The showcase page. Everything it draws comes from assets/data/data.js, which holds real output of the system.
"use strict";

const D = window.SHOWCASE;
const $ = (id) => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
document.documentElement.classList.add("js");

function el(tag, props = {}, ...kids) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids);
  return node;
}

/** Bars of a waveform (values 0..1), mirrored around the middle. */
function wave(canvas, values, color, beats = []) {
  const { width, height } = canvas.getBoundingClientRect();
  if (!width) return;
  const scale = devicePixelRatio || 1;
  canvas.width = width * scale;
  canvas.height = height * scale;
  const c = canvas.getContext("2d");
  c.scale(scale, scale);
  const step = 4;
  const n = Math.floor(width / step);
  c.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const from = Math.floor((i / n) * values.length);
    const to = Math.max(from + 1, Math.floor(((i + 1) / n) * values.length));
    const h = Math.max(1.5, Math.max(...values.slice(from, to)) * height * .86);
    c.fillRect(i * step, (height - h) / 2, step - 1.5, h);
  }
  c.fillStyle = css("--amber");
  for (const b of beats) c.fillRect(b * width - 1, 0, 2, height);
}

/** Sets each headline line to the exact width of its column. */
function fit() {
  if (document.documentElement.classList.contains("stretching")) return;
  const small = matchMedia("(max-width: 860px)").matches;
  const lines = [...document.querySelectorAll(".stretch span")];
  for (const line of lines) {
    const box = line.closest(".clip");
    const style = getComputedStyle(box);
    let room = box.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    if (box.id === "hero" && line.className === "tall" && !small) room -= $("phone").offsetWidth + parseFloat(style.columnGap);
    const range = document.createRange();
    range.selectNodeContents(line);
    const now = parseFloat(getComputedStyle(line).fontSize);
    line.style.fontSize = `${(now * room * .995) / range.getBoundingClientRect().width}px`;
  }
}

// ---------- hero: the pieces that are kept leave the footage and become the clip ----------

function hero() {
  const { footage, reel } = D;
  const video = $("heroVideo");
  const at = (s) => `${(s / footage.duration) * 100}%`;
  for (let i = 0; i < footage.frames; i++) {
    const f = el("i");
    f.style.backgroundImage = `url(assets/img/frames/${i}.jpg)`;
    $("frames").append(f);
  }
  const drawWave = () => wave($("stripWave"), footage.voice, "#5d6b87");
  drawWave();
  addEventListener("resize", drawWave);

  // what is thrown away, dimmed
  const keep = reel.segments.filter((s) => s.type === "cut");
  const kept = [...keep].sort((a, b) => a.from - b.from);
  let last = 0;
  const dims = [];
  for (const s of [...kept, { from: footage.duration, to: footage.duration }]) {
    if (s.from > last) {
      const d = el("div");
      d.style.left = at(last);
      d.style.width = at(s.from - last);
      dims.push(d);
    }
    last = s.to;
  }
  $("dims").append(...dims);
  const boxes = keep.map((s) => {
    const b = el("span", { className: "strip-keep" });
    b.style.left = at(s.from);
    b.style.width = at(s.to - s.from);
    return b;
  });
  $("dims").append(...boxes);

  const play = () => video.play().catch(() => {});
  const see = new IntersectionObserver(([e]) => (e.isIntersecting && !calm ? play() : video.pause()));
  if (calm) {
    $("stripHead").hidden = true;
    video.controls = true;
    return;
  }

  const phone = $("phone");
  const head = $("stripHead");
  dims.concat(boxes).forEach((n) => { n.style.opacity = 0; });
  phone.style.opacity = 0;
  const SWEEP = 1500;
  (async () => {
    await Promise.race([document.fonts.ready, wait(1200)]);
    // the headline stretches the way the footage does
    fit();
    document.documentElement.classList.add("stretching");
    setTimeout(() => { document.documentElement.classList.remove("stretching"); fit(); }, 950);
    document.querySelector(".hero .wide").animate([{ fontStretch: "88%" }, { fontStretch: "150%" }], { duration: 900, easing: "cubic-bezier(.2,0,0,1)" });
    document.querySelector(".hero .tall").animate([{ fontStretch: "88%", opacity: .0 }, { fontStretch: "50%", opacity: 1 }], { duration: 900, easing: "cubic-bezier(.2,0,0,1)" });
    head.animate([{ left: "0%" }, { left: "100%" }], { duration: SWEEP, easing: "linear", fill: "forwards" });
    keep.forEach((s, i) => setTimeout(() => { boxes[i].style.opacity = 1; }, (s.from / footage.duration) * SWEEP));
    await wait(SWEEP);
    head.style.opacity = 0;
    dims.forEach((d) => { d.style.opacity = 1; });
    await wait(260);
    const to = phone.getBoundingClientRect();
    const flights = boxes.map((b, i) => {
      const r = b.getBoundingClientRect();
      const f = el("div", { className: "flyer" });
      Object.assign(f.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`,
        backgroundImage: `url(assets/img/frames/${Math.floor(((keep[i].from + 1) / footage.duration) * footage.frames)}.jpg)` });
      document.body.append(f);
      const h = to.height / boxes.length;
      return f.animate([{ left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` },
        { left: `${to.left}px`, top: `${to.top + h * i}px`, width: `${to.width}px`, height: `${h}px` }],
      { duration: 760, delay: i * 110, easing: "cubic-bezier(.2,0,0,1)", fill: "both" }).finished.then(() => f);
    });
    const flyers = await Promise.all(flights);
    phone.style.opacity = 1;
    see.observe(phone);
    flyers.forEach((f) => f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: "ease-out", fill: "forwards" }).finished.then(() => f.remove()));
  })();
}

// ---------- the bench: a real render and the plan behind it ----------

function bench() {
  const { reel } = D;
  const video = $("reelVideo");
  const pct = (t) => `${(t / reel.duration) * 100}%`;
  for (const s of reel.segments) {
    const b = el("div", { className: `block${s.type === "freeze" ? " freeze" : ""}`, textContent: s.label });
    b.style.left = pct(s.start);
    b.style.width = pct(s.end - s.start);
    $("tPicture").append(b);
  }
  const words = reel.words.map((w) => {
    const n = el("span", { className: "word", textContent: w.text });
    n.style.left = pct(w.start);
    n.style.width = `calc(${pct(w.end - w.start)} - 1px)`;
    $("tWords").append(n);
    return n;
  });
  const marks = reel.notes.map((m) => {
    const n = el("span", { className: `mark ${m.by}` });
    n.style.left = pct(m.at);
    $("tMarks").append(n);
    return n;
  });
  const waves = () => {
    wave($("tVoice"), reel.voice, css("--blue"));
    wave($("tMusic"), reel.music, css("--violet"), reel.drops.map((d) => d / reel.duration));
  };
  waves();
  addEventListener("resize", waves);

  let shown = -1;
  function paint(t) {
    const label = parseFloat(getComputedStyle($("lanes")).getPropertyValue("--label")) || 0;
    $("playhead").style.left = `calc(${label}px + (100% - ${label}px) * ${t / reel.duration})`;
    $("scrub").value = (t / reel.duration) * 100;
    $("scrub").setAttribute("aria-valuetext", `${t.toFixed(1)} seconds`);
    $("clock").textContent = `0:${t.toFixed(1).padStart(4, "0")}`;
    words.forEach((n, i) => n.classList.toggle("on", t >= reel.words[i].start && t < reel.words[i].end));
    let k = 0;
    reel.notes.forEach((m, i) => { if (m.at <= t + .05) k = i; });
    if (k !== shown) {
      shown = k;
      const m = reel.notes[k];
      marks.forEach((n, i) => n.classList.toggle("on", i === k));
      $("nowWho").textContent = m.by === "agent" ? "A choice, left to the agents" : "A guarantee, handled by code";
      $("nowWho").className = `now-who ${m.by}`;
      $("nowText").textContent = m.text;
    }
  }
  const tick = () => {
    paint(video.currentTime);
    if (!video.paused) requestAnimationFrame(tick);
  };
  const button = $("play");
  button.onclick = () => (video.paused ? video.play() : video.pause());
  video.onplay = () => { button.textContent = "Pause"; tick(); };
  video.onpause = () => { button.textContent = "Play"; };
  video.onseeked = () => paint(video.currentTime);
  video.muted = true;
  $("mute").onclick = () => {
    video.muted = !video.muted;
    $("mute").textContent = video.muted ? "Sound on" : "Sound off";
  };
  $("scrub").oninput = (e) => {
    const t = Math.min(reel.duration - .05, (e.target.value / 100) * reel.duration);
    video.pause();
    video.currentTime = t;
    paint(t);
  };
  new IntersectionObserver(([e]) => { if (!e.isIntersecting) video.pause(); }).observe(video);
  paint(0);
}

function plan() {
  const text = JSON.stringify(D.plan, null, 2)
    .replace(/\[\s+([^[\]{}]*?)\s+\]/g, (_, x) => `[${x.replace(/\s+/g, " ")}]`)
    .replace(/\{\s+([^[\]{}]{0,110}?)\s+\}/g, (_, x) => `{ ${x.replace(/\s+/g, " ")} }`);
  const re = /("(?:\\.|[^"])*")(\s*:)?|(-?\d+(?:\.\d+)?|true|false|null)/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    $("planCode").append(text.slice(last, m.index));
    $("planCode").append(el("span", { className: m[2] ? "k" : m[1] ? "s" : "n", textContent: m[1] || m[3] }), m[2] || "");
    last = m.index + m[0].length;
  }
  $("planCode").append(text.slice(last));
}

// ---------- the wall of checks fills as you scroll ----------

function checks() {
  const spans = D.checks.map((c, i) => el("span", {}, c, i < D.checks.length - 1 ? el("i", { textContent: " / " }) : ""));
  $("wall").append(...spans);
  const small = matchMedia("(max-width: 860px)");
  const count = $("checkCount");
  const section = $("checks");
  const all = () => { spans.forEach((s) => s.classList.add("on")); count.textContent = spans.length; };
  function onScroll() {
    if (calm || small.matches) return all();
    const r = section.getBoundingClientRect();
    const run = r.height - innerHeight;
    const n = Math.round(Math.min(1, Math.max(0, (-r.top + innerHeight * .25) / (run * .92))) * spans.length);
    spans.forEach((s, i) => s.classList.toggle("on", i < n));
    count.textContent = n;
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();
}

// ---------- dashboard ----------

function desk() {
  const tabs = D.screens.map((s, i) => el("button", { type: "button", role: "tab", id: `tab-${s.id}`, textContent: s.name,
    onclick: () => pick(i), onkeydown: (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d) { const k = (i + d + D.screens.length) % D.screens.length; pick(k); tabs[k].focus(); }
    } }));
  $("tabs").append(...tabs);
  function pick(i) {
    const s = D.screens[i];
    tabs.forEach((t, k) => { t.setAttribute("aria-selected", String(k === i)); t.tabIndex = k === i ? 0 : -1; });
    $("shot").src = `assets/img/panel-${s.id}.webp`;
    $("shot").alt = `${s.name} screen of the dashboard`;
    $("shotText").textContent = s.text;
  }
  pick(0);
}

// ---------- results ----------

const NS = "http://www.w3.org/2000/svg";
const svg = (tag, attrs) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
};
const number = (n) => n.toLocaleString("en-US");
const day = (iso, opts = { day: "numeric", month: "short" }) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { timeZone: "UTC", ...opts });

function results() {
  const v = D.views;
  const box = $("chart");
  const tip = el("div", { className: "tip" });
  let at = v.length - 1;
  let geo = null;
  function draw() {
    box.querySelector("svg")?.remove();
    tip.style.opacity = 0;
    tip.style.left = 0;
    const w = box.clientWidth;
    const h = box.clientHeight;
    const pad = { l: 0, r: 0, t: 18, b: 30 };
    const max = 4500000;
    const x = (i) => pad.l + (i / (v.length - 1)) * (w - pad.l - pad.r);
    const y = (n) => pad.t + (1 - n / max) * (h - pad.t - pad.b);
    const s = svg("svg", { viewBox: `0 0 ${w} ${h}`, "aria-hidden": "true" });
    for (const g of [1, 2, 3, 4]) {
      s.append(svg("line", { x1: 0, x2: w, y1: y(g * 1e6), y2: y(g * 1e6), stroke: "#14080a", "stroke-opacity": .18 }));
      const t = svg("text", { x: 0, y: y(g * 1e6) - 6 });
      t.textContent = `${g} million`;
      s.append(t);
    }
    const line = v.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(d[1]).toFixed(1)}`).join("");
    s.append(svg("path", { d: `${line}L${x(v.length - 1)} ${y(0)}L0 ${y(0)}Z`, fill: "#14080a", "fill-opacity": .13 }));
    s.append(svg("path", { d: line, fill: "none", stroke: "#14080a", "stroke-width": 3, "stroke-linejoin": "round" }));
    s.append(svg("line", { x1: 0, x2: w, y1: y(0), y2: y(0), stroke: "#14080a", "stroke-width": 1.5 }));
    const every = w < 620 ? 14 : 7;
    v.forEach((d, i) => {
      if (i % every) return;
      const t = svg("text", { x: x(i), y: h - 8, "text-anchor": i ? "middle" : "start" });
      t.textContent = day(d[0]);
      s.append(t);
    });
    const cross = svg("line", { y1: pad.t, y2: y(0), stroke: "#14080a", "stroke-width": 1.5, opacity: 0 });
    const dot = svg("circle", { r: 6, fill: "#14080a", stroke: "#ff7d52", "stroke-width": 2, opacity: 0 });
    s.append(cross, dot);
    box.append(s, tip);
    geo = { x, y, w, cross, dot };
  }
  function show(i) {
    at = Math.min(v.length - 1, Math.max(0, i));
    const d = v[at];
    const px = geo.x(at);
    geo.cross.setAttribute("x1", px); geo.cross.setAttribute("x2", px); geo.cross.setAttribute("opacity", .5);
    geo.dot.setAttribute("cx", px); geo.dot.setAttribute("cy", geo.y(d[1])); geo.dot.setAttribute("opacity", 1);
    tip.replaceChildren(el("b", { textContent: number(d[1]) }), `${day(d[0], { day: "numeric", month: "long" })}, ${number(d[2])} posts`);
    tip.style.opacity = 1;
    const left = px + tip.offsetWidth + 20 > geo.w ? px - tip.offsetWidth - 14 : px + 14;
    tip.style.left = `${Math.max(0, left)}px`;
    tip.style.top = `${Math.max(0, geo.y(d[1]) - tip.offsetHeight - 12)}px`;
  }
  const hide = () => { tip.style.opacity = 0; geo.cross.setAttribute("opacity", 0); geo.dot.setAttribute("opacity", 0); };
  draw();
  addEventListener("resize", draw);
  box.onpointermove = (e) => show(Math.round(((e.clientX - box.getBoundingClientRect().left) / geo.w) * (v.length - 1)));
  box.onpointerleave = hide;
  box.onfocus = () => show(at);
  box.onblur = hide;
  box.onkeydown = (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) { e.preventDefault(); show(at + d); }
  };
  document.querySelector("#chartTable tbody").append(...v.map((d) => el("tr", {},
    el("td", { textContent: day(d[0]) }), el("td", { textContent: number(d[1]) }), el("td", { textContent: number(d[2]) }))));
  $("best").append(...D.best.map((b) => {
    const li = el("li", {}, el("span", { textContent: b.network }), el("b", { textContent: number(b.views) }));
    li.style.setProperty("--w", `${(b.views / D.best[0].views) * 100}%`);
    return li;
  }));
}

function built() {
  const per = new Map(D.commits);
  const max = Math.max(...per.values());
  const box = $("days");
  for (let t = Date.UTC(2026, 10, 12); t <= Date.UTC(2026, 11, 27); t += 864e5) {
    const iso = new Date(t).toISOString().slice(0, 10);
    const n = per.get(iso) || 0;
    const bar = el("i", { title: `${day(iso)}: ${n} commit${n === 1 ? "" : "s"}` });
    bar.style.height = `${(n / max) * 100}%`;
    box.append(bar);
  }
  box.after(el("div", { className: "days-x" }, el("span", { textContent: "12 Nov" }), el("span", { textContent: "27 Dec" })));
}

fit();
document.fonts.ready.then(fit);
addEventListener("resize", fit);
[hero, bench, plan, checks, desk, results, built].forEach((f) => f());
