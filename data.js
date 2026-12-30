// ─────────────────────────────────────────────────────────────
//  All portfolio content lives here. Edit this file to update
//  the site — no other file needs to change.
// ─────────────────────────────────────────────────────────────
window.PROFILE = {
  name: "Kumar Akash",
  handle: "akash",
  title: "Senior Agentforce & Service Cloud Consultant",
  company: "Salesforce",
  location: "Hyderabad, India",
  careerStart: "2021-01-01",
  // Profile picture shown in the intro card and the agent panel. Set to "" to show initials instead.
  photo: "profile.jpg",
  summary:
    "Salesforce Developer and Agentforce Specialist with 5+ years in IT. I design autonomous " +
    "workflows with Agentforce and Service Cloud and unify customer data in real time with Data Cloud, and turn " +
    "complex client needs into scalable AI-driven solutions and high-performance LWC components.",
  links: {
    linkedin: "https://www.linkedin.com/in/kumar-akash-profile/",
    github: "https://github.com/Kumar-Akash-Srivastava",
    trailblazer: "https://www.salesforce.com/trailblazer/akash0609",
    resume: "resume.pdf",
  },

  experience: [
    {
      id: "sf-senior",
      company: "Salesforce",
      role: "Senior Agentforce & Service Cloud Consultant",
      start: "Dec 2025",
      end: "Present",
      location: "Hyderabad, India",
      highlights: [
        ["Architecting Agentic Solutions", "SME for global enterprise clients, designing custom and out-of-the-box Agentforce solutions for complex business logic and operational bottlenecks."],
        ["Strategic AI Adoption", "Drive adoption by educating stakeholders on where Agentforce, Prompt Builder and Generative AI meet for automated service delivery."],
        ["Complex Troubleshooting", "Lead deep-dive troubleshooting on high-priority implementation issues, building Apex and LWC workarounds for critical business gaps."],
        ["Prompt Engineering & Security", "Design and refine prompts in Prompt Builder with strong data grounding, accuracy and security across the Salesforce AI stack."],
        ["Transformational Leadership", "Guide organizations toward becoming \"Agentic Enterprises\" by identifying high-value use cases for autonomous digital labor."],
      ],
      stack: ["Agentforce", "Prompt Builder", "Einstein", "Apex", "LWC", "Service Cloud", "Data Cloud", "Agentforce ITSM", "Slack"],
    },
    {
      id: "sf-se",
      company: "Salesforce",
      role: "Success Engineer",
      start: "Jul 2024",
      end: "Nov 2025",
      location: "Hyderabad, India",
      highlights: [
        ["Agentforce Innovation", "Streamlined workflows with Agent Actions and Prompt Templates, measurably reducing Average Handle Time (AHT) and lifting agent productivity."],
        ["Data Cloud Implementation", "Ingested and harmonized real-time data streams in Data Cloud, powering personalized experiences through dynamic callouts."],
        ["Service Enablement", "Deployed Knowledge-Grounded Replies and Work Summaries to improve first-contact resolution and multilingual service quality."],
        ["Digital Engagement", "Configured Omni-Channel routing across WhatsApp, Slack and MIAW (Messaging for In-App and Web)."],
      ],
      stack: ["Agentforce", "Prompt Templates", "Data Cloud", "Einstein", "Omni-Channel", "Digital Engagement", "MIAW", "Service Cloud"],
    },
    {
      id: "tcs",
      company: "Tata Consultancy Services",
      role: "Salesforce Developer",
      start: "Jan 2021",
      end: "Jun 2024",
      location: "Hyderabad, India",
      highlights: [
        ["Full-Lifecycle Development", "Led SDLC phases across multiple Salesforce Clouds: complex object modeling, role hierarchies and custom LWC development."],
        ["Business Automation", "Automated core functions with validation rules, formulas and asynchronous Apex triggers, sharply reducing manual overhead."],
        ["Telecom Platform Engineering", "Hardened and integrated virtual telecom nodes: rsyslog remote logging, chronyd time sync, CIS-CAT security analysis and qcow2 image delivery."],
      ],
      stack: ["Apex", "LWC", "Salesforce Flow", "SOQL", "REST", "Linux", "CIS-CAT", "Git"],
    },
  ],

  // Levels: "Expert" | "Advanced" | "Proficient" | "Familiar"
  //   Expert     – certified and used daily in client work; I can design and teach it
  //   Advanced   – used in production projects; I work independently
  //   Proficient – used on real work; comfortable with docs at hand
  //   Familiar   – foundational knowledge or certification, limited production use
  skillLevels: {
    Expert: "Certified + used daily in client work; can design and teach it",
    Advanced: "Used in production projects; works independently",
    Proficient: "Used on real work; comfortable with docs at hand",
    Familiar: "Foundational knowledge or certification",
  },
  skills: {
    "Agentforce & AI": [
      ["Agentforce Development", "Expert"], ["Prompt Builder", "Expert"], ["Knowledge-Grounded Replies", "Expert"],
      ["Sub-Agents", "Advanced"], ["Agentforce Testing Center", "Advanced"], ["Employee Agent", "Advanced"],
      ["IT Service Agent", "Advanced"], ["Einstein Copilot", "Advanced"], ["MCP", "Familiar"],
    ],
    "Data Cloud": [
      ["Data Streams", "Advanced"], ["Retrievers", "Advanced"], ["Data Library", "Advanced"], ["Einstein Studio", "Proficient"],
    ],
    "Salesforce Platform": [
      ["Service Cloud", "Expert"], ["Omni-Channel Routing", "Expert"], ["Digital Engagement", "Advanced"],
      ["Salesforce Flow", "Advanced"], ["Agentforce ITSM", "Proficient"],
    ],
    "Development": [
      ["Apex", "Advanced"], ["LWC", "Advanced"], ["SOQL / SOSL", "Advanced"], ["REST Integrations", "Proficient"],
    ],
    "Tools & Cloud": [
      ["VS Code", "Advanced"], ["Workbench", "Advanced"], ["Salesforce Inspector", "Advanced"], ["Git", "Proficient"],
      ["Linux", "Proficient"], ["AWS", "Familiar"], ["Azure", "Familiar"],
    ],
  },

  concepts: [
    ["Agentic AI design", "Topics, actions, sub-agents and guardrails for autonomous agents that resolve real work."],
    ["Grounding & RAG", "Grounding prompts with Data Cloud retrievers and knowledge so answers stay accurate and on-policy."],
    ["Prompt engineering", "Prompt templates with merge fields, flows and Apex grounding; testing and iteration in Testing Center."],
    ["Service operations", "Omni-Channel routing, messaging channels, case lifecycle, AHT and FCR as success metrics."],
    ["Apex patterns", "Trigger frameworks, bulkification, sync vs. async (Queueable, Batch, Future), governor limits."],
    ["Integration", "REST callouts, named credentials, real-time data ingestion and dynamic callouts."],
    ["Security", "Einstein Trust Layer, data masking, CIS-CAT hardening and secure logging practices."],
  ],

  certifications: [
    { name: "Agentforce Specialist", issuer: "Salesforce", color: "#0176d3" },
    { name: "Data Cloud Consultant", issuer: "Salesforce", color: "#0176d3" },
    { name: "Service Cloud Consultant", issuer: "Salesforce", color: "#0176d3" },
    { name: "AI Associate", issuer: "Salesforce", date: "Nov 2024", color: "#0176d3" },
    { name: "Platform Developer I", issuer: "Salesforce", date: "Mar 2024", color: "#0176d3" },
    { name: "Platform App Builder", issuer: "Salesforce", color: "#0176d3" },
    { name: "Platform Administrator", issuer: "Salesforce", date: "Dec 2023", color: "#0176d3" },
    { name: "Salesforce Certified AIforce Foundations", issuer: "Salesforce", date: "Dec 2026", color: "#0176d3" },
    { name: "Agentblazer Legend", issuer: "Salesforce Trailhead", color: "#9050e9" },
    { name: "AWS Certified Cloud Practitioner", issuer: "Amazon Web Services", date: "Aug 2023", color: "#ff9900" },
    { name: "Azure Fundamentals", issuer: "Microsoft", date: "Mar 2023", color: "#0078d4" },
  ],

  courses: [
    ["Claude 101", "Anthropic", "2026"],
    ["Ultimate AWS Certified Cloud Practitioner", "Udemy", "Jun 2023"],
    ["Salesforce 101: Introduction to Salesforce", "AdminToArchitect.com", "Dec 2022"],
    ["Beginning C++ Programming", "Udemy", "May 2021"],
    ["Android Development", "Appeteria Technologies", "Jun 2018"],
    ["Business English Communication: Vantage (score 180)", "British Council", "Mar 2018"],
  ],

  projects: [
    { name: "Track My Train", date: "Jun 2024", tags: ["LWC", "REST API"], desc: "LWC that fetches and displays live train running status through an external API callout." },
    { name: "Finding Foodie", date: "Mar–Apr 2024", tags: ["LWC", "REST API"], desc: "Recipe search app in LWC with a \"surprise me\" random-recipe button, powered by a REST API." },
    { name: "Leave Tracking Application", date: "Feb–Mar 2024", tags: ["LWC", "Apex", "Salesforce"], desc: "End-to-end leave request and approval tracker built on core Salesforce concepts and LWC." },
    { name: "Client Software Integration", date: "Jan–Mar 2023", tags: ["Telecom", "qcow2", "Testing"], desc: "Built qcow2 images, deployed them to the node stack, and ran regression, UAT and SUT before release." },
    { name: "CIS-CAT Security Hardening", date: "Jul–Dec 2022", tags: ["Security", "Linux"], desc: "Root-cause analysis of failed CIS-CAT checks on telecom nodes, with hardening recommendations." },
    { name: "Chronyd Enablement", date: "Nov 2021–Jun 2022", tags: ["Linux", "Telecom"], desc: "Replaced NTP with chronyd for more accurate GPS time sync across virtual nodes." },
    { name: "CIS-CAT / GDPR Quick Study", date: "Dec 2021–Feb 2022", tags: ["Compliance"], desc: "One-page compliance report for virtual Base Station Controller (BSC) nodes." },
    { name: "Rsyslog Remote Logging", date: "Mar–Oct 2021", tags: ["Linux", "Security"], desc: "Streamed logs to a remote server in real time instead of local storage, improving security posture." },
  ],

  awards: [
    ["Top 3 Technical Presentation (Android Development)", "TCS", "Aug 2023"],
    ["Gen N Transformation Associate", "TCS", "May 2023"],
    ["TCS Xcelerate Warrior", "TCS", "Jan 2023"],
    ["Elevate Wings: Art of Articulation", "TCS", "Nov 2022"],
    ["Star of the Month", "TCS", "May 2022"],
    ["Start Up Hunt: Top 10 idea, INR 1.5 lakh funding + incubation", "NIT Rourkela", "Nov 2018"],
  ],

  education: {
    degree: "B.Tech (Honours), Computer Science & Engineering",
    school: "Gandhi Institute of Engineering and Technology (GIET), Gunupur, Odisha",
    grade: "CGPA 8.65",
    activities: [
      "Secretary, IEEE GIET student chapter (2019–2021)",
      "Founding member, Android & IoT Club and Data Science Club",
      "Member, Odisha Oracle Users Group",
      "Emcee of the annual tech fest for 4 years",
    ],
  },

  recommendations: [
    ["His expertise in Agentforce is unmatched.", "Piyus"],
    ["Good at work, fast learner, and keeps hustling.", "Ankit Kumar"],
  ],

  languages: ["English (professional)", "Hindi (native)"],
};
