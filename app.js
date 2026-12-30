(() => {
  const P = window.PROFILE;
  const $ = (s) => document.querySelector(s);
  const out = $("#output"), input = $("#input"), term = $("#terminal"), ghost = $("#ghost");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const cmd = (c, label) => `<span class="cmd" data-cmd="${esc(c)}">${esc(label || c)}</span>`;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const RANK = { Expert: 4, Advanced: 3, Proficient: 2, Familiar: 1 };
  const meter = (lvl, animate) => `<div class="meter" title="${esc(P.skillLevels?.[lvl] || lvl)}">${[1, 2, 3, 4].map((i) => `<i class="${i <= (RANK[lvl] || 0) ? (animate ? "pending" : "on") : ""}" style="transition-delay:${i * 90}ms"></i>`).join("")}</div>`;
  const levelTag = (lvl) => `<span class="lvl lvl-${esc(lvl).toLowerCase()}">${esc(lvl)}</span>`;
  const skillRow = (nameHtml, lvl, animate) => `<div class="skill-row">${nameHtml}${meter(lvl, animate)}${levelTag(lvl)}</div>`;
  const years = () => {
    const ms = Date.now() - new Date(P.careerStart).getTime();
    return Math.floor(ms / (365.25 * 864e5));
  };

  const PROMPT = `<span class="p1">${P.handle}</span><span class="p2">@agent ❯</span>`;
  $("#promptLabel").innerHTML = PROMPT;

  // ── output helpers ────────────────────────────────────────
  function print(html, cls = "") {
    const div = document.createElement("div");
    div.className = "block " + cls;
    div.innerHTML = html;
    out.appendChild(div);
    scroll();
    return div;
  }
  const scroll = () => requestAnimationFrame(() => (term.scrollTop = term.scrollHeight));
  const echo = (text) => print(`<span class="prompt">${PROMPT}</span> <span class="echo"><b>${esc(text)}</b></span>`, "line");

  // ── commands ──────────────────────────────────────────────
  const COMMANDS = {
    help: {
      desc: "List all commands",
      run() {
        const rows = Object.entries(COMMANDS)
          .filter(([, c]) => !c.hidden)
          .map(([k, c]) => `  ${cmd(k).padEnd(0)}${" ".repeat(Math.max(2, 14 - k.length))}<span class="c-muted">${esc(c.desc)}</span>`)
          .join("\n");
        return `<div class="h">Available commands</div><div class="line">${rows}</div>
<div class="line c-muted">
Tips: click any <span class="c-yellow">yellow</span> text to run it · try ${cmd("ask what does akash do with agentforce?", "ask &lt;question&gt;")} · try ${cmd("soql SELECT Name, Issuer FROM Certification__c", "soql SELECT …")}</div>`;
      },
    },

    whoami: {
      desc: "Who is Kumar Akash?",
      run() {
        const certCount = P.certifications.length;
        return `<div class="neofetch">
<div class="avatar"><span>KA</span></div>
<div>
<div class="bold c-blue" style="font-size:18px">${esc(P.name)}</div>
<div class="c-muted">${"─".repeat(36)}</div>
<div class="kv"><span>Role</span><span>${esc(P.title)}</span></div>
<div class="kv"><span>Org</span><span>${esc(P.company)}</span></div>
<div class="kv"><span>Location</span><span>${esc(P.location)}</span></div>
<div class="kv"><span>Experience</span><span>${years()}+ years (since Jan 2021)</span></div>
<div class="kv"><span>Certs</span><span>${certCount} (${cmd("certs", "view")})</span></div>
<div class="kv"><span>Focus</span><span>Agentforce · Data Cloud · Service Cloud · Apex · LWC</span></div>
<div class="kv"><span>Languages</span><span>${P.languages.map(esc).join(", ")}</span></div>
<div style="margin-top:10px">${esc(P.summary)}</div>
<div style="margin-top:10px" class="c-muted">Next: ${cmd("experience")} · ${cmd("skills")} · ${cmd("projects")} · ${cmd("contact")}</div>
</div></div>`;
      },
    },

    experience: {
      desc: "Career timeline (click a role to expand)",
      run(args) {
        const q = args.join(" ").toLowerCase();
        const jobs = P.experience.filter((j) => !q || (j.company + j.role + j.id).toLowerCase().includes(q));
        if (!jobs.length) return `<span class="c-red">No role matches "${esc(q)}".</span>`;
        return `<div class="h">Career timeline</div><div class="timeline">${jobs
          .map((j, i) => `
<div class="job ${j.end === "Present" ? "current" : ""} ${i === 0 || q ? "open" : ""}" data-job>
  <div><span class="role">${esc(j.role)}</span> <span class="c-blue">@ ${esc(j.company)}</span> <span class="toggle">[${i === 0 || q ? "−" : "+"}]</span></div>
  <div class="meta">${esc(j.start)} → ${esc(j.end)} · ${esc(j.location)}${j.end === "Present" ? ' · <span class="c-green">● current</span>' : ""}</div>
  <div class="details">
    ${j.highlights.map(([t, d]) => `<div class="bullet"><span class="c-cyan">${esc(t)}:</span> ${esc(d)}</div>`).join("")}
    <div class="tags">${j.stack.map((s) => `<span class="tag" data-cmd="skills ${esc(s)}">${esc(s)}</span>`).join("")}</div>
  </div>
</div>`).join("")}</div>
<div class="c-muted">Click a tech tag to see where else it's used.</div>`;
      },
    },

    skills: {
      desc: "Tech stack, or `skills <name>` to filter",
      run(args) {
        const q = args.join(" ").toLowerCase();
        if (q) return skillSearch(q);
        const html = Object.entries(P.skills)
          .map(([cat, list]) => `<div class="h">${esc(cat)}</div>${list
            .map(([n, v]) => skillRow(`<span><span class="cmd" data-cmd="skills ${esc(n)}">${esc(n)}</span></span>`, v, true))
            .join("")}`)
          .join("");
        setTimeout(() => document.querySelectorAll(".meter i.pending").forEach((b) => b.classList.replace("pending", "on")), 60);
        const legend = `<div class="legend">${Object.entries(P.skillLevels || {}).map(([k, d]) => `${levelTag(k)} <span class="c-muted">${esc(d)}</span>`).join("<br>")}</div>`;
        return legend + html + `<div class="c-muted" style="margin-top:8px">Click a skill to see which roles and projects used it · see also ${cmd("concepts")}</div>`;
      },
    },

    concepts: {
      desc: "Technical concepts I'm strong in",
      run() {
        return `<div class="h">Concepts I know well</div><div class="grid">${P.concepts
          .map(([n, d]) => `<div class="card"><div class="name c-cyan">${esc(n)}</div><div class="sub">${esc(d)}</div></div>`)
          .join("")}</div>`;
      },
    },

    certs: {
      desc: "Certifications & badges",
      run() {
        return `<div class="h">Certifications (${P.certifications.length})</div><div class="grid">${P.certifications
          .map((c) => `<div class="card"><div class="name"><span class="badge" style="background:${c.color}"></span>${esc(c.name)}</div><div class="sub">${esc(c.issuer)}${c.date ? " · " + esc(c.date) : ""}</div></div>`)
          .join("")}</div>
<div class="c-muted" style="margin-top:8px">Verify on <a href="${P.links.trailblazer}" target="_blank" rel="noopener">Trailblazer profile ↗</a> · see also ${cmd("courses")}</div>`;
      },
    },

    courses: {
      desc: "Courses & learning",
      run() {
        return `<div class="h">Courses</div>${P.courses
          .map(([n, by, d]) => `<div class="bullet">${esc(n)} <span class="c-muted">· ${esc(by)} · ${esc(d)}</span></div>`)
          .join("")}`;
      },
    },

    projects: {
      desc: "Projects I've built and delivered",
      run(args) {
        const q = args.join(" ").toLowerCase();
        const list = P.projects.filter((p) => !q || (p.name + p.tags.join(" ") + p.desc).toLowerCase().includes(q));
        return `<div class="h">Projects${q ? ` matching "${esc(q)}"` : ""}</div><div class="grid">${list
          .map((p) => `<div class="card"><div class="name c-cyan">${esc(p.name)}</div><div class="sub">${esc(p.date)}</div><div style="margin:6px 0">${esc(p.desc)}</div><div class="tags">${p.tags.map((t) => `<span class="tag" data-cmd="projects ${esc(t)}">${esc(t)}</span>`).join("")}</div></div>`)
          .join("")}</div>`;
      },
    },

    awards: {
      desc: "Honors & awards",
      run() {
        return `<div class="h">Honors & awards</div>${P.awards
          .map(([n, by, d]) => `<div class="bullet"><span class="c-yellow">★</span> ${esc(n)} <span class="c-muted">· ${esc(by)} · ${esc(d)}</span></div>`)
          .join("")}
<div class="h">What people say</div>${P.recommendations.map(([q, who]) => `<div class="bullet"><i>"${esc(q)}"</i> <span class="c-muted">— ${esc(who)}</span></div>`).join("")}`;
      },
    },

    education: {
      desc: "Education & activities",
      run() {
        const e = P.education;
        return `<div class="h">Education</div><div class="bold">${esc(e.degree)}</div><div class="c-muted">${esc(e.school)} · ${esc(e.grade)}</div>
${e.activities.map((a) => `<div class="bullet">${esc(a)}</div>`).join("")}`;
      },
    },

    contact: {
      desc: "Get in touch",
      run() {
        const L = P.links;
        return `<div class="h">Let's connect</div>
<div class="kv"><span>Email</span><span><a href="mailto:${L.email}">${L.email}</a> ${cmd("copy-email", "[copy]")}</span></div>
<div class="kv"><span>LinkedIn</span><span><a href="${L.linkedin}" target="_blank" rel="noopener">kumar-akash-profile ↗</a></span></div>
<div class="kv"><span>GitHub</span><span><a href="${L.github}" target="_blank" rel="noopener">Kumar-Akash-Srivastava ↗</a></span></div>
<div class="kv"><span>Trailblazer</span><span><a href="${L.trailblazer}" target="_blank" rel="noopener">akash0609 ↗</a></span></div>
<div class="kv"><span>Resume</span><span>${cmd("resume", "download PDF")}</span></div>`;
      },
    },

    "copy-email": {
      desc: "Copy email to clipboard", hidden: true,
      run() {
        navigator.clipboard?.writeText(P.links.email);
        return `<span class="c-green">✔ Copied ${esc(P.links.email)} to clipboard.</span>`;
      },
    },

    resume: {
      desc: "Download my resume (PDF)",
      run() {
        window.open(P.links.resume, "_blank");
        return `<span class="c-green">✔ Opening resume…</span> <span class="c-muted">(If it didn't open: <a href="${P.links.resume}" target="_blank">resume.pdf</a>)</span>`;
      },
    },

    ask: {
      desc: "Ask my portfolio agent anything",
      async run(args, block) {
        const q = args.join(" ").trim();
        if (!q) return agentBox(`Hi! I'm <b>Akash's Career Agent</b>, grounded on his real career data. Just type a question, no command needed. For example:<br>
${["ask what is his current role?", "ask does he know data cloud?", "ask which certifications does he have?", "ask is he open to opportunities?", "ask what did he do at tcs?"].map((s) => "• " + cmd(s)).join("<br>")}`);
        block.innerHTML = `<div class="agent"><span class="who">✦ <b>Career Agent</b></span> <span class="thinking">reasoning <span class="dots"><i></i><i></i><i></i></span></span></div>`;
        trace.step("🧠", `Planner reading utterance`);
        await sleep(700 + Math.random() * 500);
        return agentBox(answer(q));
      },
    },

    soql: {
      desc: "Query my career like a Salesforce org",
      run(args) {
        const q = args.join(" ").trim();
        if (!q) return `<div class="h">SOQL on my career</div>Objects: <span class="c-cyan">Experience__c, Certification__c, Project__c, Skill__c</span>
Examples:
• ${cmd("soql SELECT Company, Role, Start, End FROM Experience__c")}
• ${cmd("soql SELECT Name, Category FROM Skill__c WHERE Level = 'Expert'")}
• ${cmd("soql SELECT Name, Level FROM Skill__c WHERE Category = 'Agentforce & AI'")}
• ${cmd("soql SELECT Name, Tags FROM Project__c WHERE Tags LIKE '%LWC%'")}
• ${cmd("soql SELECT Name, Issuer FROM Certification__c LIMIT 5")}`;
        return runSoql(q);
      },
    },

    sf: {
      desc: "`sf org display` · `sf project deploy start`",
      async run(args, block) {
        const sub = args.join(" ").toLowerCase();
        if (sub.startsWith("org")) {
          return `<table>
<tr><th>Key</th><th>Value</th></tr>
<tr><td>Agent</td><td>${esc(P.handle)}@agent · Career Agent</td></tr>
<tr><td>Instance</td><td>${esc(P.location)}</td></tr>
<tr><td>Org Type</td><td>Production · ${years()}+ years uptime</td></tr>
<tr><td>Edition</td><td>${esc(P.title)}</td></tr>
<tr><td>Status</td><td class="c-green">Active · open to great conversations</td></tr></table>`;
        }
        if (sub.startsWith("project deploy") || sub.startsWith("deploy")) {
          const steps = ["Retrieving metadata: Apex, LWC, Flows", "Validating 10 certifications", "Running Agentforce Testing Center suites", "Grounding prompts with Data Cloud", "Deploying to Production"];
          let html = `<div class="c-muted">Deploying ${esc(P.name)} to your team…</div>`;
          for (let i = 0; i < steps.length; i++) {
            html += `<div><span class="progress">[${"█".repeat((i + 1) * 4).padEnd(20, "░")}]</span> ${steps[i]}</div>`;
            block.innerHTML = html;
            scroll();
            await sleep(450);
          }
          return html + `<div class="c-green bold">✔ Deploy succeeded. 0 errors, 100% coverage.</div><div>Next step: ${cmd("contact")}</div>`;
        }
        return `Usage: ${cmd("sf org display")} · ${cmd("sf project deploy start")}`;
      },
    },

    theme: {
      desc: "Switch theme: dark | light | matrix",
      run(args) {
        const t = (args[0] || "").toLowerCase();
        if (!["dark", "light", "matrix"].includes(t)) return `Usage: ${cmd("theme dark")} · ${cmd("theme light")} · ${cmd("theme matrix")}`;
        document.body.className = t === "dark" ? "" : "theme-" + t;
        try { localStorage.setItem("theme", t); } catch {}
        return `<span class="c-green">✔ Theme set to ${t}.</span>`;
      },
    },

    history: {
      desc: "Show command history", hidden: true,
      run() { return hist.map((h, i) => `${String(i + 1).padStart(3)}  ${esc(h)}`).join("\n") || "No history yet."; },
    },

    clear: { desc: "Clear the screen", run() { out.innerHTML = ""; return null; } },

    sudo: {
      desc: "", hidden: true,
      run(args) {
        if (args.join(" ").toLowerCase().includes("hire")) return `<span class="c-green">[sudo] permission granted.</span> Great choice. Let's talk: ${cmd("contact")}`;
        return `<span class="c-red">${esc(P.handle)} is not in the sudoers file. This incident will be reported.</span> (try <i>sudo hire akash</i>)`;
      },
    },
  };

  const ALIASES = { about: "whoami", exp: "experience", work: "experience", stack: "skills", certifications: "certs", cert: "certs", agent: "ask", projects: "projects", ls: "help", "?": "help", cls: "clear", hire: "contact", cv: "resume", edu: "education" };

  // ── skill cross-reference ─────────────────────────────────
  function skillSearch(q) {
    const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
    const n = norm(q);
    const match = (s) => norm(s).includes(n) || n.includes(norm(s));
    const skills = Object.entries(P.skills).flatMap(([cat, l]) => l.filter(([s]) => match(s)).map(([s, v]) => [s, v, cat]));
    const jobs = P.experience.filter((j) => j.stack.some(match) || j.highlights.some(([t, d]) => norm(t + d).includes(n)));
    const projs = P.projects.filter((p) => p.tags.some(match) || norm(p.desc + p.name).includes(n));
    if (!skills.length && !jobs.length && !projs.length) return `<span class="c-muted">No match for "${esc(q)}". Try ${cmd("skills")} for the full list.</span>`;
    return `<div class="h">"${esc(q)}" across my career</div>
${skills.map(([s, v, c]) => skillRow(`<span>${esc(s)} <span class="c-muted">(${esc(c)})</span></span>`, v)).join("")}
${jobs.length ? `<div class="c-cyan" style="margin-top:6px">Used at:</div>${jobs.map((j) => `<div class="bullet">${esc(j.role)} @ ${esc(j.company)} <span class="c-muted">(${esc(j.start)}–${esc(j.end)})</span> ${cmd("experience " + j.id, "[open]")}</div>`).join("")}` : ""}
${projs.length ? `<div class="c-cyan" style="margin-top:6px">Projects:</div>${projs.map((p) => `<div class="bullet">${esc(p.name)} <span class="c-muted">· ${esc(p.date)}</span></div>`).join("")}` : ""}`;
  }

  // ── mini SOQL engine ──────────────────────────────────────
  function sobjects() {
    return {
      experience__c: P.experience.map((j) => ({ Company: j.company, Role: j.role, Start: j.start, End: j.end, Location: j.location, Stack: j.stack.join(", ") })),
      certification__c: P.certifications.map((c) => ({ Name: c.name, Issuer: c.issuer, Date: c.date || "—" })),
      project__c: P.projects.map((p) => ({ Name: p.name, Date: p.date, Tags: p.tags.join(", "), Description: p.desc })),
      skill__c: Object.entries(P.skills).flatMap(([cat, l]) => l.map(([n, v]) => ({ Name: n, Category: cat, Level: v }))),
    };
  }
  function runSoql(q) {
    const m = q.match(/^select\s+(.+?)\s+from\s+(\w+)(?:\s+where\s+(.+?))?(?:\s+order\s+by\s+(\w+)(?:\s+(asc|desc))?)?(?:\s+limit\s+(\d+))?\s*;?$/i);
    if (!m) return `<span class="c-red">MALFORMED_QUERY:</span> expected <i>SELECT fields FROM Object [WHERE …] [ORDER BY f] [LIMIT n]</i>. Type ${cmd("soql")} for examples.`;
    const [, fieldsRaw, obj, where, orderBy, dir, limit] = m;
    const data = sobjects()[obj.toLowerCase()];
    if (!data) return `<span class="c-red">INVALID_TYPE:</span> sObject type '${esc(obj)}' is not supported. Try Experience__c, Certification__c, Project__c, Skill__c.`;
    const allFields = Object.keys(data[0]);
    const pick = (f) => allFields.find((a) => a.toLowerCase() === f.toLowerCase());
    let fields = fieldsRaw.trim() === "*" || /^fields\(all\)$/i.test(fieldsRaw.trim()) ? allFields : fieldsRaw.split(",").map((f) => f.trim());
    const bad = fields.find((f) => !pick(f));
    if (bad) return `<span class="c-red">INVALID_FIELD:</span> No such column '${esc(bad)}' on ${esc(obj)}. Fields: ${allFields.join(", ")}`;
    fields = fields.map(pick);
    let rows = data;
    if (where) {
      const w = where.match(/^(\w+)\s*(=|!=|like|>|<|>=|<=)\s*'?([^']*)'?$/i);
      if (!w || !pick(w[1])) return `<span class="c-red">MALFORMED_QUERY:</span> unsupported WHERE clause.`;
      const f = pick(w[1]), op = w[2].toLowerCase(), val = w[3].toLowerCase();
      rows = rows.filter((r) => {
        const v = String(r[f]).toLowerCase();
        if (op === "=") return v === val;
        if (op === "!=") return v !== val;
        if (op === "like") return new RegExp("^" + val.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, ".*").replace(/_/g, ".") + "$").test(v);
        const a = parseFloat(r[f]), b = parseFloat(val);
        return op === ">" ? a > b : op === "<" ? a < b : op === ">=" ? a >= b : a <= b;
      });
    }
    if (orderBy && pick(orderBy)) {
      const f = pick(orderBy), d = (dir || "asc").toLowerCase() === "desc" ? -1 : 1;
      rows = [...rows].sort((a, b) => (a[f] > b[f] ? d : a[f] < b[f] ? -d : 0));
    }
    if (limit) rows = rows.slice(0, +limit);
    return `<table><tr>${fields.map((f) => `<th>${esc(f)}</th>`).join("")}</tr>${rows
      .map((r) => `<tr>${fields.map((f) => `<td>${esc(r[f])}</td>`).join("")}</tr>`)
      .join("")}</table><div class="c-muted">Total number of records: ${rows.length}</div>`;
  }

  // ── portfolio "agent" (local, grounded on data.js) ────────
  const agentBox = (html) => `<div class="agent"><span class="who">✦ <b>Career Agent</b></span><div style="margin-top:4px">${html}</div></div>`;
  let lastIntent = "";
  const INTENTS = { strong: "Top Skills", current: "Current Role", tcs: "TCS History", "data cloud": "Data Cloud", agentforce: "Agentforce", cert: "Certifications", "service cloud": "Service Cloud", apex: "Development", experience: "Experience", project: "Projects", award: "Awards", hire: "Contact", educat: "Education", hello: "Greeting" };
  function answer(q) {
    const s = q.toLowerCase();
    const has = (...w) => { const ok = w.some((x) => new RegExp("\\b" + x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).test(s)); if (ok) lastIntent = INTENTS[w[0]] || w[0]; return ok; };
    lastIntent = "Out of scope";
    const cur = P.experience[0];
    if (has("tcs", "tata"))
      return `At <b>Tata Consultancy Services</b> (Jan 2021 – Jun 2024) he worked as a Salesforce Developer: object modeling, role hierarchies, LWC and async Apex automation. He also hardened virtual telecom nodes (rsyslog, chronyd, CIS-CAT). He picked up 5 awards there, including Star of the Month. ${cmd("experience tcs", "→ details")}`;
    if (has("data cloud", "datacloud", "retriever", "data stream"))
      return `Yes. He's a <b>Certified Data Cloud Consultant</b> and has ingested and harmonized real-time data streams, built retrievers and data libraries, and used them to ground Agentforce responses. ${cmd("skills data cloud", "→ see usage")}`;
    if (has("strong", "best", "expert", "top skill", "good at", "speciali"))
      return `His <b>Expert</b>-level skills (certified and used daily in client work): ${Object.values(P.skills).flat().filter(([, l]) => l === "Expert").map(([n]) => `<span class="c-cyan">${esc(n)}</span>`).join(", ")}. ${cmd("skills", "→ full skill matrix")}`;
    if (has("agentforce", "agent", "ai", "einstein", "prompt", "copilot", "llm", "genai"))
      return `Agentforce is his core specialty: <b>Certified Agentforce Specialist</b>, <b>Agentblazer Legend</b>. He builds agents, sub-agents, agent actions and prompt templates, tests them in Testing Center, and grounds them with knowledge and Data Cloud. At Salesforce this cut Average Handle Time for service teams. ${cmd("skills agentforce", "→ where he's used it")}`;
    if (has("cert", "badge", "credential", "qualif"))
      return `He holds <b>${P.certifications.length}</b> certifications, including ${P.certifications.slice(0, 4).map((c) => esc(c.name)).join(", ")}, plus AWS and Azure. ${cmd("certs", "→ all certifications")}`;
    if (has("service cloud", "omni", "whatsapp", "messaging", "miaw", "routing", "support"))
      return `He's a <b>Certified Service Cloud Consultant</b> and has set up Omni-Channel routing across WhatsApp, Slack and MIAW, plus Knowledge-Grounded Replies and Work Summaries to improve first-contact resolution.`;
    if (has("apex", "lwc", "code", "develop", "program", "soql", "trigger"))
      return `Yes, he's hands-on: <b>Platform Developer I</b> certified, with Apex (sync and async, triggers), LWC, SOQL/SOSL and REST integrations. Side projects include Track My Train and Finding Foodie in LWC. ${cmd("projects lwc", "→ LWC projects")}`;
    if (has("experience", "years", "how long", "senior"))
      return `${years()}+ years in IT since January 2021: about 3.5 years at TCS and 2.5 years at Salesforce, where he moved from Success Engineer to Senior Consultant.`;
    if (has("project", "built", "portfolio"))
      return `Highlights: Track My Train (LWC + live API), Finding Foodie (LWC recipe search), a Leave Tracking app, plus telecom security and logging projects at TCS. ${cmd("projects", "→ all projects")}`;
    if (has("award", "achiev", "recogn"))
      return `Recognitions include Star of the Month and Xcelerate Warrior at TCS, a Top 3 technical presentation, and a Top-10 startup idea at NIT Rourkela that won INR 1.5 lakh in funding. ${cmd("awards")}`;
    if (has("hire", "open", "opportunit", "contact", "email", "reach", "available", "job"))
      return `The best way to reach him is <a href="mailto:${P.links.email}">${P.links.email}</a> or <a href="${P.links.linkedin}" target="_blank" rel="noopener">LinkedIn</a>. ${cmd("contact", "→ all links")}`;
    if (has("educat", "college", "degree", "study", "university", "cgpa"))
      return `${esc(P.education.degree)} from ${esc(P.education.school)} (${esc(P.education.grade)}). He was IEEE chapter secretary there. ${cmd("education")}`;
    if (has("current", "now", "present", "role", "position", "title", "doing"))
      return `Akash is currently a <b>${esc(cur.role)}</b> at <b>${esc(cur.company)}</b> (since ${esc(cur.start)}). He's a subject matter expert for global enterprise clients, designing Agentforce solutions and leading prompt engineering with Prompt Builder. ${cmd("experience", "→ full timeline")}`;
    if (has("hello", "hi", "hey"))
      return `Hello! Ask me about Akash's role, Agentforce work, certifications, projects or how to contact him.`;
    return `I'm grounded only on Akash's portfolio data, so I don't have an answer for that. Try asking about his <span class="c-cyan">current role</span>, <span class="c-cyan">Agentforce</span>, <span class="c-cyan">Data Cloud</span>, <span class="c-cyan">certifications</span>, <span class="c-cyan">TCS</span> or <span class="c-cyan">contact</span>.`;
  }

  // ── executor ──────────────────────────────────────────────
  const hist = [];
  let hIdx = 0, busy = false;

  async function run(raw, { silent = false } = {}) {
    const line = raw.trim();
    if (!line) return;
    if (!silent) echo(line);
    hist.push(line); hIdx = hist.length;
    let [name, ...args] = line.split(/\s+/);
    name = name.toLowerCase();
    name = ALIASES[name] || name;
    let c = COMMANDS[name];
    if (!c && (args.length >= 1 || /\?$/.test(line) || !closest(name))) {
      // plain-English input → hand to the agent
      args = line.replace(/\?+$/, "").split(/\s+/).concat("?");
      name = "ask"; c = COMMANDS.ask;
    }
    if (!c) {
      const guess = closest(name);
      print(`<span class="c-red">command not found: ${esc(name)}</span>${guess ? ` · did you mean ${cmd(guess)}?` : ""} · type ${cmd("help")}`);
      return;
    }
    busy = true;
    const t0 = performance.now();
    trace.start(name === "ask" ? (args.join(" ") || "ask") : line, name);
    const block = print("");
    try {
      const res = await c.run(args, block);
      trace.finish(name, args, performance.now() - t0);
      if (res == null) block.remove(); else block.innerHTML = res;
    } catch (e) {
      block.innerHTML = `<span class="c-red">Error: ${esc(e.message)}</span>`;
    }
    busy = false;
    scroll();
    input.focus({ preventScroll: true });
  }

  function closest(w) {
    const names = Object.keys(COMMANDS).concat(Object.keys(ALIASES));
    let best = null, bd = 3;
    for (const n of names) { const d = lev(w, n); if (d < bd) { bd = d; best = ALIASES[n] || n; } }
    return best;
  }
  function lev(a, b) {
    const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++)
      for (let j = 1; j <= b.length; j++)
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return dp[a.length][b.length];
  }

  // ── input handling ────────────────────────────────────────
  const visible = () => Object.keys(COMMANDS).filter((k) => !COMMANDS[k].hidden);
  function suggestion() {
    const v = input.value;
    if (!v || v.includes(" ")) return "";
    const m = visible().find((k) => k.startsWith(v.toLowerCase()) && k !== v.toLowerCase());
    return m ? m.slice(v.length) : "";
  }
  function updateGhost() {
    const s = suggestion();
    if (!s) { ghost.textContent = ""; return; }
    const measure = document.createElement("span");
    measure.style.cssText = "visibility:hidden;position:absolute;white-space:pre;font:inherit";
    measure.textContent = input.value;
    input.parentElement.appendChild(measure);
    ghost.style.left = input.offsetLeft + measure.offsetWidth + "px";
    measure.remove();
    ghost.textContent = s;
  }

  input.addEventListener("input", updateGhost);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      if (busy) return;
      const v = input.value; input.value = ""; ghost.textContent = "";
      run(v);
    } else if (e.key === "Tab" || (e.key === "ArrowRight" && input.selectionStart === input.value.length && suggestion())) {
      e.preventDefault();
      input.value += suggestion();
      updateGhost();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (hIdx > 0) input.value = hist[--hIdx];
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      hIdx = Math.min(hist.length, hIdx + 1);
      input.value = hist[hIdx] || "";
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault(); out.innerHTML = "";
    }
  });

  // click-to-run anywhere
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-cmd]");
    if (t) { e.preventDefault(); if (!busy) run(t.dataset.cmd); return; }
    const job = e.target.closest("[data-job]");
    if (job && !e.target.closest("a")) {
      job.classList.toggle("open");
      const tg = job.querySelector(".toggle");
      if (tg) tg.textContent = job.classList.contains("open") ? "[−]" : "[+]";
      return;
    }
    if (!window.getSelection().toString() && !e.target.closest("a")) input.focus({ preventScroll: true });
  });

  // quick-command chips
  const CHIPS = [["ask", true, "✦ ask my agent"], ["whoami"], ["experience"], ["skills"], ["certs"], ["projects"], ["soql"], ["sf project deploy start", false, "deploy"], ["awards"], ["contact"], ["help"]];
  $("#chips").innerHTML = CHIPS.map(([c, accent, label]) => `<button class="chip ${accent ? "accent" : ""}" data-cmd="${c}">${label || c}</button>`).join("");

  // clock
  const tick = () => ($("#clock").textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
  tick(); setInterval(tick, 30000);

  // theme restore
  try { const t = localStorage.getItem("theme"); if (t && t !== "dark") document.body.className = "theme-" + t; } catch {}

  // ── boot sequence ─────────────────────────────────────────
  const CLOUD = String.raw`
        .--~~~--.
     .-(  ⚡      )-.
   (   agentforce    )
  (   ~~~~~~~~~~~~~~  )
   '-.______________.-'
      |  |  |  |  |
     >_ akash@sf`;

  const BANNER = String.raw`
 _  __                            _    _              _
| |/ /   _ _ __ ___   __ _ _ __  / \  | | ____ _ ___| |__
| ' / | | | '_ \` _ \ / _\` | '__|/ _ \ | |/ / _\` / __| '_ \
| . \ |_| | | | | | | (_| | |  / ___ \|   < (_| \__ \ | | |
|_|\_\__,_|_| |_| |_|\__,_|_| /_/   \_\_|\_\__,_|___/_| |_|`;

  // ── agent activity panel ──────────────────────────────────
  const TOPICS = ["Profile", "Experience", "Skills", "Certifications", "Projects", "Awards", "Education", "Contact", "Q&A", "SOQL", "Deploy"];
  const MAP = {
    whoami: ["Profile", "Get_Profile_Summary", "Profile__c"],
    experience: ["Experience", "Get_Career_Timeline", "Experience__c"],
    skills: ["Skills", "Search_Tech_Stack", "Skill__c"],
    concepts: ["Skills", "Get_Core_Concepts", "Knowledge: Concepts"],
    certs: ["Certifications", "Get_Credentials", "Certification__c"],
    courses: ["Certifications", "Get_Courses", "Course__c"],
    projects: ["Projects", "Get_Projects", "Project__c"],
    awards: ["Awards", "Get_Recognition", "Award__c"],
    education: ["Education", "Get_Education", "Education__c"],
    contact: ["Contact", "Get_Contact_Channels", "Profile__c"],
    resume: ["Contact", "Open_Resume", "Files: resume.pdf"],
    "copy-email": ["Contact", "Copy_Email", "Profile__c"],
    ask: ["Q&A", "Answer_Question_With_Knowledge", "Data Cloud retriever: career index"],
    soql: ["SOQL", "Run_SOQL_Query", "Org schema · 4 sObjects"],
    sf: ["Deploy", "Deploy_Metadata", "Career package"],
  };
  const traceEl = $("#trace"), orb = $("#orb"), stateEl = $("#agentState");
  let runs = 0, cur = null;
  $("#topics").innerHTML = TOPICS.map((t) => `<span class="topic" data-topic="${t}">${t}</span>`).join("");
  $("#stats").innerHTML = [[years() + "+", "years"], [P.certifications.length, "certs"], [P.projects.length, "projects"]]
    .map(([v, l]) => `<div class="stat"><b>${v}</b><small>${l}</small></div>`).join("");
  const trace = {
    start(label, name) {
      if (!MAP[name]) { cur = null; return; }
      runs++; $("#runCount").textContent = runs + (runs === 1 ? " run" : " runs");
      cur = document.createElement("div"); cur.className = "run";
      cur.innerHTML = `<div class="run-title">› ${esc(label.replace(/\s*\?$/, "?"))}</div>`;
      traceEl.prepend(cur);
      orb.classList.add("busy"); stateEl.textContent = "Reasoning…";
      this.step("◉", "Utterance received");
    },
    step(ic, html, cls = "") {
      if (!cur) return;
      const d = document.createElement("div");
      d.className = "step " + cls; d.innerHTML = `<span class="ic">${ic}</span><span>${html}</span>`;
      cur.appendChild(d); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add("on")));
    },
    async finish(name, args, ms) {
      const m = MAP[name];
      if (!m || !cur) return;
      const [topic, action, src] = m;
      const intent = name === "ask" && args.length ? lastIntent : topic;
      const t = topic === "Q&A" ? TOPICS.find((x) => intent.toLowerCase().includes(x.toLowerCase().slice(0, 5))) || "Q&A" : topic;
      document.querySelectorAll(".topic").forEach((el) => el.classList.toggle("hit", el.dataset.topic === t || (topic === "Q&A" && el.dataset.topic === "Q&A")));
      const steps = [
        ["🧠", `Topic classified → <b>${esc(intent)}</b>`],
        ["⚙", `Action → <b>${esc(action)}</b>`],
        ["📚", `Grounded on <b>${esc(src)}</b>`],
        ["🛡", "Trust Layer: toxicity & PII checks passed", "trust"],
        ["✓", `Response delivered · ${Math.max(42, Math.round(ms))} ms`, "ok"],
      ];
      for (const s of steps) { this.step(...s); await sleep(140); }
      orb.classList.remove("busy"); stateEl.textContent = "Idle · awaiting input";
    },
  };

  // ── animated agent network background ─────────────────────
  (function network() {
    const c = $("#net"), x = c.getContext("2d");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W, H, nodes = [], pulses = [];
    const css = (v) => getComputedStyle(document.body).getPropertyValue(v).trim();
    function size() {
      W = c.width = innerWidth * devicePixelRatio; H = c.height = innerHeight * devicePixelRatio;
      c.style.width = innerWidth + "px"; c.style.height = innerHeight + "px";
      const n = Math.round(Math.min(70, (innerWidth * innerHeight) / 18000));
      nodes = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25 * devicePixelRatio, vy: (Math.random() - .5) * .25 * devicePixelRatio, r: (Math.random() * 1.6 + .8) * devicePixelRatio, hub: Math.random() < .12 }));
    }
    function frame() {
      const a = css("--node"), b = css("--node2"), D = 150 * devicePixelRatio;
      x.clearRect(0, 0, W, H);
      for (const n of nodes) { n.x += n.vx; n.y += n.vy; if (n.x < 0 || n.x > W) n.vx *= -1; if (n.y < 0 || n.y > H) n.vy *= -1; }
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
        const p = nodes[i], q = nodes[j], d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < D) {
          x.strokeStyle = `rgba(${a},${(1 - d / D) * .35})`; x.lineWidth = devicePixelRatio * .7;
          x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(q.x, q.y); x.stroke();
          if (!still && Math.random() < .0009 && pulses.length < 14) pulses.push({ p, q, t: 0 });
        }
      }
      for (const n of nodes) {
        x.fillStyle = n.hub ? `rgba(${b},.95)` : `rgba(${a},.8)`;
        x.shadowColor = `rgba(${n.hub ? b : a},.9)`; x.shadowBlur = n.hub ? 14 : 6;
        x.beginPath(); x.arc(n.x, n.y, n.hub ? n.r * 2 : n.r, 0, 7); x.fill();
      }
      x.shadowBlur = 12; x.shadowColor = `rgba(${b},1)`;
      pulses = pulses.filter((s) => (s.t += .02) < 1);
      for (const s of pulses) {
        x.fillStyle = `rgba(${b},${1 - s.t * .5})`;
        x.beginPath(); x.arc(s.p.x + (s.q.x - s.p.x) * s.t, s.p.y + (s.q.y - s.p.y) * s.t, 2.2 * devicePixelRatio, 0, 7); x.fill();
      }
      x.shadowBlur = 0;
      if (!still) requestAnimationFrame(frame);
    }
    size(); addEventListener("resize", () => { size(); if (still) frame(); }); frame();
  })();

  async function boot() {
    const skip = new URLSearchParams(location.search).has("fast");
    const lines = [
      ["› Initializing reasoning engine…", "c-muted"],
      [`› Loading topics: Experience · Skills · Certifications · Projects · Contact`, "c-muted"],
      [`› Grounding on Data Cloud: ${P.experience.length} roles · ${P.certifications.length} certifications · ${P.projects.length} projects`, "c-muted"],
      ["› Einstein Trust Layer enabled · PII masking on", "c-purple"],
      ["✔ Career Agent is live", "c-green"],
    ];
    busy = true;
    for (const [t, c] of lines) {
      print(`<span class="${c}">${esc(t)}</span>`, "line").style.margin = "0";
      if (!skip) await sleep(260);
    }
    print(`<pre class="banner">${esc(BANNER)}</pre><div class="tagline">Agentforce · Data Cloud · Service Cloud · built for the agentic era</div>`);
    busy = false;
    await run("whoami", { silent: true });
    print(agentBox(`Hi, I'm Akash's Career Agent. <b>Ask me anything</b> in plain English, like ${cmd("ask what is his agentforce experience?", "“what is his Agentforce experience?”")} or ${cmd("ask which certifications does he have?", "“which certs does he hold?”")}. Prefer commands? Try ${cmd("help")}.`));

    // deep-link support: site.com/#experience or #skills%20apex
    const hash = decodeURIComponent(location.hash.slice(1));
    if (hash) run(hash);
    input.focus({ preventScroll: true });
  }
  boot();
})();
