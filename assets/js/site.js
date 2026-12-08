/* =============================================================================
   site.js: builds both pages from content.js.
   You shouldn't need to edit this file; change content.js instead.
   ============================================================================= */
(function () {
  "use strict";

  const S = window.SITE;
  if (!S) { console.error("content.js did not load"); return; }
  const P = S.person || {};
  const page = document.body.dataset.page;
  const home = page === "home" ? "" : "index.html";   // prefix for links to home-page sections
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------ helpers -- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const isExternal = (u) => /^https?:\/\//i.test(u);
  const ext = (u) => (isExternal(u) ? ' target="_blank" rel="noopener"' : "");
  const list = (a) => (Array.isArray(a) ? a.filter(Boolean) : []);

  // **bold** and [text](url). "#id" links always point at the home page.
  function md(s) {
    return esc(s)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, text, url) => `<a href="${url.charAt(0) === "#" ? home + url : url}"${ext(url)}>${text}</a>`);
  }
  const plain = (s) => String(s || "").replace(/\*\*/g, "").replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1");

  const projectUrl = (id) => `project.html?id=${encodeURIComponent(id)}`;
  const fileName = (u) => String(u).split("/").pop();
  const fileExt = (u) => (fileName(u).split(".").pop() || "").toUpperCase().slice(0, 4);

  // oscilloscope channel colors: each type of work gets its own
  const WIRE = { Engineering: "cyan", Research: "magenta", Venture: "green", Work: "orange", Leadership: "yellow", Community: "violet", Education: "white" };
  const wireFor = (type) => WIRE[type] || "cyan";
  const typeTag = (type) => (type ? `<span class="type" data-wire="${wireFor(type)}">${esc(type)}</span>` : "");

  // small seeded random numbers, so the signal trace looks the same on every visit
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
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M8.5 13h7M8.5 16.5h5"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7.5 8 6 8-6"/>',
    id: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><circle cx="9" cy="10.5" r="2.4"/><path d="M5.6 16.5c.7-1.6 1.9-2.4 3.4-2.4s2.7.8 3.4 2.4"/><path d="M15 9.5h3.2M15 13h3.2"/>',
    code: '<path d="m8.5 7-5 5 5 5"/><path d="m15.5 7 5 5-5 5"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2.2"/><path d="M5.5 15H5a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 5 3.5h8.5A1.5 1.5 0 0 1 15 5v.5"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    download: '<path d="M12 4v11"/><path d="m7 10.5 5 5 5-5"/><path d="M5 20h14"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    back: '<path d="M19 12H5.5"/><path d="m11 6-6 6 6 6"/>',
    arrow: '<path d="M5 12h13.5"/><path d="m13 6 6 6-6 6"/>',
    external: '<path d="M14 4.5h5.5V10"/><path d="M19.5 4.5 11 13"/><path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/>',
    link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
    chip: '<rect x="6" y="6" width="12" height="12" rx="1.6"/><path d="M9 6V3M12 6V3M15 6V3M9 21v-3M12 21v-3M15 21v-3M6 9H3M6 12H3M6 15H3M21 9h-3M21 12h-3M21 15h-3"/>'
  };
  const icon = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ICONS.link}</svg>`;

  // "IP" monogram over a small signal pulse (same as the favicon)
  const brandMark = () => `<svg class="brand-mark" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect x=".5" y=".5" width="63" height="63" rx="15" fill="#0D141C" stroke="#2A3644"/>
      <rect x="15" y="12" width="7.5" height="27" rx="1.2" fill="#EAF1F7"/>
      <path fill="#EAF1F7" fill-rule="evenodd" d="M28 12h11.5a9.4 9.4 0 0 1 0 18.8H35.5V39H28zm7.5 6.3v6.2h3.6a3.1 3.1 0 0 0 0-6.2z"/>
      <path d="M12 51h11l3.5-6 5 11 4.5-8 3 3H52" fill="none" stroke="#3BE0F2" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;

  /* ------------------------------------------------------ shared pieces -- */
  // the home page's sections, in order; the menu and the numbered headings follow it
  const NAV = [["projects", "Projects"], ["skills", "Skills"], ["experience", "Experience"], ["about", "About"], ["contact", "Contact"]];
  const num = (id) => String(NAV.findIndex(([s]) => s === id) + 1).padStart(2, "0");

  function renderHeader() {
    return `<div class="wrap header-inner">
      <a class="brand" href="${home || "#top"}">${brandMark()}<span>${esc(P.name)}</span></a>
      <nav class="nav" aria-label="Sections">${NAV.map(([id, label]) => `<a href="${home}#${id}" data-nav="${id}"><span class="nav-i" aria-hidden="true">${num(id)}</span>${label}</a>`).join("")}</nav>
      ${P.resume ? `<a class="btn btn-primary btn-small header-cta" href="${esc(P.resume)}" target="_blank" rel="noopener">${icon("file")}Résumé</a>` : ""}
    </div>`;
  }

  function renderFooter() {
    return `<div class="wrap footer-inner">
      <p>© ${new Date().getFullYear()} ${esc(P.name)}${P.location ? ` · ${esc(P.location)}` : ""}</p>
      ${S.site && S.site.updated ? `<p class="mono">Last updated ${esc(S.site.updated)}</p>` : ""}
      <a href="${page === "home" ? "#top" : "#main"}">Back to top</a>
    </div>`;
  }

  // résumé, email, LinkedIn and GitHub buttons (each only if filled in), in the
  // order given; opts.primary picks the one solid button
  function contactButtons(keys, o) {
    const opts = o || {};
    const mail = P.email ? `mailto:${P.email}${opts.subject ? `?subject=${encodeURIComponent(opts.subject)}` : ""}` : "";
    const cls = (k) => `btn ${k === opts.primary ? "btn-primary" : "btn-secondary"}`;
    const B = {
      resume: P.resume ? `<a class="${cls("resume")}" href="${esc(P.resume)}" target="_blank" rel="noopener">${icon("file")}${opts.primary === "resume" ? "View résumé" : "Résumé (PDF)"}</a>` : "",
      email: mail ? `<a class="${cls("email")}" href="${esc(mail)}">${icon("mail")}Email me</a>` : "",
      linkedin: P.linkedin ? `<a class="${cls("linkedin")}" href="${esc(P.linkedin)}" target="_blank" rel="noopener">${icon("id")}LinkedIn</a>` : "",
      github: P.github ? `<a class="${cls("github")}" href="${esc(P.github)}" target="_blank" rel="noopener">${icon("code")}GitHub</a>` : ""
    };
    return keys.map((k) => B[k]).join("");
  }

  // numbered heading: index, title, a hairline, and an optional extra on the right
  const sectionHead = (id, title, extra) => `<div class="section-head">
      <h2 class="section-title" id="${id}-title"><span class="section-i" aria-hidden="true">${num(id)}</span>${esc(title)}</h2>
      <span class="section-rule" aria-hidden="true"></span>
      ${extra || ""}
    </div>`;

  /* --------------------------------------------------------------- hero -- */
  function renderHero() {
    const H = S.hero || {};
    const facts = [P.degree, P.school, P.graduation ? `Graduating ${P.graduation}` : "", P.location].filter(Boolean);
    return `<div class="screen">
      <div class="scope" aria-hidden="true"></div>
      <div class="wrap hero-grid">
        <div class="hero-copy">
          ${P.status ? `<p class="status"><span class="led" aria-hidden="true"></span>${esc(P.status)}</p>` : ""}
          ${H.greeting ? `<p class="hero-pre">${esc(H.greeting)}</p>` : ""}
          <h1 class="hero-name">${esc(P.name)}<span class="hero-led" aria-hidden="true"></span></h1>
          ${H.statement ? `<p class="hero-statement">${md(H.statement)}</p>` : ""}
          ${facts.length ? `<ul class="hero-facts" aria-label="At a glance">${facts.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>` : ""}
          <div class="actions hero-actions">${contactButtons(["resume", "email", "linkedin", "github"], { primary: "resume" })}</div>
        </div>
        ${P.photo ? `<figure class="hero-photo">
          <div class="hero-photo-img"><img src="${esc(P.photo)}" alt="Portrait of ${esc(P.name)}" width="960" height="1200" fetchpriority="high"></div>
        </figure>` : ""}
      </div>
      <div class="trace" aria-hidden="true"><svg focusable="false"></svg></div>
    </div>`;
  }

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
    if ("ResizeObserver" in window) new ResizeObserver(() => {
      clearTimeout(tm);
      tm = setTimeout(() => { if (Math.abs(host.clientWidth - lastW) > 1) { lastW = host.clientWidth; draw(false); } }, 80);
    }).observe(host);
  }

  /* ------------------------------------------------------ home sections -- */
  function renderProjects() {
    const projects = list(S.projects);
    if (!projects.length) return "";
    return `<div class="wrap">
      ${sectionHead("projects", "Projects", `<p class="section-note">Open a project for the full write-up.</p>`)}
      <div class="project-list">${projects.map((p) => `
        <article class="project-card">
          <div class="project-card-cover">${p.cover && p.cover.src
            ? `<img src="${esc(p.cover.src)}" alt="" width="1600" height="1000" loading="lazy" decoding="async">`
            : `<span class="cover-empty">${icon("chip")}</span>`}</div>
          <div class="project-card-body">
            <div class="work-meta">${typeTag(p.type)}${p.when ? `<span class="when">${esc(p.when)}</span>` : ""}</div>
            <h3 class="project-card-title"><a href="${projectUrl(p.id)}">${esc(p.title)}</a></h3>
            ${p.summary ? `<p class="project-card-summary">${esc(plain(p.summary))}</p>` : ""}
            ${list(p.builtWith).length ? `<ul class="tags tags-mono" aria-label="Built with">${list(p.builtWith).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
            <span class="more-link" aria-hidden="true">Read the write-up${icon("arrow")}</span>
          </div>
        </article>`).join("")}
      </div>
    </div>`;
  }

  function renderSkills() {
    const groups = list(S.skills);
    if (!groups.length) return "";
    return `<div class="wrap">
      ${sectionHead("skills", "Skills")}
      <div class="skills-grid">${groups.map((g) => `
        <div class="card skill-group">
          <h3 class="card-title">${esc(g.group)}</h3>
          <ul class="tags">${list(g.items).map((it) => `<li>${esc(typeof it === "string" ? it : it.name)}</li>`).join("")}</ul>
        </div>`).join("")}
      </div>
    </div>`;
  }

  // one stop on the timeline: date and type on the left, a colored node on
  // the line, then the role. brief: true drops the bullet points.
  function xpItem(x) {
    const points = x.brief ? [] : list(x.points);
    return `<li class="xp${x.brief ? " is-brief" : ""}" data-wire="${wireFor(x.type)}"${x.id ? ` id="${esc(x.id)}"` : ""}>
      <div class="xp-when"><span>${esc(x.when)}</span>${x.brief || x.type === "Education" ? "" : typeTag(x.type)}</div>
      <span class="xp-node" aria-hidden="true"></span>
      <div class="xp-body">
        <h4 class="xp-role">${esc(x.role)}</h4>
        <p class="xp-org">${esc(x.org)}</p>
        ${points.length ? `<ul class="xp-points">${points.map((t) => `<li>${md(t)}</li>`).join("")}</ul>` : ""}
      </div>
    </li>`;
  }

  function renderExperience() {
    const E = S.education;
    const groups = list(S.experience).filter((g) => list(g.items).length);
    const honors = list(S.honors);
    if (!E && !groups.length && !honors.length) return "";
    const block = (title, items) => `<div class="xp-group">
        <h3 class="xp-group-title">${esc(title)}</h3>
        <ul class="timeline" role="list">${items.map(xpItem).join("")}</ul>
      </div>`;
    return `<div class="wrap">
      ${sectionHead("experience", "Experience", P.resume ? `<a class="head-link" href="${esc(P.resume)}" target="_blank" rel="noopener">Full résumé (PDF)${icon("external")}</a>` : "")}
      ${E ? block("Education", [{
        role: E.degree, org: E.school, when: E.when, type: "Education",
        points: list(E.coursework).length ? [`Relevant coursework: ${list(E.coursework).join(", ")}`] : []
      }]) : ""}
      ${groups.map((g) => block(g.group, list(g.items))).join("")}
      ${honors.length ? `<div class="honors-wrap">
        <h3 class="xp-group-title">Honors and affiliations</h3>
        <ul class="honors" role="list">${honors.map((h) => `<li>${md(h)}</li>`).join("")}</ul>
      </div>` : ""}
    </div>`;
  }

  function renderAbout() {
    const paras = list((S.about || {}).paragraphs);
    if (!paras.length) return "";
    return `<div class="wrap">
      ${sectionHead("about", "About")}
      <div class="about-copy">${paras.map((t) => `<p>${md(t)}</p>`).join("")}</div>
    </div>`;
  }

  function renderContact() {
    const C = S.contact || {};
    return `<div class="wrap">
      ${sectionHead("contact", "Contact")}
      <div class="card contact-card">
        ${C.lead ? `<p class="contact-lead">${md(C.lead)}</p>` : ""}
        ${P.email ? `<div class="email-row">
          <a class="email-link" href="mailto:${esc(P.email)}">${esc(P.email).replace("@", "<wbr>@")}</a>
          <button class="btn btn-secondary btn-small" type="button" data-copy="${esc(P.email)}">${icon("copy")}<span>Copy</span></button>
        </div>` : ""}
        <div class="actions">${contactButtons(["resume", "linkedin", "github"])}</div>
        ${P.phone ? `<p class="contact-extra"><a href="tel:${esc(P.phone.replace(/[^\d+]/g, ""))}">${esc(P.phone)}</a></p>` : ""}
        ${P.youtube ? `<p class="contact-extra"><a href="${esc(P.youtube)}" target="_blank" rel="noopener">Magic on YouTube</a></p>` : ""}
      </div>
    </div>`;
  }

  function renderHome() {
    const parts = { top: renderHero(), projects: renderProjects(), skills: renderSkills(), experience: renderExperience(), about: renderAbout(), contact: renderContact() };
    Object.keys(parts).forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (parts[id]) { el.innerHTML = parts[id]; return; }
      // nothing to show: drop the section and its menu link
      el.remove();
      $$(`[data-nav="${id}"]`).forEach((a) => a.remove());
    });
    const trace = $(".trace");
    if (trace) mountTrace(trace);
    structuredData();
  }

  /* ------------------------------------------------------------ project -- */
  const isVideo = (m) => m && (m.type === "youtube" || m.type === "vimeo" || m.type === "video");

  function videoHTML(m) {
    const cap = m.caption ? `<figcaption>${md(m.caption)}</figcaption>` : "";
    const title = esc(m.caption || m.title || "Project video");
    let player;
    if (m.type === "youtube") {
      player = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(m.id || "")}?rel=0" title="${title}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    } else if (m.type === "vimeo") {
      player = `<iframe src="https://player.vimeo.com/video/${encodeURIComponent(m.id || "")}?dnt=1" title="${title}" loading="lazy" allow="fullscreen; picture-in-picture" allowfullscreen></iframe>`;
    } else {
      player = `<video controls preload="metadata" playsinline${m.poster ? ` poster="${esc(m.poster)}"` : ""}><source src="${esc(m.src)}">Your browser can't play this video. <a href="${esc(m.src)}">Download it</a>.</video>`;
    }
    return `<figure class="video"><div class="video-frame">${player}</div>${cap}</figure>`;
  }

  function renderProject() {
    const main = $("#main");
    const id = new URLSearchParams(location.search).get("id") || decodeURIComponent(location.hash.replace(/^#/, ""));
    const projects = list(S.projects);
    const idx = projects.findIndex((p) => p.id === id);

    if (idx < 0) {
      // Tiger Drywall and SHPE used to have project pages; they live in Experience now
      const moved = list(S.experience).flatMap((g) => list(g.items)).find((x) => x.id && x.id === id);
      if (moved) { location.replace(`index.html#${encodeURIComponent(moved.id)}`); return; }
      document.title = `Project not found | ${P.name}`;
      main.innerHTML = `<div class="wrap empty-state">
        <h1>This project page doesn't exist</h1>
        <p>The link may be out of date. Every project is listed on the home page.</p>
        <p><a class="btn btn-primary" href="index.html#projects">See all projects</a></p>
      </div>`;
      return;
    }

    const p = projects[idx];
    const next = projects.length > 1 ? projects[(idx + 1) % projects.length] : null;
    const media = list(p.media);
    const featured = media.find((m) => isVideo(m) && m.featured);
    const videos = media.filter((m) => isVideo(m) && m !== featured);
    const images = media.filter((m) => m.type === "image");
    const docs = media.filter((m) => m.type === "pdf" || m.type === "file");
    const links = list(p.links);
    const subject = `About your ${p.title} project`;

    document.title = `${p.title} | ${P.name}`;
    const desc = $('meta[name="description"]');
    if (desc && p.summary) desc.setAttribute("content", plain(p.summary));

    const actions = [
      featured ? `<a class="btn btn-primary" href="#cover">${icon("play")}Watch the video</a>`
        : videos.length ? `<a class="btn btn-primary" href="#media">${icon("play")}Watch the video</a>` : "",
      ...links.map((l, i) => `<a class="btn ${i === 0 && !featured && !videos.length ? "btn-primary" : "btn-secondary"}" href="${esc(l.url)}"${ext(l.url)}>${icon(/github|gitlab|source|code/i.test(l.label + l.url) ? "code" : "link")}${esc(l.label)}</a>`),
      docs.length ? `<a class="btn btn-secondary" href="#documents">${icon("file")}Documents</a>` : "",
      P.email ? `<a class="btn btn-secondary" href="${esc(`mailto:${P.email}?subject=${encodeURIComponent(subject)}`)}">${icon("mail")}Email me about it</a>` : ""
    ].filter(Boolean);

    const cover = featured
      ? videoHTML(featured)
      : p.cover && p.cover.src ? `<div class="project-cover"><img src="${esc(p.cover.src)}" alt="${esc(p.cover.alt || "")}" width="1600" height="1000"></div>` : "";

    const steps = list(p.howItWorks);
    const how = steps.length ? `<section class="how" aria-labelledby="how-title">
        <h2 class="sub-title" id="how-title"><span class="section-i" aria-hidden="true">//</span>How it works</h2>
        <ol class="steps" style="--n:${steps.length}">${steps.map((s, i) => `
          <li class="step">
            <span class="step-n" aria-hidden="true">${i + 1}</span>
            <h3>${esc(s.title)}</h3>
            ${s.text ? `<p>${md(s.text)}</p>` : ""}
            ${s.quote ? `<p class="step-quote">“${esc(s.quote)}”</p>` : ""}
          </li>`).join("")}
        </ol>
        ${p.howItWorksNote ? `<p class="note">${md(p.howItWorksNote)}</p>` : ""}
      </section>` : "";

    const gallery = images.length ? `<div class="gallery">${images.map((m) => `
        <figure>
          <a href="${esc(m.src)}" target="_blank" rel="noopener"><img src="${esc(m.src)}" alt="${esc(m.alt || m.caption || "")}" loading="lazy" decoding="async"></a>
          ${m.caption ? `<figcaption>${md(m.caption)}</figcaption>` : ""}
        </figure>`).join("")}</div>` : "";

    const docList = docs.length ? `<ul class="docs" role="list">${docs.map((m) => {
      const t = m.title || fileName(m.src);
      return `<li class="doc">
          <span class="doc-badge" aria-hidden="true">${esc(fileExt(m.src) || "FILE")}</span>
          <div class="doc-text"><p class="doc-title">${esc(t)}</p>${m.caption ? `<p class="doc-caption">${md(m.caption)}</p>` : ""}</div>
          <div class="doc-actions">
            ${m.type === "pdf" ? `<a class="btn btn-secondary btn-small" href="${esc(m.src)}" target="_blank" rel="noopener">${icon("eye")}View</a>` : ""}
            <a class="btn btn-secondary btn-small" href="${esc(m.src)}" download>${icon("download")}Download</a>
          </div>
        </li>`;
    }).join("")}</ul>` : "";

    const prose = [
      list(p.overview).length ? `<section aria-labelledby="overview"><h2 id="overview">Overview</h2>${list(p.overview).map((t) => `<p>${md(t)}</p>`).join("")}</section>` : "",
      list(p.whatIDid).length ? `<section aria-labelledby="built"><h2 id="built">What I built</h2><ul>${list(p.whatIDid).map((t) => `<li>${md(t)}</li>`).join("")}</ul></section>` : "",
      ...list(p.sections).map((s, i) => `<section aria-labelledby="s${i}"><h2 id="s${i}">${esc(s.heading)}</h2>
        ${list(s.paragraphs).map((t) => `<p>${md(t)}</p>`).join("")}
        ${list(s.bullets).length ? `<ul>${list(s.bullets).map((t) => `<li>${md(t)}</li>`).join("")}</ul>` : ""}</section>`),
      videos.length || images.length ? `<section id="media" aria-labelledby="media-h"><h2 id="media-h">${videos.length && images.length ? "Photos and video" : videos.length ? "Video" : "Photos"}</h2>${videos.map(videoHTML).join("")}${gallery}</section>` : "",
      docs.length ? `<section id="documents" aria-labelledby="docs-h"><h2 id="docs-h">Documents</h2>${docList}</section>` : ""
    ].join("");

    const aside = [
      p.role ? `<div><p class="label">Role</p><p>${esc(p.role)}</p></div>` : "",
      list(p.builtWith).length ? `<div><p class="label">Built with</p><ul class="tags">${list(p.builtWith).map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>` : "",
      list(p.skills).length ? `<div><p class="label">Skills shown</p><ul class="tags">${list(p.skills).map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>` : "",
      links.length ? `<div><p class="label">Links</p>${links.map((l) => `<p><a href="${esc(l.url)}"${ext(l.url)}>${esc(l.label)}</a></p>`).join("")}</div>` : ""
    ].join("");

    main.innerHTML = `<div class="screen project-screen">
        <div class="scope scope--plain" aria-hidden="true"></div>
        <div class="wrap project-top">
          <a class="back-link" href="index.html#projects">${icon("back")}All projects</a>
          <header class="project-head">
            <div class="work-meta">${typeTag(p.type)}${p.when ? `<span class="when">${esc(p.when)}</span>` : ""}</div>
            <h1 class="project-title">${esc(p.title)}</h1>
            ${p.summary ? `<p class="project-lead">${md(p.summary)}</p>` : ""}
            ${actions.length ? `<div class="actions">${actions.join("")}</div>` : ""}
          </header>
        </div>
      </div>
      <div class="wrap project-page">
        ${cover ? `<div id="cover">${cover}</div>` : ""}
        ${how}
        <div class="project-body${aside ? "" : " is-single"}">
          <article class="prose">${prose}</article>
          ${aside ? `<aside class="card aside" aria-label="Project details">${aside}</aside>` : ""}
        </div>
        ${next ? `<a class="card next-project" href="${projectUrl(next.id)}"><span class="label">Next project</span><span class="next-title">${esc(next.title)}${icon("arrow")}</span></a>` : ""}
        <section class="card contact-strip" aria-labelledby="strip-title">
          <div>
            <h2 id="strip-title">Want to talk about this project?</h2>
            <p>${P.status ? `${esc(P.status)}. ` : ""}Email me or connect on LinkedIn.</p>
          </div>
          <div class="actions">${contactButtons(["email", "linkedin", "github", "resume"], { subject, primary: "email" })}</div>
        </section>
      </div>`;
  }

  /* ---------------------------------------------------------- behaviour -- */
  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; }
    } catch (e) { /* fall back below */ }
    const ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }

  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-copy]");
    if (!b) return;
    const label = $("span", b);
    const ok = await copyText(b.dataset.copy);
    b.classList.toggle("is-done", ok);
    if (label) label.textContent = ok ? "Copied" : "Press Ctrl+C";
    b.querySelector("svg").outerHTML = icon(ok ? "check" : "copy");
    if (!ok) { const r = document.createRange(); r.selectNodeContents($(".email-link")); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
    clearTimeout(b._t);
    b._t = setTimeout(() => {
      b.classList.remove("is-done");
      if (label) label.textContent = "Copy";
      b.querySelector("svg").outerHTML = icon("copy");
    }, 2200);
  });

  function wireHeader() {
    const header = $(".site-header");
    const links = $$("[data-nav]");
    const setCurrent = (id) => links.forEach((a) => {
      if (a.dataset.nav === id) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
    let current = "", clicked = "";
    const spy = page === "home" && "IntersectionObserver" in window;
    const onScroll = () => {
      header.classList.toggle("is-stuck", window.scrollY > 4);
      if (!spy) return;
      if (clicked) { setCurrent(clicked); return; }
      // at the very bottom the last section can't reach the middle of the screen
      const atBottom = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      setCurrent(atBottom && links.length ? links[links.length - 1].dataset.nav : current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    if (!spy) return;
    // a clicked menu link stays lit while the page glides to it, even when its
    // section sits too close to the bottom to reach the middle of the screen;
    // scrolling by hand hands control back to the page position
    links.forEach((a) => a.addEventListener("click", () => { clicked = a.dataset.nav; onScroll(); }));
    ["wheel", "touchstart", "keydown"].forEach((type) => window.addEventListener(type, () => { clicked = ""; }, { passive: true }));
    // highlight the menu link of the section crossing the middle of the screen
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) current = en.target.id; });
      onScroll();
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["top", ...NAV.map(([id]) => id)].forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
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
      knowsAbout: list(S.skills).flatMap((g) => list(g.items).map((i) => (typeof i === "string" ? i : i.name))).slice(0, 16)
    };
    const s = document.createElement("script");
    s.type = "application/ld+json";
    s.textContent = JSON.stringify(data);
    document.head.appendChild(s);
  }

  /* --------------------------------------------------------------- boot -- */
  function boot() {
    $(".site-header").innerHTML = renderHeader();
    $(".site-footer").innerHTML = renderFooter();
    if (page === "project") renderProject(); else renderHome();
    wireHeader();
    // the browser tried to jump to #section before the content existed
    if (location.hash) {
      const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target) target.scrollIntoView();
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
