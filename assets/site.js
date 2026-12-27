// The showcase page: the recording of the dashboard, the chart and the soft reveal.
"use strict";

// total measured views at the end of each day, from 13 November to 27 December 2026
const VIEWS = [190, 2497, 3225, 5475, 11642, 26986, 45545, 61398, 77027, 85250, 95347, 113785, 156712, 213807, 280994, 353754, 448682, 530600, 605625, 700036, 846138, 1125002, 1458997, 1637156, 1851640, 2071444, 2225605, 2334445, 2471724, 2697795, 3045116, 3499287, 3872335, 3982858, 4015638, 4048593, 4089190, 4131379, 4176016, 4293646, 4343957, 4367109, 4383734, 4391929, 4392725];

const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

function panel() {
  const video = document.getElementById("panel");
  const button = document.getElementById("pause");
  let stopped = calm;
  const paint = () => {
    button.textContent = stopped ? "Play" : "Pause";
    video.parentElement.classList.toggle("stopped", stopped);
  };
  // a browser may refuse to start on its own (low power mode); an interrupted start is not a refusal
  const play = () => video.play().catch((e) => {
    if (e.name !== "NotAllowedError") return;
    stopped = true;
    paint();
  });
  button.onclick = () => {
    stopped = !stopped;
    if (stopped) video.pause();
    else play();
    paint();
  };
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !stopped) play();
    else video.pause();
  }).observe(video);
  video.controls = false;
  button.hidden = false;
  paint();
}

function chart() {
  const svg = document.getElementById("chart");
  const NS = "http://www.w3.org/2000/svg";
  const add = (tag, attrs, text) => {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (text) n.textContent = text;
    svg.append(n);
  };
  const draw = () => {
    const { width: w, height: h } = svg.getBoundingClientRect();
    const x = (i) => (i / (VIEWS.length - 1)) * w;
    const y = (n) => h - 34 - (n / 4.6e6) * (h - 44);
    svg.replaceChildren();
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    for (const m of [1, 2, 3, 4]) {
      add("line", { x1: 0, x2: w, y1: y(m * 1e6), y2: y(m * 1e6), stroke: "#23262e" });
      add("text", { x: 0, y: y(m * 1e6) - 8 }, `${m} million`);
    }
    const line = VIEWS.map((n, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(n).toFixed(1)}`).join("");
    add("path", { d: `${line}L${w} ${y(0)}L0 ${y(0)}Z`, fill: "#ff7a59", opacity: .12 });
    add("path", { d: line, fill: "none", stroke: "#ff7a59", "stroke-width": 3, "stroke-linejoin": "round" });
    add("line", { x1: 0, x2: w, y1: y(0), y2: y(0), stroke: "#444a57" });
    add("text", { x: 0, y: h - 6 }, "13 Nov");
    add("text", { x: w, y: h - 6, "text-anchor": "end" }, "27 Dec");
  };
  draw();
  addEventListener("resize", draw);
}

function reveal() {
  if (calm) return;
  const see = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.remove("waiting");
    see.unobserve(e.target);
  }), { rootMargin: "0px 0px -12% 0px" });
  for (const s of document.querySelectorAll(".reveal")) {
    if (s.getBoundingClientRect().top < innerHeight) continue;
    s.classList.add("waiting");
    see.observe(s);
  }
}

panel();
chart();
reveal();
