/* =============================================================================
   site.js: renders both pages from content.js and wires up interactions.
   You shouldn't need to edit this file; change content.js instead.
   ============================================================================= */
(function () {
  "use strict";

  const S = window.SITE;
  if (!S) { console.error("content.js did not load"); return; }
  const P = S.person;
  const firstName = (P.name || "").split(" ")[0];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------ helpers -- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const isExternal = (u) => /^https?:\/\//i.test(u);
  const ext = (u) => (isExternal(u) ? ' target="_blank" rel="noopener"' : "");

  // **bold** and [text](url); pass links:false inside elements that are already links
  function md(s, opts) {
    const links = !opts || opts.links !== false;
    let out = esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, text, url) =>
      links ? `<a href="${url}"${ext(url)}>${text}</a>` : text);
    return out;
  }

  // oscilloscope channel colors: cyan is the signal, the rest code each type of work
  const WIRE = { Engineering: "cyan", Research: "magenta", Venture: "green", Work: "orange", Leadership: "yellow", Community: "violet", Education: "white" };
  const wireFor = (type) => WIRE[type] || "cyan";
  const HEX = { cyan: "#3BE0F2", yellow: "#F5CE3A", magenta: "#F062D2", green: "#42D98A", orange: "#FF8B3D", violet: "#A38BFA", white: "#DCE4EC", red: "#FF5A6E", blue: "#5D8BFF" };

  const projectUrl = (id) => `project.html?id=${encodeURIComponent(id)}`;
  const findProject = (id) => (S.projects || []).find((p) => p.id === id);
  const prettyUrl = (u) => String(u).replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
  const fileName = (u) => String(u).split("/").pop();
  const fileExt = (u) => (fileName(u).split(".").pop() || "").toUpperCase().slice(0, 4);

  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    let a = hash(String(seed)) || 1;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* -------------------------------------------------------------- icons -- */
  const ICONS = {
    download: '<path d="M12 4v11"/><path d="m7 10.5 5 5 5-5"/><path d="M5 20h14"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7.5 8 6 8-6"/>',
    id: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><circle cx="9" cy="10.5" r="2.4"/><path d="M5.6 16.5c.7-1.6 1.9-2.4 3.4-2.4s2.7.8 3.4 2.4"/><path d="M15 9.5h3.2M15 13h3.2"/>',
    code: '<path d="m8.5 7-5 5 5 5"/><path d="m15.5 7 5 5-5 5"/>',
    phone: '<path d="M5.2 3.8h3.2l1.7 4.6-2.2 1.5a11.5 11.5 0 0 0 6.2 6.2l1.5-2.2 4.6 1.7v3.2a2 2 0 0 1-2.1 2A16.8 16.8 0 0 1 3.2 5.9a2 2 0 0 1 2-2.1z"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2.2"/><path d="M5.5 15H5a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 5 3.5h8.5A1.5 1.5 0 0 1 15 5v.5"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M8.5 13h7M8.5 16.5h5"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    back: '<path d="M19 12H5.5"/><path d="m11 6-6 6 6 6"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    prev: '<path d="m14.5 6-6 6 6 6"/>',
    next: '<path d="m9.5 6 6 6-6 6"/>',
    replay: '<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3.5 4v4.5H8"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/>',
    link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
    // signal-chain icons
    sensor: '<rect x="6.5" y="2.5" width="11" height="13.5" rx="2"/><path d="M9.2 6h5.6M9.2 9h5.6M9.2 12h5.6"/><path d="M9.5 16v5.5M12 16v5.5M14.5 16v5.5"/>',
    chip: '<rect x="6" y="6" width="12" height="12" rx="1.6"/><path d="M9 6V3M12 6V3M15 6V3M9 21v-3M12 21v-3M15 21v-3M6 9H3M6 12H3M6 15H3M21 9h-3M21 12h-3M21 15h-3"/><circle cx="9.3" cy="9.3" r=".9" fill="currentColor" stroke="none"/>',
    usb: '<rect x="8.5" y="2.5" width="7" height="6.5" rx="1"/><path d="M10.6 5.2h.01M13.4 5.2h.01"/><path d="M7 9h10v5.2a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3z"/><path d="M12 17.2v4.3"/>',
    laptop: '<rect x="4" y="4.5" width="16" height="11.5" rx="1.6"/><path d="M2 19.5h20"/><path d="m8 8.5 2.2 1.8L8 12.1M12.3 12.1h3.5"/>',
    voice: '<path d="M4.5 4.5h15a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5H12l-4.8 3.8V16.5H4.5A1.5 1.5 0 0 1 3 15V6a1.5 1.5 0 0 1 1.5-1.5z"/><path d="M8 9.2v2.6M11 8v5M14 9v3M17 9.5v2"/>'
  };
  const icon = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ICONS.link}</svg>`;

  function brandMark() {
    // "IP" monogram over a small signal pulse
    return `<svg class="brand-mark" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect x=".5" y=".5" width="63" height="63" rx="15" fill="#0D141C" stroke="#2A3644"/>
      <rect x="15" y="12" width="7.5" height="27" rx="1.2" fill="#EAF1F7"/>
      <path fill="#EAF1F7" fill-rule="evenodd" d="M28 12h11.5a9.4 9.4 0 0 1 0 18.8H35.5V39H28zm7.5 6.3v6.2h3.6a3.1 3.1 0 0 0 0-6.2z"/>
      <path d="M12 51h11l3.5-6 5 11 4.5-8 3 3H52" fill="none" stroke="#3BE0F2" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  }

  // numbered section header: index, title, a hairline, optional extra on the right
  const head = (i, title, extra) => `<div class="section-head">
      <h2 class="section-title"><span class="section-i" aria-hidden="true">${i}</span>${esc(title)}</h2>
      <span class="section-rule" aria-hidden="true"></span>
      ${extra || ""}
    </div>`;

  /* ----------------------------------------------- generated wire covers -- */
  // Every project without a cover image gets a dark breadboard with a chip and
  // glowing jumper wires on it. The layout is seeded by the project id.
  function wireCover(seed, type) {
    const r = rng(seed);
    const W = 800, H = 450, G = 20;
    const id = "c" + hash(seed).toString(36);
    const main = wireFor(type);
    const pool = ["cyan", "yellow", "magenta", "green", "orange", "violet"].filter((c) => c !== main);
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const colors = [pool[0], pool[1], main]; // main color drawn last, on top

    let railHoles = "";
    const railRows = [30, 50, H - 50, H - 30];
    for (let x = 40; x < W - 20; x += G) {
      if (((x - 40) / G) % 6 === 5) continue;
      railRows.forEach((y) => { railHoles += `<rect x="${x - 3}" y="${y - 3}" width="6" height="6" rx="1.4"/>`; });
    }

    // A DIP chip straddles the center channel; two wires feed its pins and a
    // third (the work type's color) loops over the top. Columns: x = 10 + 20c.
    const X = (c) => 10 + G * c, Y = (j) => 10 + G * j;   // hole centers
    const pinsPerSide = 4 + Math.floor(r() * 3);
    const chip0 = 15 + Math.floor(r() * (23 - 15 - pinsPerSide + 1));
    const chip1 = chip0 + pinsPerSide - 1;
    let chip = `<rect x="${X(chip0) - 13}" y="${Y(10) - 4}" width="${X(chip1) - X(chip0) + 26}" height="${Y(12) - Y(10) + 8}" rx="4" fill="#131A23" stroke="#2A3542"/>`;
    chip += `<circle cx="${X(chip0) - 3}" cy="${H / 2}" r="5" fill="#0B1118" stroke="#2A3542"/>`;
    for (let c = chip0; c <= chip1; c++) {
      chip += `<rect x="${X(c) - 3}" y="${Y(10) - 9}" width="6" height="7" rx="1" fill="#8B96A3"/><rect x="${X(c) - 3}" y="${Y(12) + 2}" width="6" height="7" rx="1" fill="#8B96A3"/>`;
    }
    const pick = (a, b) => a + Math.floor(r() * (b - a + 1));
    const ends = [
      [X(pick(2, 8)), Y(pick(5, 7)), X(chip0 + pick(0, 1)), Y(pick(7, 8))],                // left bank -> chip top pins
      [X(chip1 - pick(0, 1)), Y(pick(13, 14)), X(pick(29, 36)), Y(pick(14, 16))],          // chip bottom pins -> right bank
      [X(pick(3, 9)), Y(pick(14, 16)), X(pick(28, 35)), Y(pick(5, 6))]                     // long jumper over the chip
    ];
    const lifts = [-(40 + r() * 40), 40 + r() * 40, -(150 + r() * 50)];
    let wires = "";
    colors.forEach((c, k) => {
      const [x0, y0, x1, y1] = ends[k];
      const mx = (x0 + x1) / 2, my = Math.max(36, Math.min(H - 36, (y0 + y1) / 2 + lifts[k]));
      const d = `M${x0} ${y0} Q${mx} ${my} ${x1} ${y1}`;
      wires += `<g>
        <path d="${d}" fill="none" stroke="rgba(0,0,0,.55)" stroke-width="12" stroke-linecap="round" transform="translate(2 5)"/>
        <path d="${d}" fill="none" stroke="${HEX[c]}" stroke-width="8" stroke-linecap="round" filter="url(#${id}g)"/>
        <path d="${d}" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="2" stroke-linecap="round" transform="translate(-1.2 -1.8)"/>
        <rect x="${x0 - 8}" y="${y0 - 8}" width="16" height="16" rx="3" fill="#10151C" stroke="#2E3946"/>
        <rect x="${x1 - 8}" y="${y1 - 8}" width="16" height="16" rx="3" fill="#10151C" stroke="#2E3946"/>
        <rect x="${x0 - 2.5}" y="${y0 - 2.5}" width="5" height="5" rx="1" fill="#C9B37A"/>
        <rect x="${x1 - 2.5}" y="${y1 - 2.5}" width="5" height="5" rx="1" fill="#C9B37A"/>
      </g>`;
    });

    return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="${id}" width="${G}" height="${G}" patternUnits="userSpaceOnUse"><rect x="7" y="7" width="6" height="6" rx="1.4" fill="#18222D"/></pattern>
        <filter id="${id}g" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <radialGradient id="${id}v" cx="50%" cy="45%" r="75%"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".55"/></radialGradient>
      </defs>
      <rect width="${W}" height="${H}" fill="#0B1118"/>
      <rect x="0" y="80" width="${W}" height="${H - 160}" fill="url(#${id})"/>
      <rect x="0" y="${H / 2 - 9}" width="${W}" height="18" fill="#080D13"/>
      <rect x="0" y="16" width="${W}" height="1.5" fill="#FF5A6E" opacity=".6"/>
      <rect x="0" y="62" width="${W}" height="1.5" fill="#5D8BFF" opacity=".6"/>
      <rect x="0" y="${H - 64}" width="${W}" height="1.5" fill="#FF5A6E" opacity=".6"/>
      <rect x="0" y="${H - 18}" width="${W}" height="1.5" fill="#5D8BFF" opacity=".6"/>
      <g fill="#18222D">${railHoles}</g>
      ${chip}
      ${wires}
      <rect width="${W}" height="${H}" fill="url(#${id}v)"/>
    </svg>`;
  }

  function coverHTML(p, opts) {
    const decorative = opts && opts.decorative;
    if (p.cover && p.cover.src) {
      return `<img src="${esc(p.cover.src)}" alt="${decorative ? "" : esc(p.cover.alt || "")}" loading="lazy" decoding="async">`;
    }
    return wireCover(p.id, p.type);
  }

  /* ------------------------------------------------------ signal chain -- */
  function chainHTML(steps, titleTag) {
    const pins = '<span class="pin"></span>'.repeat(4);
    return `<ol class="chain-list" style="--steps:${steps.length}">${steps.map((s, i) => `
      <li class="module" data-i="${i}">
        <span class="pins pins-top" aria-hidden="true">${pins}</span>
        <span class="module-led" aria-hidden="true"></span>
        <span class="module-icon" aria-hidden="true">${icon(s.icon)}</span>
        <${titleTag} class="module-title">${esc(s.title)}</${titleTag}>
        <p class="module-text">${md(s.text)}</p>
        ${s.quote ? `<p class="module-quote">“${esc(s.quote)}”</p>` : ""}
        <span class="pins pins-bottom" aria-hidden="true">${pins}</span>
      </li>`).join("")}</ol>
      <svg class="chain-wires" aria-hidden="true" focusable="false"></svg>`;
  }

  const chains = [];
  function mountChain(root, steps, titleTag) {
    root.innerHTML = chainHTML(steps, titleTag || "p");
    const svg = $(".chain-wires", root);
    const mods = $$(".module", root);
    const colors = ["cyan", "yellow", "magenta", "green", "orange", "violet"];
    let paths = [], pulse = null, raf = 0, timer = 0, state = "idle", lastW = 0, lastH = 0;

    function pinBox(el, which, first) {
      const pins = $$(`.pins-${which} .pin`, el);
      return (first ? pins[0] : pins[pins.length - 1]).getBoundingClientRect();
    }

    function layout() {
      const box = root.getBoundingClientRect();
      if (!box.width) return;
      lastW = box.width; lastH = box.height;
      svg.setAttribute("width", box.width);
      svg.setAttribute("height", box.height);
      svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
      let out = "";
      const PLUG = 12;
      for (let i = 0; i < mods.length - 1; i++) {
        const a = mods[i].getBoundingClientRect();
        const b = mods[i + 1].getBoundingClientRect();
        const stacked = b.top >= a.bottom - 1;
        const pa = pinBox(mods[i], "bottom", false);
        const pb = stacked ? pinBox(mods[i + 1], "top", true) : pinBox(mods[i + 1], "bottom", true);
        const x0 = pa.left + pa.width / 2 - box.left;
        const ya = pa.bottom - box.top;
        const x1 = pb.left + pb.width / 2 - box.left;
        const yb = stacked ? pb.top - box.top : pb.bottom - box.top;
        const y0 = ya + PLUG;
        const y1 = stacked ? yb - PLUG : yb + PLUG;
        let d;
        if (stacked) {
          const bulge = Math.max(36, Math.min(58, (y1 - y0) * 1.4));
          d = `M${x0} ${y0} C${x0 - bulge} ${y0 + 18} ${x1 - bulge} ${y1 - 18} ${x1} ${y1}`;
        } else {
          const sag = Math.min(64, 30 + (x1 - x0) * 0.1);
          d = `M${x0} ${y0} C${x0 + 6} ${y0 + sag} ${x1 - 6} ${y1 + sag} ${x1} ${y1}`;
        }
        const color = colors[i % colors.length];
        out += `<g style="--wire:${HEX[color]}">
          <path class="wire-shadow" d="${d}"/>
          <path class="wire-core" d="${d}"/>
          <path class="wire-shine" d="${d}"/>
          <rect class="wire-plug" x="${x0 - 4.5}" y="${ya}" width="9" height="${PLUG + 1}" rx="2"/>
          <rect class="wire-plug" x="${x1 - 4.5}" y="${stacked ? yb - PLUG - 1 : yb}" width="9" height="${PLUG + 1}" rx="2"/>
        </g>`;
      }
      out += `<circle class="pulse" r="5.5" cx="0" cy="0" visibility="hidden"/>`;
      svg.innerHTML = out;
      paths = $$(".wire-core", svg);
      pulse = $(".pulse", svg);
    }

    function allOn() {
      cancelAnimationFrame(raf); clearTimeout(timer);
      mods.forEach((m) => m.classList.add("is-on"));
      if (pulse) pulse.setAttribute("visibility", "hidden");
      state = "done";
    }

    function run() {
      if (reduceMotion || !paths.length) { allOn(); return; }
      cancelAnimationFrame(raf); clearTimeout(timer);
      state = "running";
      mods.forEach((m) => m.classList.remove("is-on"));
      let i = 0;
      const per = 620;
      const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
      function travel() {
        const t0 = performance.now();
        function frame(now) {
          // read the current path each frame so a re-layout mid-flight is seamless
          const path = paths[i];
          const k = Math.min(1, (now - t0) / per);
          const pt = path.getPointAtLength(ease(k) * path.getTotalLength());
          pulse.setAttribute("visibility", "visible");
          pulse.setAttribute("cx", pt.x);
          pulse.setAttribute("cy", pt.y);
          if (k < 1) { raf = requestAnimationFrame(frame); return; }
          i += 1;
          mods[i].classList.add("is-on");
          if (i < paths.length) { pulse.setAttribute("visibility", "hidden"); timer = setTimeout(travel, 160); }
          else { pulse.setAttribute("visibility", "hidden"); state = "done"; }
        }
        raf = requestAnimationFrame(frame);
      }
      timer = setTimeout(() => { mods[0].classList.add("is-on"); timer = setTimeout(travel, 260); }, 200);
    }

    layout();
    let resizeTimer = 0;
    const ro = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const b = root.getBoundingClientRect();
        if (Math.abs(b.width - lastW) > 0.5 || Math.abs(b.height - lastH) > 0.5) layout();
      }, 60);
    });
    ro.observe(root);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);

    // play once, the first time most of the chain is on screen
    if (reduceMotion) allOn();
    else {
      const tall = root.offsetHeight > window.innerHeight * 0.85;
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) { io.disconnect(); run(); }
      }, { threshold: tall ? 0.35 : 0.75 });
      io.observe(root);
    }
    const api = { root, run, allOn };
    chains.push(api);
    return api;
  }

  /* --------------------------------------------------- the signal trace -- */
  // A smooth "sensor reading" drawn across the hero like a scope trace. It
  // sweeps in once on load; two faint copies stay behind as persistence.
  function mountTrace(host) {
    const svg = $("svg", host);
    const r = rng("trace:" + P.name);
    const ph = [r() * 6.283, r() * 6.283, r() * 6.283, r() * 6.283];
    const wave = (t) =>
      0.52 * Math.sin(t * 6.283 * 1.15 + ph[0]) +
      0.27 * Math.sin(t * 6.283 * 3.1 + ph[1]) +
      0.12 * Math.sin(t * 6.283 * 8.3 + ph[2]) +
      0.05 * Math.sin(t * 6.283 * 21 + ph[3]);
    let raf = 0;

    function path(w, h, shift) {
      const mid = h / 2, amp = h * 0.36, end = Math.max(0, w - 28);
      const pts = [];
      for (let x = 0; x <= end; x += 6) pts.push([x, mid - amp * wave(x / w + shift)]);
      let d = `M${pts[0][0]} ${pts[0][1].toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
        d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0]} ${p2[1].toFixed(1)}`;
      }
      return d;
    }

    function draw(animate) {
      const w = host.clientWidth, h = host.clientHeight;
      if (!w) return;
      cancelAnimationFrame(raf);
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      svg.innerHTML = `
        <path class="trace-ghost" style="--o:.09" d="${path(w, h, 0.034)}"/>
        <path class="trace-ghost" style="--o:.17" d="${path(w, h, 0.015)}"/>
        <path class="trace-line" d="${path(w, h, 0)}"/>
        <circle class="trace-head" r="3.5"/>`;
      const line = $(".trace-line", svg), dot = $(".trace-head", svg);
      const len = line.getTotalLength();
      const place = (at) => { const p = line.getPointAtLength(at); dot.setAttribute("cx", p.x); dot.setAttribute("cy", p.y); };
      if (!animate) { place(len); host.classList.add("is-done"); return; }
      host.classList.remove("is-done");
      line.style.strokeDasharray = len;
      line.style.strokeDashoffset = len;
      const t0 = performance.now(), dur = 2200;
      const frame = (now) => {
        const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        line.style.strokeDashoffset = len * (1 - e);
        place(len * e);
        if (k < 1) { raf = requestAnimationFrame(frame); return; }
        line.style.strokeDasharray = "";
        line.style.strokeDashoffset = "";
        host.classList.add("is-done");
      };
      raf = requestAnimationFrame(frame);
    }

    draw(!reduceMotion);
    let lastW = host.clientWidth, tm = 0;
    new ResizeObserver(() => {
      clearTimeout(tm);
      tm = setTimeout(() => { if (Math.abs(host.clientWidth - lastW) > 1) { lastW = host.clientWidth; draw(false); } }, 80);
    }).observe(host);
  }

  /* ------------------------------------------------------------- header -- */
  function renderHeader(page) {
    const home = page === "home" ? "" : "index.html";
    const links = [["about", "About"], ["work", "Work"], ["skills", "Skills"], ["experience", "Experience"], ["contact", "Contact"]];
    return `<div class="wrap header-inner">
      <a class="brand" href="${home || "#top"}">${brandMark()}<span class="brand-name">${esc(P.name)}</span></a>
      <nav class="nav" aria-label="Sections">${links.map(([id, label], i) => `<a href="${home}#${id}" data-nav="${id}"><span class="nav-i" aria-hidden="true">0${i + 1}</span>${label}</a>`).join("")}</nav>
      <div class="header-actions">
        ${P.email ? `<button class="btn btn-quiet btn-small btn-email" type="button" data-contact>${icon("mail")}Email</button>` : ""}
        ${P.resume ? `<a class="btn btn-primary btn-small" href="${esc(P.resume)}" target="_blank" rel="noopener">${icon("file")}Résumé</a>` : ""}
      </div>
    </div>`;
  }

  function renderFooter() {
    const year = new Date().getFullYear();
    return `<div class="wrap footer-inner">
      <p>© ${year} ${esc(P.name)}. ${esc(P.location || "")}</p>
      ${S.site && S.site.updated ? `<p class="mono">Last updated ${esc(S.site.updated)}</p>` : ""}
      <a href="#top">Back to top</a>
    </div>`;
  }

  function renderDock() {
    return `<nav class="dock" aria-label="Quick contact">
      <button type="button" data-contact>${icon("mail")}Email</button>
      ${P.linkedin ? `<a href="${esc(P.linkedin)}" target="_blank" rel="noopener">${icon("id")}LinkedIn</a>` : (P.phone ? `<a href="tel:${esc(P.phone.replace(/[^\d+]/g, ""))}">${icon("phone")}Call</a>` : "")}
      ${P.resume ? `<a href="${esc(P.resume)}" target="_blank" rel="noopener">${icon("file")}Résumé</a>` : ""}
    </nav>`;
  }

  function contactButtons(opts) {
    const o = opts || {};
    return `
      ${o.copy ? `<button class="btn btn-primary" type="button" data-copy="${esc(P.email)}" data-copy-msg="Email address copied">${icon("copy")}Copy email</button>` : `<button class="btn btn-primary" type="button" data-contact${o.subject ? ` data-subject="${esc(o.subject)}"` : ""}>${icon("mail")}Email me</button>`}
      ${P.linkedin ? `<a class="btn btn-secondary" href="${esc(P.linkedin)}" target="_blank" rel="noopener">${icon("id")}LinkedIn</a>` : ""}
      ${P.github ? `<a class="btn btn-secondary" href="${esc(P.github)}" target="_blank" rel="noopener">${icon("code")}GitHub</a>` : ""}
      ${P.resume ? `<a class="btn btn-secondary" href="${esc(P.resume)}" download>${icon("download")}Download résumé</a>` : ""}
      ${o.social && P.youtube ? `<a class="btn btn-secondary" href="${esc(P.youtube)}" target="_blank" rel="noopener">${icon("play")}YouTube</a>` : ""}
      ${o.phone && P.phone ? `<a class="btn btn-secondary" href="tel:${esc(P.phone.replace(/[^\d+]/g, ""))}">${icon("phone")}${esc(P.phone)}</a>` : ""}`;
  }

  /* --------------------------------------------------------------- home -- */
  function renderHome() {
    const H = S.hero || {};
    const fp = findProject(H.featuredProject);
    const steps = fp && fp.howItWorks && fp.howItWorks.length ? fp.howItWorks : null;

    const hero = `
      <div class="screen">
        <div class="scope" aria-hidden="true"></div>
        <div class="wrap hero-grid">
          <div class="hero-copy">
            ${H.greeting ? `<p class="hero-pre">${esc(H.greeting)}</p>` : ""}
            <h1 class="hero-name">${esc(P.name)}<span class="hero-led" aria-hidden="true"></span></h1>
            <div class="hero-sub">
              ${H.tagline ? `<p class="hero-tagline">${md(H.tagline)}</p>` : ""}
              ${H.statement ? `<p class="hero-statement">${md(H.statement)}</p>` : ""}
            </div>
            <div class="hero-actions" data-dock-hide>
              ${P.resume ? `<a class="btn btn-primary" href="${esc(P.resume)}" download>${icon("download")}Download résumé</a>` : ""}
              ${P.email ? `<button class="btn btn-secondary" type="button" data-contact>${icon("mail")}Email me</button>` : ""}
              ${P.linkedin ? `<a class="btn btn-secondary" href="${esc(P.linkedin)}" target="_blank" rel="noopener">${icon("id")}LinkedIn</a>` : ""}
              ${P.github ? `<a class="btn btn-secondary" href="${esc(P.github)}" target="_blank" rel="noopener">${icon("code")}GitHub</a>` : ""}
              ${P.status ? `<span class="status"><span class="led" aria-hidden="true"></span>${esc(P.status)}</span>` : ""}
            </div>
          </div>
          ${P.photo ? `<figure class="hero-photo">
            <div class="hero-photo-img"><img src="${esc(P.photo)}" alt="Portrait of ${esc(P.name)}" width="960" height="1200" fetchpriority="high"></div>
            <figcaption><span>${esc(P.school || "")}</span>${P.graduation ? `<span>Class of ${esc(String(P.graduation).split(" ").pop())}</span>` : ""}</figcaption>
          </figure>` : ""}
        </div>
        <div class="trace" aria-hidden="true"><svg focusable="false"></svg></div>
      </div>
      ${steps ? `
      <div class="wrap chain-wrap">
        <div class="chain-head"><h2 class="chain-label"><b>Latest build:</b> ${esc(fp.title)}</h2></div>
        <div class="chain" data-chain="${esc(fp.id)}"></div>
        <div class="chain-caption">
          <p>${md(fp.chainCaption || `How my ${fp.title.toLowerCase()} works.`)}</p>
          <a class="text-link" href="${projectUrl(fp.id)}">Read the case study</a>
          ${reduceMotion ? "" : `<button class="replay" type="button" data-replay="${esc(fp.id)}">${icon("replay")}Replay the signal</button>`}
        </div>
      </div>` : ""}`;

    const A = S.about || {};
    const about = `<div class="wrap">
      ${head("01", "About")}
      <div class="about-grid">
        <div class="about-copy">${(A.paragraphs || []).map((t) => `<p>${md(t)}</p>`).join("")}</div>
        ${A.facts && A.facts.length ? `<dl class="facts">${A.facts.map((f) => `<div class="fact"><dt>${esc(f.label)}</dt><dd>${md(f.value)}</dd></div>`).join("")}</dl>` : ""}
      </div>
    </div>`;

    const projects = S.projects || [];
    const [lead, ...rest] = projects;
    const work = `<div class="wrap">
      ${head("02", "Selected work", `<p class="section-note">Open any project for the full write-up.</p>`)}
      ${lead ? `<a class="feature" href="${projectUrl(lead.id)}">
        <div class="cover">${coverHTML(lead, { decorative: true })}</div>
        <div>
          <div class="work-meta"><span class="type" data-wire="${wireFor(lead.type)}">${esc(lead.type)}</span><span class="type-when">${esc(lead.when)}</span></div>
          <h3 class="work-title">${esc(lead.title)}</h3>
          <p class="work-summary">${md(lead.summary, { links: false })}</p>
          ${lead.builtWith && lead.builtWith.length ? `<ul class="stack" aria-label="Built with">${lead.builtWith.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
          <span class="read-more text-link">Read the case study</span>
        </div>
      </a>` : ""}
      ${rest.length ? `<div class="tiles">${rest.map((p) => `
        <a class="tile" href="${projectUrl(p.id)}">
          <div class="cover">${coverHTML(p, { decorative: true })}</div>
          <div class="work-meta"><span class="type" data-wire="${wireFor(p.type)}">${esc(p.type)}</span><span class="type-when">${esc(p.when)}</span></div>
          <h3 class="tile-title">${esc(p.title)}</h3>
          <p class="tile-summary">${md(p.summary, { links: false })}</p>
        </a>`).join("")}</div>` : ""}
    </div>`;

    const skills = `<div class="wrap">
      ${head("03", "Skills", `<p class="legend"><span class="skill-hole" aria-hidden="true"></span>Lit: used in a project on this site</p>`)}
      <div class="skills-grid">${(S.skills || []).map((g) => `
        <div class="skill-group">
          <h3>${esc(g.group)}</h3>
          <ul class="skill-list">${g.items.map(skillItem).join("")}</ul>
        </div>`).join("")}
      </div>
    </div>`;

    const E = S.education;
    const experience = `<div class="wrap">
      ${head("04", "Experience", P.resume ? `<a class="text-link" href="${esc(P.resume)}" target="_blank" rel="noopener">View the full résumé (PDF)</a>` : "")}
      ${E ? `<div class="xp-group"><h3 class="xp-group-title">Education</h3><ul class="timeline">${xpItem({
        role: E.degree, org: E.school, when: E.when, type: "Education",
        points: E.coursework && E.coursework.length ? [`Relevant coursework: ${E.coursework.join(", ")}`] : []
      })}</ul></div>` : ""}
      ${(S.experience || []).map((g) => `<div class="xp-group"><h3 class="xp-group-title">${esc(g.group)}</h3><ul class="timeline">${g.items.map(xpItem).join("")}</ul></div>`).join("")}
      ${S.honors && S.honors.length ? `<div class="honors-wrap"><h3 class="honors-title">Honors and affiliations</h3><ul class="honors">${S.honors.map((h) => `<li class="honor">${esc(h)}</li>`).join("")}</ul></div>` : ""}
    </div>`;

    const C = S.contact || {};
    const contact = `<div class="wrap">
      ${head("05", "Contact")}
      ${C.lead ? `<p class="contact-lead">${md(C.lead)}</p>` : ""}
      <button class="email-big" type="button" data-contact aria-label="Email ${esc(P.email)}">${esc(P.email)}</button>
      <div class="contact-actions" data-dock-hide>${contactButtons({ copy: true, phone: true, social: true })}</div>
    </div>`;

    $("#top").innerHTML = hero;
    $("#about").innerHTML = about;
    $("#work").innerHTML = work;
    $("#skills").innerHTML = skills;
    $("#experience").innerHTML = experience;
    $("#contact").innerHTML = contact;

    if (steps) mountChain($(".chain", $("#top")), steps, "p");
    const trace = $(".trace", $("#top"));
    if (trace) mountTrace(trace);
  }

  function skillItem(it) {
    const projs = (it.projects || []).map(findProject).filter(Boolean);
    const used = projs.length > 0;
    let proof = "";
    if (used) proof = `Used in ${projs.map((p) => `<a href="${projectUrl(p.id)}">${esc(p.shortTitle || p.title)}</a>`).join(", ")}`;
    else if (it.where) proof = esc(it.where);
    return `<li class="skill${used ? " is-used" : ""}"${used ? ` data-wire="${wireFor(projs[0].type)}"` : ""}>
      <span class="skill-hole" aria-hidden="true"></span>
      <div><span class="skill-name">${esc(it.name)}</span>${proof ? `<span class="skill-proof">${proof}</span>` : ""}</div>
    </li>`;
  }

  function xpItem(x) {
    const proj = x.project ? findProject(x.project) : null;
    const wire = wireFor(x.type);
    return `<li class="xp" data-wire="${wire}">
      <div class="xp-when">${esc(x.when)}</div>
      <span class="xp-node" aria-hidden="true"></span>
      <div class="xp-body">
        <h4 class="xp-role">${esc(x.role)}</h4>
        <p class="xp-org">${esc(x.org)}</p>
        ${x.points && x.points.length ? `<ul class="xp-points">${x.points.map((t) => `<li>${md(t)}</li>`).join("")}</ul>` : ""}
        ${x.type !== "Education" || proj ? `<div class="xp-foot">
          ${x.type !== "Education" ? `<span class="type" data-wire="${wire}">${esc(x.type)}</span>` : ""}
          ${proj ? `<a class="text-link" href="${projectUrl(proj.id)}">Project page<span class="visually-hidden">: ${esc(proj.title)}</span></a>` : ""}
        </div>` : ""}
      </div>
    </li>`;
  }

  /* ------------------------------------------------------------ project -- */
  const isVideo = (m) => m && (m.type === "youtube" || m.type === "vimeo" || m.type === "video");

  function videoHTML(m) {
    const cap = m.caption ? `<figcaption>${md(m.caption)}</figcaption>` : "";
    const title = esc(m.caption || m.title || "Project video");
    if (m.type === "youtube") {
      const vid = esc(m.id || "");
      return `<figure class="video-figure"><div class="video-frame">
        <button class="yt-facade" type="button" data-youtube="${vid}" data-title="${title}" style="background-image:url('https://i.ytimg.com/vi/${vid}/hqdefault.jpg')">
          <span>${icon("play")}Play video</span>
        </button></div>${cap}</figure>`;
    }
    if (m.type === "vimeo") {
      return `<figure class="video-figure"><div class="video-frame">
        <iframe src="https://player.vimeo.com/video/${esc(m.id || "")}?dnt=1" title="${title}" loading="lazy" allow="autoplay; fullscreen; picture-in-picture"></iframe>
        </div>${cap}</figure>`;
    }
    return `<figure class="video-figure"><div class="video-frame">
      <video controls preload="metadata" playsinline ${m.poster ? `poster="${esc(m.poster)}"` : ""}><source src="${esc(m.src)}">Your browser can't play this video. <a href="${esc(m.src)}">Download it</a>.</video>
      </div>${cap}</figure>`;
  }

  function renderProject() {
    const params = new URLSearchParams(location.search);
    const id = params.get("id") || decodeURIComponent(location.hash.replace(/^#/, ""));
    const projects = S.projects || [];
    const idx = projects.findIndex((p) => p.id === id);
    const main = $("#main");

    if (idx < 0) {
      document.title = `Project not found | ${P.name}`;
      main.innerHTML = `<div class="wrap empty-state">
        <h1>This project page doesn't exist</h1>
        <p>The link may be out of date. Every project is listed on the home page.</p>
        <p><a class="btn btn-primary" href="index.html#work">See all work</a></p>
      </div>`;
      return;
    }

    const p = projects[idx];
    const next = projects.length > 1 ? projects[(idx + 1) % projects.length] : null;
    const media = p.media || [];
    const featuredVideo = media.find((m) => isVideo(m) && m.featured);
    const videos = media.filter((m) => isVideo(m) && m !== featuredVideo);
    const images = media.filter((m) => m.type === "image");
    const docs = media.filter((m) => m.type === "pdf" || m.type === "file");
    const links = p.links || [];

    document.title = `${p.title} | ${P.name}`;
    const desc = $('meta[name="description"]');
    if (desc) desc.setAttribute("content", p.summary.replace(/\*\*|\[|\]\([^)]*\)/g, ""));

    const actions = [
      ...(featuredVideo || videos.length ? [`<a class="btn btn-primary" href="#media">${icon("play")}Watch the video</a>`] : []),
      ...links.map((l, i) => `<a class="btn ${i === 0 && !(featuredVideo || videos.length) ? "btn-primary" : "btn-secondary"}" href="${esc(l.url)}"${ext(l.url)}>${icon(/github|gitlab|source|code/i.test(l.label + l.url) ? "code" : "link")}${esc(l.label)}</a>`),
      ...(docs.length ? [`<a class="btn btn-secondary" href="#documents">${icon("file")}Documents</a>`] : [])
    ];

    const cover = featuredVideo
      ? videoHTML(featuredVideo)
      : `<div class="cover">${p.cover && p.cover.src ? `<img src="${esc(p.cover.src)}" alt="${esc(p.cover.alt || "")}">` : wireCover(p.id, p.type)}</div>`;

    const gallery = images.length ? `<div class="gallery">${images.map((m, i) => `
      <figure class="${images.length % 2 === 1 && i === 0 ? "is-wide" : ""}">
        <button class="media-frame" type="button" data-lightbox="${i}" aria-label="Enlarge image${m.caption ? `: ${esc(m.caption)}` : ""}">
          <img src="${esc(m.src)}" alt="${esc(m.alt || m.caption || "")}" loading="lazy" decoding="async">
        </button>
        ${m.caption ? `<figcaption>${md(m.caption)}</figcaption>` : ""}
      </figure>`).join("")}</div>` : "";

    const docList = docs.length ? `<ul class="docs">${docs.map((m) => {
      const t = m.title || fileName(m.src);
      const pdf = m.type === "pdf";
      return `<li class="doc">
        <span class="doc-badge" aria-hidden="true">${esc(fileExt(m.src) || "FILE")}</span>
        <div><div class="doc-title">${esc(t)}</div>${m.caption ? `<p class="doc-caption">${md(m.caption)}</p>` : ""}</div>
        <div class="doc-actions">
          ${pdf ? `<button class="btn btn-secondary btn-small" type="button" data-doc="${esc(m.src)}" data-doc-title="${esc(t)}">${icon("eye")}View</button>` : ""}
          <a class="btn btn-secondary btn-small" href="${esc(m.src)}" download>${icon("download")}Download</a>
        </div>
      </li>`;
    }).join("")}</ul>` : "";

    const howItWorks = p.howItWorks && p.howItWorks.length ? `
      <section aria-labelledby="how">
        <h2 id="how">How it works</h2>
        <figure class="chain-figure">
          <div class="chain-wrap"><div class="chain" data-chain="${esc(p.id)}"></div></div>
          ${p.chainCaption ? `<figcaption>${md(p.chainCaption)}</figcaption>` : ""}
        </figure>
      </section>` : "";

    const sections = (p.sections || []).map((s, i) => `
      <section aria-labelledby="s${i}">
        <h2 id="s${i}">${esc(s.heading)}</h2>
        ${(s.paragraphs || []).map((t) => `<p>${md(t)}</p>`).join("")}
        ${s.bullets && s.bullets.length ? `<ul>${s.bullets.map((t) => `<li>${md(t)}</li>`).join("")}</ul>` : ""}
      </section>`).join("");

    const subject = `About your ${p.title} project`;

    main.innerHTML = `
      <section class="screen">
        <div class="scope scope--plain" aria-hidden="true"></div>
        <div class="wrap project-hero">
          <a class="back-link" href="index.html#work">${icon("back")}All work</a>
          <div class="work-meta"><span class="type" data-wire="${wireFor(p.type)}">${esc(p.type)}</span><span class="type-when">${esc(p.when)}</span></div>
          <h1 class="project-title">${esc(p.fullTitle || p.title)}</h1>
          <p class="project-lead">${md(p.summary)}</p>
          ${actions.length ? `<div class="project-actions">${actions.join("")}</div>` : ""}
        </div>
      </section>

      <div class="wrap">
        <div class="project-cover">${cover}</div>

        <div class="project-body">
          <article class="prose">
            ${p.overview && p.overview.length ? `<section aria-labelledby="overview"><h2 id="overview">Overview</h2>${p.overview.map((t) => `<p>${md(t)}</p>`).join("")}</section>` : ""}
            ${howItWorks}
            ${p.whatIDid && p.whatIDid.length ? `<section aria-labelledby="did"><h2 id="did">${p.type === "Engineering" ? "What I built" : "What I do"}</h2><ul>${p.whatIDid.map((t) => `<li>${md(t)}</li>`).join("")}</ul></section>` : ""}
            ${sections}
            ${videos.length || images.length ? `<section id="media" aria-labelledby="media-h"><h2 id="media-h">${videos.length && images.length ? "Photos and video" : videos.length ? "Video" : "Photos"}</h2>${videos.map(videoHTML).join("")}${videos.length && images.length ? '<div style="height:16px"></div>' : ""}${gallery}</section>` : ""}
            ${docs.length ? `<section id="documents" aria-labelledby="docs-h"><h2 id="docs-h">Documents</h2>${docList}</section>` : ""}
          </article>

          <aside class="aside" aria-label="Project details">
            <div class="aside-block"><div class="aside-label">Role</div><div class="aside-value">${esc(p.role || "")}</div></div>
            <div class="aside-block"><div class="aside-label">When</div><div class="aside-value">${esc(p.when || "")}</div></div>
            ${p.builtWith && p.builtWith.length ? `<div class="aside-block"><div class="aside-label">Built with</div><ul class="stack">${p.builtWith.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>` : ""}
            ${p.skills && p.skills.length ? `<div class="aside-block"><div class="aside-label">Skills shown</div><ul class="stack">${p.skills.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>` : ""}
            ${links.length ? `<div class="aside-block"><div class="aside-label">Links</div>${links.map((l) => `<div><a href="${esc(l.url)}"${ext(l.url)}>${esc(l.label)}</a></div>`).join("")}</div>` : ""}
            <div class="aside-cta">
              <button class="btn btn-primary" type="button" data-contact data-subject="${esc(subject)}">${icon("mail")}Email me about this</button>
              ${P.resume ? `<a class="btn btn-secondary" href="${esc(P.resume)}" download>${icon("download")}Download résumé</a>` : ""}
            </div>
          </aside>
        </div>

        ${next ? `<a class="next-project" href="${projectUrl(next.id)}">
          <div><div class="next-label">Next project</div><div class="next-title">${esc(next.title)}</div></div>
          <div class="cover">${coverHTML(next, { decorative: true })}</div>
        </a>` : ""}

        <section class="contact-strip" aria-labelledby="strip-h" data-dock-hide>
          <div><h2 id="strip-h">Want to talk about this project?</h2><p>${P.status ? `${esc(P.status)}.` : ""} Email me or connect on LinkedIn.</p></div>
          <div class="contact-actions">${contactButtons({ subject })}</div>
        </section>
      </div>`;

    const chainEl = $(".chain", main);
    if (chainEl) mountChain(chainEl, p.howItWorks, "h3");
    lightboxImages = images;
  }

  /* ------------------------------------------------------- contact sheet -- */
  function sheetHTML() {
    const row = (label, value, actions) => `<div class="sheet-row"><span class="sheet-label">${label}</span><span class="sheet-value">${value}</span><span class="sheet-row-actions">${actions}</span></div>`;
    return `<dialog class="sheet" id="contact-sheet" aria-labelledby="sheet-title">
      <button class="dialog-close" type="button" data-close aria-label="Close">${icon("close")}</button>
      <div class="sheet-head">
        <h2 class="sheet-title" id="sheet-title">Contact ${esc(P.name)}</h2>
        <p class="sheet-sub">${esc(P.headline || "")}${P.school ? `, ${esc(P.school)}` : ""}</p>
      </div>
      <div class="sheet-body">
        ${row("Email", esc(P.email), `<button class="btn btn-primary btn-small" type="button" data-copy="${esc(P.email)}" data-copy-msg="Email address copied">${icon("copy")}Copy</button>`)}
        <div class="sheet-mailers">
          <a class="btn btn-secondary btn-small" data-mailer="gmail" href="#" target="_blank" rel="noopener">${icon("mail")}Open in Gmail</a>
          <a class="btn btn-secondary btn-small" data-mailer="outlook" href="#" target="_blank" rel="noopener">${icon("mail")}Open in Outlook</a>
          <a class="btn btn-secondary btn-small" data-mailer="mailto" href="#">${icon("mail")}Use my email app</a>
        </div>
        ${P.linkedin ? row("LinkedIn", `<a href="${esc(P.linkedin)}" target="_blank" rel="noopener">${esc(prettyUrl(P.linkedin))}</a>`, `<a class="btn btn-secondary btn-small" href="${esc(P.linkedin)}" target="_blank" rel="noopener">Open profile</a>`) : ""}
        ${P.github ? row("GitHub", `<a href="${esc(P.github)}" target="_blank" rel="noopener">${esc(prettyUrl(P.github))}</a>`, `<a class="btn btn-secondary btn-small" href="${esc(P.github)}" target="_blank" rel="noopener">Open</a>`) : ""}
        ${P.phone ? row("Phone", esc(P.phone), `<a class="btn btn-secondary btn-small" href="tel:${esc(P.phone.replace(/[^\d+]/g, ""))}">Call</a><button class="btn btn-secondary btn-small" type="button" data-copy="${esc(P.phone)}" data-copy-msg="Phone number copied">Copy</button>`) : ""}
        ${P.resume ? row("Résumé", "PDF", `<a class="btn btn-secondary btn-small" href="${esc(P.resume)}" target="_blank" rel="noopener">View</a><a class="btn btn-secondary btn-small" href="${esc(P.resume)}" download>Download</a>`) : ""}
      </div>
    </dialog>`;
  }

  function openContact(subject) {
    const d = $("#contact-sheet");
    if (!d) return;
    const to = encodeURIComponent(P.email);
    const su = subject ? encodeURIComponent(subject) : "";
    const hrefs = {
      gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${to}${su ? `&su=${su}` : ""}`,
      outlook: `https://outlook.office.com/mail/deeplink/compose?to=${to}${su ? `&subject=${su}` : ""}`,
      mailto: `mailto:${P.email}${su ? `?subject=${su}` : ""}`
    };
    $$("[data-mailer]", d).forEach((a) => { a.href = hrefs[a.dataset.mailer]; });
    openDialog(d);
  }

  function openDialog(d) {
    if (typeof d.showModal === "function") d.showModal();
    else d.setAttribute("open", "");
  }
  function closeDialog(d) {
    if (typeof d.close === "function") d.close();
    else d.removeAttribute("open");
  }

  /* ------------------------------------------------- lightbox + viewers -- */
  let lightboxImages = [];
  let lightboxIndex = 0;
  function lightboxHTML() {
    return `<dialog class="lightbox" id="lightbox" aria-label="Image viewer">
      <button class="dialog-close" type="button" data-close aria-label="Close">${icon("close")}</button>
      <figure class="lightbox-figure"><img alt=""><figcaption></figcaption></figure>
      <button class="lightbox-nav lightbox-prev" type="button" data-lb="-1" aria-label="Previous image">${icon("prev")}</button>
      <button class="lightbox-nav lightbox-next" type="button" data-lb="1" aria-label="Next image">${icon("next")}</button>
    </dialog>
    <dialog class="docviewer" id="docviewer" aria-labelledby="docviewer-title">
      <div class="docviewer-bar">
        <span class="docviewer-title" id="docviewer-title"></span>
        <a class="btn btn-secondary btn-small" data-doc-open href="#" target="_blank" rel="noopener">Open in new tab</a>
        <a class="btn btn-secondary btn-small" data-doc-download href="#" download>${icon("download")}Download</a>
      </div>
      <button class="dialog-close" type="button" data-close aria-label="Close">${icon("close")}</button>
      <iframe title="Document preview"></iframe>
    </dialog>`;
  }
  function showLightbox(i) {
    if (!lightboxImages.length) return;
    lightboxIndex = (i + lightboxImages.length) % lightboxImages.length;
    const m = lightboxImages[lightboxIndex];
    const d = $("#lightbox");
    const img = $("img", d);
    img.src = m.src;
    img.alt = m.alt || m.caption || "";
    $("figcaption", d).innerHTML = m.caption ? md(m.caption) : "";
    $$(".lightbox-nav", d).forEach((b) => { b.hidden = lightboxImages.length < 2; });
    if (!d.open) openDialog(d);
  }
  function showDoc(src, title) {
    if (window.matchMedia("(max-width: 760px)").matches) { window.open(src, "_blank", "noopener"); return; }
    const d = $("#docviewer");
    $(".docviewer-title", d).textContent = title || fileName(src);
    $("[data-doc-open]", d).href = src;
    $("[data-doc-download]", d).href = src;
    $("iframe", d).src = src;
    openDialog(d);
  }

  /* ------------------------------------------------------------- toasts -- */
  let toastTimer = 0;
  function toast(msg) {
    let t = $(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.setAttribute("aria-live", "polite"); document.body.appendChild(t); }
    const host = document.querySelector("dialog[open]") || document.body;
    if (t.parentNode !== host) host.appendChild(t);
    t.textContent = msg;
    t.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("is-visible"), 2200);
  }
  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; }
    } catch (e) { /* fall through */ }
    const host = document.querySelector("dialog[open]") || document.body;
    const ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0"; ta.style.top = "0";
    host.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }

  /* -------------------------------------------------------------- events -- */
  document.addEventListener("click", async (e) => {
    const t = e.target.closest("[data-contact],[data-copy],[data-close],[data-replay],[data-lightbox],[data-lb],[data-doc],[data-youtube]");
    if (!t) return;
    if (t.hasAttribute("data-contact")) { e.preventDefault(); openContact(t.dataset.subject); return; }
    if (t.hasAttribute("data-copy")) {
      const ok = await copyText(t.dataset.copy);
      toast(ok ? (t.dataset.copyMsg || "Copied") : `Copy failed. Select it manually: ${t.dataset.copy}`);
      return;
    }
    if (t.hasAttribute("data-close")) { closeDialog(t.closest("dialog")); return; }
    if (t.hasAttribute("data-replay")) { const c = chains.find((x) => x.root.dataset.chain === t.dataset.replay); if (c) c.run(); return; }
    if (t.hasAttribute("data-lightbox")) { showLightbox(Number(t.dataset.lightbox)); return; }
    if (t.hasAttribute("data-lb")) { showLightbox(lightboxIndex + Number(t.dataset.lb)); return; }
    if (t.hasAttribute("data-doc")) { showDoc(t.dataset.doc, t.dataset.docTitle); return; }
    if (t.hasAttribute("data-youtube")) {
      const frame = t.parentNode;
      frame.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(t.dataset.youtube)}?autoplay=1&rel=0" title="${esc(t.dataset.title || "Video")}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen"></iframe>`;
    }
  });

  function wireDialogs() {
    $$("dialog").forEach((d) => {
      d.addEventListener("click", (e) => { if (e.target === d) closeDialog(d); });
      d.addEventListener("close", () => {
        if (d.id === "docviewer") $("iframe", d).src = "about:blank";
      });
    });
    const lb = $("#lightbox");
    if (lb) lb.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") showLightbox(lightboxIndex + 1);
      if (e.key === "ArrowLeft") showLightbox(lightboxIndex - 1);
    });
  }

  function wireHeader() {
    const header = $(".site-header");
    const onScroll = () => header.classList.toggle("is-stuck", window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const navLinks = $$("[data-nav]");
    const sections = navLinks.map((a) => document.getElementById(a.dataset.nav)).filter(Boolean);
    if (!sections.length || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        navLinks.forEach((a) => a.setAttribute("aria-current", a.dataset.nav === en.target.id ? "true" : "false"));
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    sections.forEach((s) => io.observe(s));
  }

  function wireDock() {
    const dock = $(".dock");
    if (!dock || !("IntersectionObserver" in window)) return;
    const hiders = $$("[data-dock-hide]");
    const visible = new Set();
    let ready = false;
    const update = () => dock.classList.toggle("is-visible", ready && visible.size === 0);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) visible.add(en.target); else visible.delete(en.target); });
      ready = true;
      update();
    });
    hiders.forEach((h) => io.observe(h));
    if (!hiders.length) { ready = true; update(); }
  }

  function structuredData() {
    const data = {
      "@context": "https://schema.org",
      "@type": "Person",
      name: P.name,
      url: location.origin + location.pathname.replace(/index\.html$/, ""),
      jobTitle: P.headline,
      email: P.email ? `mailto:${P.email}` : undefined,
      address: P.location ? { "@type": "PostalAddress", addressLocality: P.location.split(",")[0], addressRegion: (P.location.split(",")[1] || "").trim() } : undefined,
      affiliation: P.school ? { "@type": "CollegeOrUniversity", name: P.school } : undefined,
      sameAs: [P.linkedin, P.github].filter(Boolean),
      knowsAbout: (S.skills || []).flatMap((g) => g.items.map((i) => i.name)).slice(0, 16)
    };
    const s = document.createElement("script");
    s.type = "application/ld+json";
    s.textContent = JSON.stringify(data);
    document.head.appendChild(s);
  }

  /* --------------------------------------------------------------- boot -- */
  function boot() {
    const page = document.body.dataset.page;
    $(".site-header").innerHTML = renderHeader(page);
    $(".site-footer").innerHTML = renderFooter();
    document.body.insertAdjacentHTML("beforeend", renderDock() + sheetHTML() + lightboxHTML());
    if (page === "project") renderProject(); else { renderHome(); structuredData(); }
    wireDialogs();
    wireHeader();
    wireDock();
    // if the page was opened with #section, jump there now that content exists
    if (location.hash && page !== "project") {
      const target = document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView();
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
