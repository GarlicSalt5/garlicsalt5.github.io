/* =============================================================================
   content.js: every word, link and file on the site comes from this file.

   Edit it, save, refresh the page. No build step, no frameworks.

   - Text supports **bold** and [links](https://example.com).
     A link to "#tiger-drywall" jumps to that entry on the home page.
   - Set a field to "" (or delete it) to hide it.
   - File paths are relative to the site's root folder,
     e.g. "assets/projects/voice-monitor/breadboard.jpg".

   The home page shows, in this order: intro (with the signal trace),
   01 Projects, 02 Skills, 03 Experience, 04 About, 05 Contact. The menu at the
   top links to each one.

   "type" picks a role's color on the Experience timeline: Engineering (cyan),
   Research (magenta), Venture (green), Work (orange), Leadership (yellow),
   Community (violet), Education (white).
   ============================================================================= */

window.SITE = {

  person: {
    name: "Ivan Preston",
    headline: "Electrical Engineering Student",
    school: "University of Missouri",
    degree: "B.S. Electrical Engineering",
    graduation: "May 2029",
    location: "Columbia, Missouri",
    email: "IvanPrestonEngineering@gmail.com",
    phone: "",                    // "" hides your phone number
    linkedin: "https://www.linkedin.com/in/ivanpreston",
    github: "",                                 // e.g. "https://github.com/your-username"
    resume: "assets/docs/Ivan-Preston-Resume.pdf",
    photo: "assets/img/ivan.jpg",               // headshot ("" hides it)
    youtube: "https://youtube.com/@ivanpmagic", // magic channel ("" hides it)
    status: "Open to engineering internships"   // "" hides the green status light
  },

  // The first screen: status light, greeting, name, this one line, then degree,
  // school, graduation date and location (from "person"), the résumé, email and
  // LinkedIn buttons, and the signal trace.
  hero: {
    greeting: "Hi, I'm",
    statement: "I like to build things."
  },

  // Near the bottom of the page, above Contact.
  // Near the bottom of the page, above Contact.
  about: {
    paragraphs: [
      "I enjoy learning about and creating things that make me feel like Iron Man. Outside of class, I run [Tiger Drywall Repair](#tiger-drywall), a drywall business I co-founded, and serve as vice president of Mizzou's [SHPE chapter](#shpe-mizzou). In my free time I like to play video games, perform magic tricks, spend time with friends, and read."
    ]
  },// The first entry on the Experience timeline.
  education: {
    school: "University of Missouri, Columbia",
    degree: "Bachelor of Science in Electrical Engineering",
    when: "Expected May 2029",
    coursework: ["Algorithm Design & Programming", "Computational Thinking", "Calculus I & II"]
  },

  /* ---------------------------------------------------------------------------
     PROJECTS: each one gets a card on the home page and its own page at
     project.html?id=<id>. Media you can attach (all optional):
       { type: "youtube", id: "VIDEO_ID", caption: "..." }
       { type: "vimeo",   id: "VIDEO_ID", caption: "..." }
       { type: "video",   src: "assets/projects/<id>/demo.mp4", poster: "...jpg", caption: "..." }
       { type: "image",   src: "assets/projects/<id>/photo.jpg", alt: "...", caption: "..." }
       { type: "pdf",     src: "assets/projects/<id>/report.pdf", title: "...", caption: "..." }
       { type: "file",    src: "assets/projects/<id>/code.zip", title: "..." }
     Add featured: true to one video to show it at the top of the project page
     instead of the cover image. Keep video files under ~50 MB (GitHub's limit is
     100 MB per file); YouTube or Vimeo is better for anything longer.
     Links (buttons at the top of the project page):
       { label: "Source code", url: "https://github.com/..." }
     ------------------------------------------------------------------------ */
  projects: [
    {
      id: "voice-monitor",
      title: "Voice-Controlled Temperature & Humidity Monitor",
      type: "Engineering",
      when: "Fall 2026",
      role: "Solo build: circuit, firmware and voice interface",
      summary: "A breadboard sensor circuit on an Elegoo Uno that streams live readings to a Linux laptop, where a locally hosted LLM answers spoken questions with real-time values.",
      builtWith: ["Elegoo Uno (Arduino-compatible)", "C++", "USB serial", "Linux Mint", "Ollama"],
      skills: ["Embedded C++", "Sensor integration", "Breadboarding", "Serial communication", "Linux", "Local LLMs", "Debugging"],
      cover: {
        src: "assets/projects/voice-monitor/cover.svg",
        alt: "Illustration of the build: a temperature and humidity sensor on a breadboard, wired to an Elegoo Uno that connects over USB to a laptop answering a spoken question."
      },
      overview: [
        "This project connects a hardware sensor to a conversational interface. A temperature and humidity sensor wired on a breadboard feeds an Elegoo Uno, an Arduino-compatible microcontroller programmed in C++. The Uno streams live readings over USB serial to a Linux Mint laptop, where a voice-command interface built on a locally hosted LLM (Ollama) answers questions with the real-time readings in natural language.",
        "I built and debugged every layer myself, from the circuit wiring to the AI voice interface."
      ],
      // The steps from sensor to answer, shown as a row on the project page
      howItWorks: [
        { title: "Sensor",     text: "A temperature and humidity sensor, wired on a breadboard." },
        { title: "Elegoo Uno", text: "C++ on the microcontroller captures live readings." },
        { title: "USB serial", text: "Readings stream to a Linux Mint laptop." },
        { title: "Ollama",     text: "A local LLM handles the voice command." },
        { title: "Answer",     text: "A reply with the real-time reading.", quote: "It's 71°F with 40% humidity in here." }
      ],
      howItWorksNote: "The reading shown is an example.",
      whatIDid: [
        "Wired a temperature and humidity sensor circuit on a breadboard with an Elegoo Uno (Arduino-compatible) microcontroller, programming it in C++ to capture live readings",
        "Streamed readings to a Linux Mint laptop over USB serial and built a voice-command interface on a locally hosted LLM (Ollama) that answers with real-time readings in natural language",
        "Independently built and debugged every layer, from circuit wiring to the AI voice interface"
      ],
      // Extra write-up sections. Recruiters love these, so fill them in:
      sections: [
        // { heading: "The hardest bug", paragraphs: ["What broke, how you found it, how you fixed it."] },
        // { heading: "What I'd build next", bullets: ["Log readings over time", "Add a second sensor"] }
      ],
      media: [
        // { type: "youtube", id: "YOUR_VIDEO_ID", caption: "Demo: asking the monitor for the humidity", featured: true },
        // { type: "image", src: "assets/projects/voice-monitor/breadboard.jpg", alt: "Sensor circuit on the breadboard", caption: "The sensor circuit" },
        // { type: "pdf", src: "assets/projects/voice-monitor/writeup.pdf", title: "Project write-up" }
      ],
      links: [
        // { label: "Source code", url: "https://github.com/your-username/voice-monitor" }
      ]
    }
  ],

  /* ---------------------------------------------------------------------------
     EXPERIENCE: a timeline, in groups, shown in the order listed here.
     id: gives an entry an address, so "#tiger-drywall" links straight to it.
     brief: true shows a role on one line, without its bullet points.
     ------------------------------------------------------------------------ */
  experience: [
    { group: "Work and research", items: [
      {
        id: "panera",
        role: "Team Member",
        org: "Panera Bread",
        when: "Jul 2026 – Present",
        type: "Work",
        points: [
          "Prepare food to standardized recipes during high-volume rushes, following food-safety rules",
          "Coordinate with kitchen and front-of-house staff to cut customer wait times at peak hours"
        ]
      },
      {
        id: "tiger-drywall",
        role: "Co-Founder",
        org: "Tiger Drywall Repair",
        when: "Sept 2026 – Present",
        type: "Venture",
        points: [
          "Co-founded and co-manage a drywall business with a partner, sharing operations and decisions",
          "Lead sales and client relations, working with customers from first contact to finished job",
          "Run social media, project photography, and affiliate marketing to attract new clients",
          "Assist with hands-on drywall patching and repairs on job sites"
        ]
      },
      {
        id: "research",
        role: "Research Assistant",
        org: "Mizzou Center for Medical Epidemiology & Population Health",
        when: "Oct 2025 – Present",
        type: "Research",
        points: [
          "Collect high volumes of sensitive, anonymous health data for epidemiological research while following strict data-security and confidentiality protocols",
          "Use structured communication with diverse participants to keep survey completion rates high"
        ]
      }
    ]},
    { group: "Leadership and service", items: [
      {
        id: "shpe-mizzou",
        role: "Vice President",
        org: "Society of Hispanic Professional Engineers (SHPE), Mizzou Chapter",
        when: "Aug 2026 – Present",
        type: "Leadership",
        points: [
          "Co-lead chapter operations, planning and hosting career and professional-development events",
          "Direct outreach to grow membership and connect students with industry opportunities",
          "Help foster an inclusive community (“familia”) for Hispanic and allied engineering students"
        ]
      },
      {
        role: "Volunteer Magician",
        org: "City of Bolivar",
        when: "Aug 2022 – Apr 2024",
        type: "Community",
        brief: true,
        points: [
          "Performed interactive shows at city events, coordinating with organizers to boost attendance"
        ]
      },
      {
        role: "Preacher",
        org: "Bolivar Church of Christ",
        when: "Jan 2022 – Jan 2024",
        type: "Community",
        brief: true,
        points: [
          "Planned and delivered structured presentations, adapting delivery to audiences of all sizes",
          "Managed event logistics, including AV/technical setup, scheduling, and live troubleshooting"
        ]
      }
    ]}
  ],

  // Shown under the Experience timeline.
  honors: [
    "IEEE member",
    "Missouri Boys State Delegate",
    "National Speech & Debate Association alumnus"
  ],

  skills: [
    { group: "Programming", items: ["Python", "C", "C++ (embedded, Arduino)"] },
    { group: "Hardware", items: ["Arduino", "Raspberry Pi", "Breadboarding", "Sensor integration", "Serial communication"] },
    { group: "Tools", items: ["MATLAB", "Linux", "Ollama (local LLMs)", "Excel, Word, PowerPoint"] },
    { group: "Professional", items: ["Confidential data handling", "Sales and client relations", "Social media and photography", "Event planning", "Public speaking"] }
  ],

  contact: {
    lead: "I'm looking for internship opportunities and collaborative projects. Whether you have a question or just want to talk, my inbox is always open :)"
  },

  site: {
    updated: "December 2026"   // shown in the footer
  }
};
