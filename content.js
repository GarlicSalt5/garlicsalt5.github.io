/* =============================================================================
   content.js: every word, link and file on the site comes from this file.

   Edit it, save, refresh the page. No build step, no frameworks.

   - Text supports **bold** and [links](https://example.com).
   - Set a field to "" (or delete it) to hide it.
   - File paths are relative to the site's root folder,
     e.g. "assets/projects/voice-monitor/breadboard.jpg".
   - Work "type" picks the jumper-wire color: Engineering, Research, Venture,
     Work, Leadership, Community, Education.
   ============================================================================= */

window.SITE = {

  person: {
    name: "Ivan Preston",
    initials: "IP",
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

  hero: {
    greeting: "Hi, I'm",
    tagline: "I like to build things and feel like Iron Man.",
    statement: "Electrical engineering student at the University of Missouri, graduating May 2029. I build systems end to end: the circuit, the firmware and the AI interface on top.",
    // This project's "howItWorks" steps are wired across the top of the home page.
    featuredProject: "voice-monitor"
  },

  about: {
    paragraphs: [
      "I'm an electrical engineering student at Mizzou. My latest project, a [voice-controlled temperature and humidity monitor](project.html?id=voice-monitor), took me from breadboard wiring and C++ on a microcontroller to serial communication, Linux and a locally hosted LLM. I built and debugged every layer myself.",
      "Alongside classes, I'm a research assistant at Mizzou's Center for Medical Epidemiology & Population Health, where I collect sensitive health data under strict confidentiality protocols. I also co-founded [Tiger Drywall Repair](project.html?id=tiger-drywall), where I lead sales and client relations, and I'm vice president of Mizzou's chapter of the [Society of Hispanic Professional Engineers](project.html?id=shpe-mizzou).",
      "Before college I spent two years presenting to audiences of every size, as a preacher, a volunteer magician at city events, and a speech and debate competitor. That's where I learned to adapt a presentation to any room. In my spare time I still perform magic tricks, play video games and practice guitar."
    ],
    facts: [
      { label: "Studying",   value: "B.S. Electrical Engineering" },
      { label: "School",     value: "University of Missouri, Columbia" },
      { label: "Graduating", value: "May 2029 (expected)" },
      { label: "Based in",   value: "Columbia, Missouri" },
      { label: "Coursework", value: "Algorithm Design & Programming, Computational Thinking, Calculus I & II" },
      { label: "Member of",  value: "IEEE; SHPE Mizzou (Vice President)" }
    ]
  },

  /* Skills: add projects: ["project-id"] to show where a skill was used.
     Skills tied to a project get a filled "plugged-in" marker on the page. */
  skills: [
    { group: "Programming", items: [
      { name: "Python" },
      { name: "C" },
      { name: "C++ (embedded, Arduino)", projects: ["voice-monitor"] }
    ]},
    { group: "Hardware", items: [
      { name: "Arduino", projects: ["voice-monitor"] },
      { name: "Raspberry Pi" },
      { name: "Breadboarding", projects: ["voice-monitor"] },
      { name: "Sensor integration", projects: ["voice-monitor"] },
      { name: "Serial communication", projects: ["voice-monitor"] }
    ]},
    { group: "Tools", items: [
      { name: "MATLAB" },
      { name: "Linux", projects: ["voice-monitor"] },
      { name: "Ollama (local LLMs)", projects: ["voice-monitor"] },
      { name: "Excel, Word, PowerPoint" }
    ]},
    { group: "Professional", items: [
      { name: "Confidential data handling", where: "Research Assistant, Mizzou" },
      { name: "Sales and client relations", projects: ["tiger-drywall"] },
      { name: "Social media and photography", projects: ["tiger-drywall"] },
      { name: "Event planning", projects: ["shpe-mizzou"] },
      { name: "Public speaking", where: "Preacher; speech and debate" }
    ]}
  ],

  /* ---------------------------------------------------------------------------
     PROJECTS: each one gets its own page at project.html?id=<id>
     Media types you can attach (all optional, shown in this order):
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
      shortTitle: "Voice-controlled monitor",       // used where space is tight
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
      // Steps of the signal chain (icons: sensor, chip, usb, laptop, voice)
      chainCaption: "From sensor to answer: how my voice-controlled monitor works. The reading shown is an example.",
      howItWorks: [
        { title: "Sensor",      icon: "sensor", text: "A temperature and humidity sensor, wired on a breadboard." },
        { title: "Elegoo Uno",  icon: "chip",   text: "C++ on the microcontroller captures live readings." },
        { title: "USB serial",  icon: "usb",    text: "Readings stream to a Linux Mint laptop." },
        { title: "Ollama",      icon: "laptop", text: "A local LLM handles the voice command." },
        { title: "Answer",      icon: "voice",  text: "A reply with the real-time reading.", quote: "It's 71°F with 40% humidity in here." }
      ],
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
        // { type: "youtube", id: "YOUR_VIDEO_ID", caption: "Demo: asking the monitor for the humidity" },
        // { type: "image", src: "assets/projects/voice-monitor/breadboard.jpg", alt: "Sensor circuit on the breadboard", caption: "The sensor circuit" },
        // { type: "pdf", src: "assets/projects/voice-monitor/writeup.pdf", title: "Project write-up" }
      ],
      links: [
        // { label: "Source code", url: "https://github.com/your-username/voice-monitor" }
      ]
    },

    {
      id: "tiger-drywall",
      title: "Tiger Drywall Repair",
      type: "Venture",
      when: "Sept 2026 – Present",
      role: "Co-founder",
      summary: "A drywall repair business I co-founded and co-manage with a partner. I take customers from first contact to finished job and run our marketing.",
      skills: ["Sales", "Client relations", "Social media", "Photography", "Affiliate marketing", "Operations"],
      overview: [
        "I co-founded Tiger Drywall Repair in September 2026 and co-manage it with a partner, sharing operations and decisions."
      ],
      whatIDid: [
        "Lead sales and client relations, working with customers from first contact to finished job",
        "Run social media, project photography, and affiliate marketing to attract new clients",
        "Assist with hands-on drywall patching and repairs on job sites"
      ],
      media: [
        // { type: "image", src: "assets/projects/tiger-drywall/before.jpg", alt: "Wall damage before repair", caption: "Before" },
        // { type: "image", src: "assets/projects/tiger-drywall/after.jpg", alt: "The same wall after repair", caption: "After" }
      ],
      links: []
    },

    {
      id: "shpe-mizzou",
      title: "SHPE Mizzou",
      fullTitle: "Society of Hispanic Professional Engineers, Mizzou Chapter",
      type: "Leadership",
      when: "Aug 2026 – Present",
      role: "Vice President",
      summary: "As vice president of Mizzou's SHPE chapter, I co-lead chapter operations, host career and professional-development events, and grow membership.",
      skills: ["Leadership", "Event planning", "Outreach", "Community building"],
      overview: [
        "I'm vice president of the Mizzou chapter of the Society of Hispanic Professional Engineers (SHPE), where I co-lead chapter operations."
      ],
      whatIDid: [
        "Co-lead chapter operations, planning and hosting career and professional-development events",
        "Direct outreach to grow membership and connect students with industry opportunities",
        "Help foster an inclusive community (“familia”) for Hispanic and allied engineering students"
      ],
      media: [
        // { type: "image", src: "assets/projects/shpe-mizzou/event.jpg", alt: "SHPE career event", caption: "Career night" }
      ],
      links: []
    }
  ],

  education: {
    school: "University of Missouri, Columbia",
    degree: "Bachelor of Science in Electrical Engineering",
    when: "Expected May 2029",
    coursework: ["Algorithm Design & Programming", "Computational Thinking", "Calculus I & II"]
  },

  experience: [
    { group: "Work and research", items: [
      {
        role: "Research Assistant",
        org: "Mizzou Center for Medical Epidemiology & Population Health",
        when: "Oct 2025 – Present",
        type: "Research",
        points: [
          "Collect high volumes of sensitive, anonymous health data for epidemiological research while following strict data-security and confidentiality protocols",
          "Use structured communication with diverse participants to keep survey completion rates high"
        ]
      },
      {
        role: "Co-Founder",
        org: "Tiger Drywall Repair",
        when: "Sept 2026 – Present",
        type: "Venture",
        project: "tiger-drywall",
        points: [
          "Co-founded and co-manage a drywall business with a partner, sharing operations and decisions",
          "Lead sales and client relations, working with customers from first contact to finished job",
          "Run social media, project photography, and affiliate marketing to attract new clients",
          "Assist with hands-on drywall patching and repairs on job sites"
        ]
      },
      {
        role: "Team Member",
        org: "Panera Bread",
        when: "Jul 2026 – Present",
        type: "Work",
        points: [
          "Prepare food to standardized recipes during high-volume rushes, following food-safety rules",
          "Coordinate with kitchen and front-of-house staff to cut customer wait times at peak hours"
        ]
      }
    ]},
    { group: "Leadership and service", items: [
      {
        role: "Vice President",
        org: "Society of Hispanic Professional Engineers (SHPE), Mizzou Chapter",
        when: "Aug 2026 – Present",
        type: "Leadership",
        project: "shpe-mizzou",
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
        points: [
          "Performed interactive shows at city events, coordinating with organizers to boost attendance"
        ]
      },
      {
        role: "Preacher",
        org: "Bolivar Church of Christ",
        when: "Jan 2022 – Jan 2024",
        type: "Community",
        points: [
          "Planned and delivered structured presentations, adapting delivery to audiences of all sizes",
          "Managed event logistics, including AV/technical setup, scheduling, and live troubleshooting"
        ]
      }
    ]}
  ],

  contact: {
    lead: "I'm looking for internship opportunities and collaborative projects. Whether you have a question or just want to talk, my inbox is always open."
  },

  honors: [
    "IEEE member",
    "Missouri Boys State Delegate",
    "National Speech & Debate Association alumnus"
  ],

  site: {
    updated: "November 2026"   // shown in the footer
  }
};
