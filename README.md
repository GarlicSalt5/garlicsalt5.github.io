# Ivan Preston: engineering portfolio

A static site for GitHub Pages. No build step, no frameworks: plain HTML, CSS and JavaScript.
Every word, link and file on the site lives in **`content.js`**.

```
index.html          home: intro, work, skills, experience, about, contact
project.html        one template for every project page (project.html?id=voice-monitor)
404.html            "open circuit" page for broken links
content.js          ← the only file you edit
assets/
  css/site.css      styles
  js/site.js        rendering + interactions (don't need to touch)
  docs/             Ivan-Preston-Resume.pdf
  projects/<id>/    photos, videos and documents for each project
  img/              favicon, social share card
  img/ivan.jpg      your headshot (cropped from your old site's photo)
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

**Add your GitHub:** set `person.github` to your profile URL. A GitHub button appears everywhere.

**Swap the headshot:** replace `assets/img/ivan.jpg` (portrait, 4:5, at least 800 px tall),
or set `person.photo: ""` to hide it. `person.youtube` controls the YouTube button.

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
   Supported: `youtube`, `vimeo`, `video` (mp4), `image`, `pdf` (opens in a viewer), `file` (download).
   Photos get a gallery with a full-screen viewer; PDFs get View and Download buttons.
   Keep files under ~50 MB (GitHub's hard limit is 100 MB); host long videos on YouTube.
3. Add buttons like source code with `links: [{ label: "Source code", url: "https://github.com/…" }]`.

**Add a project:** copy one of the objects in `projects`, give it a new `id`, and fill it in.
It shows up on the home page and gets its own page automatically. To make it the big featured
project, move it to the top of the list. Generated dark breadboard covers appear until you set
`cover: { src: "assets/projects/<id>/cover.jpg", alt: "…" }`.

**First-screen keywords:** add `top: true` to a skill to show it in the keyword row under your
name (keep it to about 8). `short:` sets a shorter label for that row.

**Long experience lists:** add `more: true` to a role to tuck it under "More experience" on the
home page. Roles linked to a project page show two bullets on the home page; the full list is on
that page.

**The animated signal chain** on a project page comes from that project's `howItWorks` steps.

## What helps with recruiters

- A 30–60 second demo video on the voice-controlled monitor, marked `featured: true`.
- Two or three real photos of the build (breadboard close-up, wiring, the laptop answering).
- A **source code** link, and the two write-up sections already stubbed in `content.js`:
  the hardest bug you fixed and what you'd build next.
- Your site address on your résumé header and in LinkedIn's **Featured** section.
