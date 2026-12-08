# Ivan Preston: engineering portfolio

A static site for GitHub Pages. No build step, no frameworks: plain HTML, CSS and JavaScript.
Every word, link and file on the site lives in **`content.js`**.

```
index.html          home: intro, 01 Projects, 02 Skills, 03 Experience, 04 About, 05 Contact
project.html        one template for every project page (project.html?id=voice-monitor)
404.html            "open circuit" page for broken links
content.js          ← the only file you edit
assets/
  css/site.css      styles
  js/site.js        builds the pages from content.js (don't need to touch)
  docs/             Ivan-Preston-Resume.pdf
  projects/<id>/    photos, videos and documents for each project
  img/              favicon, social share card
  img/ivan.jpg      your headshot
  fonts/            Archivo + Fira Code (SIL Open Font License, see the OFL files)
```

## Where it's hosted

Live at **https://ivanpreston.me/**, published by GitHub Pages from the `main` branch of
this repository (**Settings → Pages → Deploy from a branch → `main`, `/ (root)`**).
Every commit to `main` goes live a minute or two later. The old address,
https://garlicsalt5.github.io/, redirects here.

The custom domain is set in **Settings → Pages → Custom domain**, which stores it in the
`CNAME` file, so don't delete that file. The domain's DNS records are managed at Namecheap
(**Domain List → Manage → Advanced DNS**).

The share-card addresses (`og:url`, `og:image`) in `index.html` and `project.html` point at
https://ivanpreston.me/. If the address ever changes, update them so LinkedIn and Slack still
show the preview card.

## Preview on your computer

Double-click `index.html`, or for the exact GitHub Pages behavior run
`python3 -m http.server` in this folder and open http://localhost:8000.

## Edit the content

Open `content.js`. Each section is labeled; text supports `**bold**` and `[links](https://…)`.
Set any field to `""` to hide it (for example `phone: ""` or `status: ""`).

**The menu:** the bar at the top links to the numbered sections (01 Projects … 05 Contact),
and the Résumé button opens the PDF. On phones the section links sit on a second row. A section
with nothing in it disappears from the page and the menu.

**The first screen:** `hero.greeting` ("Hi, I'm") and `hero.statement` sit around your name,
with degree, school, graduation date and location from `person`. The glowing signal trace
under it is drawn by the page itself; nothing to edit.

**About:** `about.paragraphs`, shown near the bottom above Contact.
A link like `[Tiger Drywall Repair](#tiger-drywall)` jumps to that entry on the timeline.

**Experience** is a timeline in groups ("Work and research", "Leadership and service"), in the
order listed. `education` is always the first entry.
- `type:` picks the entry's color: Engineering, Research, Venture, Work, Leadership, Community.
- `id:` gives an entry an address (`#tiger-drywall`), so links can point straight at it.
- `brief: true` shows a role on one line, without its bullet points.
- `honors` show as chips under the timeline.

**Skills:** each group is a name and a list of plain words, for example
`{ group: "Tools", items: ["MATLAB", "Linux"] }`.

**Add your GitHub:** set `person.github` to your profile URL. A GitHub button appears everywhere.

**Swap the headshot:** replace `assets/img/ivan.jpg` (portrait, 4:5, at least 800 px tall),
or set `person.photo: ""` to hide it. `person.youtube` controls the "Magic on YouTube" link.

**Update the résumé:** replace `assets/docs/Ivan-Preston-Resume.pdf` with a new PDF of the same name.

**Attach photos, video and documents to a project:**
1. Put files in `assets/projects/<project-id>/`.
2. List them in that project's `media` array in `content.js`:
   ```js
   media: [
     { type: "youtube", id: "YOUR_VIDEO_ID", caption: "Demo", featured: true }, // featured = shown at the top
     { type: "image", src: "assets/projects/voice-monitor/breadboard.jpg", alt: "Sensor circuit", caption: "The circuit" },
     { type: "pdf",   src: "assets/projects/voice-monitor/writeup.pdf", title: "Project write-up" }
   ]
   ```
   Supported: `youtube`, `vimeo`, `video` (mp4), `image`, `pdf`, `file` (download).
   Photos show in a grid and open full size in a new tab; PDFs get View and Download buttons.
   Keep files under ~50 MB (GitHub's hard limit is 100 MB); host long videos on YouTube.
3. Add buttons like source code with `links: [{ label: "Source code", url: "https://github.com/…" }]`.

**Add a project:** copy the object in `projects`, give it a new `id`, and fill it in. It gets a
card on the home page and its own page automatically; the first one in the list shows first.
Give it a cover with `cover: { src: "assets/projects/<id>/cover.jpg", alt: "…" }` (16:10 works best).

**How it works:** a project's `howItWorks` steps show as a numbered row on its page, and
`howItWorksNote` adds a small note under them.

**Old links:** Tiger Drywall Repair and SHPE used to have project pages. Those addresses
(`project.html?id=tiger-drywall`, `project.html?id=shpe-mizzou`) now jump to the matching
timeline entry, because each one's `id` matches an entry in `experience`.

## What helps with recruiters

- A 30–60 second demo video on the voice-controlled monitor, marked `featured: true`.
- Two or three real photos of the build (breadboard close-up, wiring, the laptop answering).
- A **source code** link, and the two write-up sections already stubbed in `content.js`:
  the hardest bug you fixed and what you'd build next.
- Your site address on your résumé header and in LinkedIn's **Featured** section.
