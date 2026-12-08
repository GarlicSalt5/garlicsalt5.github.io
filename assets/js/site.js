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
    cap: '<path d="M2.5 9.5 12 5l9.5 4.5L12 14z"/><path d="M6.5 11.6v4.2c1.5 1.4 3.4 2.2 5.5 2.2s4-.8 5.5-2.2v-4.2"/><path d="M21.5 9.5v5"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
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
  const NAV = [["about", "About"], ["projects", "Projects"], ["experience", "Experience"], ["skills", "Skills"], ["contact", "Contact"]];

  function renderHeader() {
    return `<div class="wrap header-inner">
      <a class="brand" href="${home || "#top"}">${brandMark()}<span>${esc(P.name)}</span></a>
      <nav class="nav" aria-label="Sections">${NAV.map(([id, label]) => `<a href="${home}#${id}" data-nav="${id}">${label}</a>`).join("")}</nav>
      ${P.resume ? `<a class="btn btn-primary btn-small header-cta" href="${esc(P.resume)}" target="_blank" rel="noopener">${icon("file")}Résumé</a>` : ""}
    </div>`;
  }

  function renderFooter() {
    return `<div class="wrap footer-inner">
      <p>© ${new Date().getFullYear()} ${esc(P.name)}${P.location ? ` · ${esc(P.location)}` : ""}</p>
      ${S.site && S.site.updated ? `<p>Last updated ${esc(S.site.updated)}</p>` : ""}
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

  const sectionHead = (id, title, extra) => `<div class="section-head">
      <h2 class="section-title" id="${id}-title">${esc(title)}</h2>${extra || ""}
    </div>`;

  /* --------------------------------------------------------------- home -- */
  function renderHero() {
    const H = S.hero || {};
    const facts = [
      P.degree || P.school ? ["cap", [P.degree, P.school].filter(Boolean).join(", ")] : null,
      P.graduation ? ["calendar", `Graduating ${P.graduation}`] : null,
      P.location ? ["pin", P.location] : null
    ].filter(Boolean);
    return `<div class="wrap hero-grid">
      <div class="hero-copy">
        ${P.status ? `<p class="status"><span class="led" aria-hidden="true"></span>${esc(P.status)}</p>` : ""}
        <h1 class="hero-name">${esc(P.name)}</h1>
        ${H.statement ? `<p class="hero-statement">${md(H.statement)}</p>` : ""}
        ${facts.length ? `<ul class="hero-facts">${facts.map(([ic, t]) => `<li>${icon(ic)}<span>${esc(t)}</span></li>`).join("")}</ul>` : ""}
        <div class="actions">${contactButtons(["resume", "email", "linkedin", "github"], { primary: "resume" })}</div>
      </div>
      ${P.photo ? `<div class="hero-photo"><img src="${esc(P.photo)}" alt="Portrait of ${esc(P.name)}" width="960" height="1200" fetchpriority="high"></div>` : ""}
    </div>`;
  }

  function renderAbout() {
    const paras = list((S.about || {}).paragraphs);
    const E = S.education;
    if (!paras.length && !E) return "";
    return `<div class="wrap">
      ${sectionHead("about", "About")}
      <div class="about-grid${paras.length && E ? "" : " is-single"}">
        ${paras.length ? `<div class="about-text">${paras.map((t) => `<p>${md(t)}</p>`).join("")}</div>` : ""}
        ${E ? `<div class="card edu">
          <p class="label">Education</p>
          <h3 class="edu-school">${esc(E.school)}</h3>
          ${E.degree ? `<p class="edu-degree">${esc(E.degree)}</p>` : ""}
          ${E.when ? `<p class="when">${esc(E.when)}</p>` : ""}
          ${list(E.coursework).length ? `<p class="edu-course"><strong>Relevant coursework:</strong> ${list(E.coursework).map(esc).join(", ")}</p>` : ""}
        </div>` : ""}
      </div>
    </div>`;
  }

  function renderProjects() {
    const projects = list(S.projects);
    if (!projects.length) return "";
    return `<div class="wrap">
      ${sectionHead("projects", "Projects")}
      <div class="project-list">${projects.map((p) => `
        <article class="project-card">
          <div class="project-card-cover">${p.cover && p.cover.src
            ? `<img src="${esc(p.cover.src)}" alt="" width="1600" height="1000" loading="lazy" decoding="async">`
            : `<span class="cover-empty">${icon("chip")}</span>`}</div>
          <div class="project-card-body">
            ${p.when ? `<p class="when">${esc(p.when)}</p>` : ""}
            <h3 class="project-card-title"><a href="${projectUrl(p.id)}">${esc(p.title)}</a></h3>
            ${p.summary ? `<p class="project-card-summary">${esc(plain(p.summary))}</p>` : ""}
            ${list(p.builtWith).length ? `<ul class="tags" aria-label="Built with">${list(p.builtWith).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
            <span class="more-link" aria-hidden="true">Read the write-up${icon("arrow")}</span>
          </div>
        </article>`).join("")}
      </div>
    </div>`;
  }

  function renderExperience() {
    const all = list(S.experience);
    const main = all.filter((x) => !x.more);
    const more = all.filter((x) => x.more);
    const honors = list(S.honors);
    if (!all.length && !honors.length) return "";
    const idAttr = (x) => (x.id ? ` id="${esc(x.id)}"` : "");
    return `<div class="wrap">
      ${sectionHead("experience", "Experience", P.resume ? `<a class="head-link" href="${esc(P.resume)}" target="_blank" rel="noopener">Full résumé (PDF)${icon("external")}</a>` : "")}
      ${main.length ? `<ul class="xp-list" role="list">${main.map((x) => `
        <li class="card xp"${idAttr(x)}>
          <div class="xp-head">
            <div>
              <h3 class="xp-role">${esc(x.role)}</h3>
              <p class="xp-org">${esc(x.org)}</p>
            </div>
            <p class="when">${esc(x.when)}</p>
          </div>
          ${list(x.points).length ? `<ul class="xp-points">${list(x.points).map((t) => `<li>${md(t)}</li>`).join("")}</ul>` : ""}
        </li>`).join("")}
      </ul>` : ""}
      ${more.length || honors.length ? `<div class="xp-extra${more.length && honors.length ? "" : " is-single"}">
        ${more.length ? `<div class="card">
          <h3 class="card-title">Other experience</h3>
          <ul class="xp-more" role="list">${more.map((x) => `<li${idAttr(x)}><span><strong>${esc(x.role)}</strong>, ${esc(x.org)}</span><span class="when">${esc(x.when)}</span></li>`).join("")}</ul>
        </div>` : ""}
        ${honors.length ? `<div class="card">
          <h3 class="card-title">Honors &amp; affiliations</h3>
          <ul class="bullets" role="list">${honors.map((h) => `<li>${md(h)}</li>`).join("")}</ul>
        </div>` : ""}
      </div>` : ""}
    </div>`;
  }

  function renderSkills() {
    const groups = list(S.skills);
    if (!groups.length) return "";
    return `<div class="wrap">
      ${sectionHead("skills", "Skills")}
      <div class="skills-grid">${groups.map((g) => `
        <div class="card">
          <h3 class="card-title">${esc(g.group)}</h3>
          <ul class="tags">${list(g.items).map((it) => `<li>${esc(typeof it === "string" ? it : it.name)}</li>`).join("")}</ul>
        </div>`).join("")}
      </div>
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
    const parts = { top: renderHero(), about: renderAbout(), projects: renderProjects(), experience: renderExperience(), skills: renderSkills(), contact: renderContact() };
    Object.keys(parts).forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (parts[id]) { el.innerHTML = parts[id]; return; }
      // nothing to show: drop the section and its menu link
      el.remove();
      $$(`[data-nav="${id}"]`).forEach((a) => a.remove());
    });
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
      const moved = list(S.experience).find((x) => x.id && x.id === id);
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
        <h2 class="sub-title" id="how-title">How it works</h2>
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

    main.innerHTML = `<div class="wrap project-page">
      <a class="back-link" href="index.html#projects">${icon("back")}All projects</a>
      <header class="project-head">
        ${p.when ? `<p class="when">${esc(p.when)}</p>` : ""}
        <h1 class="project-title">${esc(p.title)}</h1>
        ${p.summary ? `<p class="project-lead">${md(p.summary)}</p>` : ""}
        ${actions.length ? `<div class="actions">${actions.join("")}</div>` : ""}
      </header>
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
    let current = "";
    const spy = page === "home" && "IntersectionObserver" in window;
    const onScroll = () => {
      header.classList.toggle("is-stuck", window.scrollY > 4);
      if (!spy) return;
      // at the very bottom the last section can't reach the middle of the screen
      const atBottom = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      setCurrent(atBottom && links.length ? links[links.length - 1].dataset.nav : current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    if (!spy) return;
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
