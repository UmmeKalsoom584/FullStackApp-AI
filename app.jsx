/* global React, ReactDOM */
const { useEffect, useRef, useState } = React;

/* --------------------------- THEME --------------------------- */
function useTheme() {
  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "dark";
    return localStorage.getItem("proxima-theme")
      || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("proxima-theme", theme);
  }, [theme]);
  return [theme, setTheme];
}

/* --------------------------- ICONS --------------------------- */
const Arrow = () => (
  <svg className="arrow" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <path d="M2 7h10M8 3l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Sun = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
    <circle cx="7" cy="7" r="2.6"/>
    <path d="M7 1v1.4M7 11.6V13M1 7h1.4M11.6 7H13M2.7 2.7l1 1M10.3 10.3l1 1M2.7 11.3l1-1M10.3 3.7l1-1" strokeLinecap="round"/>
  </svg>
);
const Moon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
    <path d="M11.5 8.4A4.6 4.6 0 0 1 5.6 2.5 4.6 4.6 0 1 0 11.5 8.4Z" strokeLinejoin="round"/>
  </svg>
);

/* --------------------------- NAV --------------------------- */
function Nav({ theme, setTheme }) {
  return (
    <header className="nav" role="banner">
      <div className="wrap nav-row">
        <a href="#top" className="brand" aria-label="Proxima — home">
          <span className="brand-mark" />
          PROXIMA
          <span className="brand-sub">/ AI Studio</span>
        </a>
        <nav className="nav-links" aria-label="Primary">
          <a href="#services">Services</a>
          <a href="#work">Work</a>
          <a href="#process">Process</a>
          <a href="#manifesto">Manifesto</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <button
            className="theme-toggle"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            {theme === "dark" ? <Sun /> : <Moon />}
            <span>{theme === "dark" ? "Light" : "Dark"}</span>
          </button>
          <a className="cta-pill" href="#contact">
            Book a call <Arrow />
          </a>
        </div>
      </div>
    </header>
  );
}

/* --------------------------- HERO --------------------------- */
function Hero() {
  const canvasRef = useRef(null);
  const ctrlRef = useRef(null);
  const [active, setActive] = useState("aurora");

  useEffect(() => {
    if (!window.ProximaShaders || !canvasRef.current) return;
    ctrlRef.current = window.ProximaShaders.mount(canvasRef.current, "aurora");
    return () => ctrlRef.current && ctrlRef.current.destroy();
  }, []);

  const shaders = (window.ProximaShaders && window.ProximaShaders.list) || [];

  const swap = (id) => {
    setActive(id);
    ctrlRef.current && ctrlRef.current.setShader(id);
    ctrlRef.current && ctrlRef.current.burst();
  };

  return (
    <section className="hero" id="top" aria-label="Introduction">
      <div className="hero-stage" aria-hidden="true">
        <canvas ref={canvasRef} />
      </div>
      <div className="hero-vignette" aria-hidden="true" />

      <div className="hero-inner">
        <div className="hero-meta-row">
          <div className="hero-meta">
            <span className="label">Est. 2023</span>
            <span className="value">An AI agency · remote-first</span>
          </div>
          <div className="hero-meta" style={{ textAlign: "right" }}>
            <span className="label">Now accepting</span>
            <span className="value">Q3 — 2 engagements left</span>
          </div>
        </div>

        <h1 className="display hero-title">
          We build the <em>agents</em><br />
          that build the work.
        </h1>
        <p className="hero-sub">
          Proxima is an AI product studio for ambitious operators. We design,
          ship, and operate autonomous systems — agents, copilots, evals,
          retrieval, infrastructure — that turn long Monday workflows into
          quiet background processes.
        </p>
        <div className="hero-actions">
          <a className="btn btn-primary" href="#contact">Start a project <Arrow /></a>
          <a className="btn btn-ghost" href="#work">See selected work</a>
        </div>
      </div>

      <div className="dock" role="tablist" aria-label="Interactive wallpaper">
        {shaders.map((s, i) => (
          <button
            key={s.id}
            className={"dock-btn" + (active === s.id ? " is-active" : "")}
            onClick={() => swap(s.id)}
            role="tab"
            aria-selected={active === s.id}
          >
            <span className="ix">0{i + 1}</span>
            <span>{s.name}</span>
          </button>
        ))}
      </div>

      <div className="hero-hint" aria-hidden="true">
        <span className="pulse" /> move + click to play
      </div>
    </section>
  );
}

/* --------------------------- MARQUEE --------------------------- */
function Marquee() {
  const items = [
    "Multi-agent systems", "RAG infrastructure", "Voice + realtime",
    "Eval harnesses", "Custom fine-tunes", "Operator copilots",
    "Workflow automation", "Inference at scale",
  ];
  const loop = [...items, ...items];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {loop.map((t, i) => (
          <span key={i} className="marquee-item">{t}</span>
        ))}
      </div>
    </div>
  );
}

/* --------------------------- SERVICES --------------------------- */
function Services() {
  const items = [
    {
      ix: "S/01",
      title: "Agent engineering",
      copy: "Multi-step autonomous workers wired into your tools. Planning, memory, tool use, retries, observability — production-grade, not a demo.",
      tags: ["LangGraph", "Tool routing", "Memory", "Recovery"],
    },
    {
      ix: "S/02",
      title: "Retrieval & knowledge",
      copy: "Hybrid retrieval over your corpora — docs, tickets, code, drawings — with re-ranking, citations and continuous evals against ground truth.",
      tags: ["RAG", "Vector + BM25", "Rerankers", "Citations"],
    },
    {
      ix: "S/03",
      title: "Copilots & UX",
      copy: "Custom interfaces that feel inevitable — keyboard-first surfaces, streaming UI, structured outputs, and inline review states your team trusts.",
      tags: ["Streaming UI", "Inline edit", "Diff review"],
    },
    {
      ix: "S/04",
      title: "Evals & operations",
      copy: "Golden sets, regression suites, cost & latency dashboards. We make models you can ship on Friday and still sleep through the weekend.",
      tags: ["LLM-as-judge", "Drift", "Cost", "Latency"],
    },
  ];
  return (
    <section className="s wrap" id="services" aria-labelledby="services-title">
      <header className="section-head">
        <span className="eyebrow">Services / 04</span>
        <div>
          <h2 id="services-title" className="display title">
            Four practices,<br/>one studio.
          </h2>
          <p className="lede">
            We're a senior team of engineers, designers and researchers. No account
            managers — you talk to the people doing the work.
          </p>
        </div>
      </header>

      <div className="services">
        {items.map((s) => (
          <article className="service" key={s.ix}>
            <span className="ix">{s.ix}</span>
            <div>
              <h3>{s.title}</h3>
              <p>{s.copy}</p>
              <ul>{s.tags.map(t => <li key={t}>{t}</li>)}</ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/* --------------------------- WORK --------------------------- */
function CaseArt({ shader }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current || !window.ProximaShaders) return;
    const ctrl = window.ProximaShaders.mount(ref.current, shader);
    return () => ctrl.destroy();
  }, [shader]);
  return <canvas ref={ref} />;
}

function Work() {
  const cases = [
    {
      span: "span-7", shader: "metaballs",
      sector: "Fintech · Series C", year: "2025",
      title: "An audit copilot that closes books 4× faster.",
      copy: "Designed and shipped an agentic copilot that reconciles ledgers, surfaces anomalies and writes audit-ready memos with traceable citations.",
      stats: [["−72%", "Time to close"], ["98.4%", "Eval accuracy"], ["$1.2M", "ARR uplift"]],
    },
    {
      span: "span-5", shader: "plasma",
      sector: "Industrial · Public", year: "2025",
      title: "Field-ops agent across 11,000 sites.",
      copy: "Voice + RAG on 30 years of maintenance manuals. Techs ask in plain English; the agent answers with the exact page and the next action.",
      stats: [["+38%", "First-time fix"], ["2.1s", "P50 latency"]],
    },
    {
      span: "span-6", shader: "grid",
      sector: "Legal · Boutique", year: "2024",
      title: "Discovery automation for litigation teams.",
      copy: "Custom retrieval + judge-loop pipeline scoring 4M documents. Privileged review surfaces are inline, keyboard-driven and reversible.",
      stats: [["12 wk", "Engagement"], ["100k$", "Saved per matter"]],
    },
    {
      span: "span-6", shader: "light",
      sector: "Media · Streaming", year: "2024",
      title: "Editorial agent for long-form video.",
      copy: "Multi-agent producer: transcript, structure, scene split, b-roll cues. Editors review in a custom Inspector; nothing ships unsigned.",
      stats: [["6.5×", "Throughput"], ["94%", "Reviewer accept"]],
    },
  ];
  return (
    <section className="s wrap" id="work" aria-labelledby="work-title">
      <header className="section-head">
        <span className="eyebrow">Selected work / 2024 — 2025</span>
        <div>
          <h2 id="work-title" className="display title">
            Quiet systems,<br/>loud results.
          </h2>
          <p className="lede">
            A handful of recent engagements. We work in 8–16 week sprints, embed
            with your team, and leave behind production code + the playbook.
          </p>
        </div>
      </header>

      <div className="work-grid">
        {cases.map((c, i) => (
          <article className={"case " + c.span} key={i}>
            <div className="case-art" role="img" aria-label={`${c.title} — visual`}>
              <CaseArt shader={c.shader} />
            </div>
            <div className="case-meta">
              <div className="row">
                <span>{c.sector}</span>
                <span>{c.year}</span>
              </div>
              <h4>{c.title}</h4>
              <p>{c.copy}</p>
              <div className="case-stats">
                {c.stats.map(([n, l]) => (
                  <div className="stat" key={l}>
                    <span className="num">{n}</span>
                    <span className="lbl">{l}</span>
                  </div>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/* --------------------------- PROCESS --------------------------- */
function Process() {
  const steps = [
    { n: "01", t: "Discovery", w: "Week 1", p: "Map the workflow, the data, the constraints. We leave with a one-page plan and a kill-criterion." },
    { n: "02", t: "Prototype", w: "Week 2–4", p: "A working agent in your stack within ten working days. Real data, real evals, real humans testing." },
    { n: "03", t: "Production", w: "Week 5–12", p: "Hardening, retries, observability, fallbacks. We ship it inside your repos with full ownership transfer." },
    { n: "04", t: "Operate", w: "Ongoing", p: "Optional: we run the evals, model swaps, cost reviews and feature work. Or hand it off cleanly." },
  ];
  return (
    <section className="s wrap" id="process" aria-labelledby="process-title">
      <header className="section-head">
        <span className="eyebrow">Process / 04 phases</span>
        <div>
          <h2 id="process-title" className="display title">
            Twelve weeks,<br/>one decisive bet.
          </h2>
          <p className="lede">
            We don't do open-ended retainers. Every engagement has a hypothesis,
            a budget, an end date — and a way to know if it worked.
          </p>
        </div>
      </header>

      <div className="process">
        {steps.map((s) => (
          <div className="step" key={s.n}>
            <div className="num">{s.n}</div>
            <h4>{s.t}</h4>
            <p>{s.p}</p>
            <div className="when">{s.w}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* --------------------------- MANIFESTO --------------------------- */
function Manifesto() {
  return (
    <section className="s wrap" id="manifesto" aria-labelledby="manifesto-title">
      <header className="section-head">
        <span className="eyebrow">Manifesto</span>
        <div>
          <h2 id="manifesto-title" className="display title">What we believe.</h2>
        </div>
      </header>
      <div className="manifesto">
        <p>
          <span className="dim">01 —</span> The interesting work isn't the chatbot.
          It's the <em>quiet system</em> that runs at 3am and just gets it right.
        </p>
        <p>
          <span className="dim">02 —</span> Demos lie. Evals don't.
          Ship nothing you can't measure.
        </p>
        <p>
          <span className="dim">03 —</span> Latency is a feature.
          So is restraint — most of the screen should be your customer's, not ours.
        </p>
        <p>
          <span className="dim">04 —</span> Models will change every quarter.
          Build like that's <em>good news</em>.
        </p>
      </div>
    </section>
  );
}

/* --------------------------- STACK --------------------------- */
function Stack() {
  const items = [
    { name: "Claude", kind: "Model" },
    { name: "GPT-4o / 5", kind: "Model" },
    { name: "Gemini", kind: "Model" },
    { name: "Llama 3", kind: "Open weights" },
    { name: "LangGraph", kind: "Framework" },
    { name: "Modal", kind: "Inference" },
    { name: "Pinecone", kind: "Vector" },
    { name: "Turbopuffer", kind: "Vector" },
    { name: "Cohere", kind: "Reranker" },
    { name: "LangSmith", kind: "Evals" },
    { name: "Braintrust", kind: "Evals" },
    { name: "Postgres", kind: "Storage" },
  ];
  return (
    <section className="s wrap" aria-labelledby="stack-title">
      <header className="section-head">
        <span className="eyebrow">Stack / model-agnostic</span>
        <div>
          <h2 id="stack-title" className="display title">
            We're model-agnostic<br/>by design.
          </h2>
          <p className="lede">
            Frontier models are commodities on a 90-day cycle. We pick what's best
            this quarter and architect so you can swap next quarter.
          </p>
        </div>
      </header>
      <div className="stack">
        {items.map((it) => (
          <div className="tech" key={it.name}>
            <span className="kind">{it.kind}</span>
            <span className="name">{it.name}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

/* --------------------------- FAQ --------------------------- */
function FAQ() {
  const qs = [
    ["How do engagements work?", "Most projects are 8–16 weeks, fixed-scope, with a senior team of 2–4 embedded with yours. We work in your repos, in your stack, and leave behind documentation and tests. Discovery is a paid 1-week sprint that you keep regardless of whether we continue."],
    ["What does it cost?", "Discovery sprints start at $25k. Build engagements typically range $120k–$450k depending on scope, integrations and operate phase. We send a fixed-fee proposal before any commitment."],
    ["Do you sign NDAs and DPAs?", "Yes — standard. We're SOC 2 Type II in progress, will sign your paper, and can work entirely on your infrastructure (BYOC, private VPC, on-prem). PII and regulated data are routine."],
    ["What size companies do you work with?", "Series B through F1000. We're not the right fit for pre-seed. Our smallest projects are with operators inside larger orgs who own a P&L. Our largest are with C-suites running platform bets."],
    ["Do you do retainers?", "Optional 'Operate' phase after launch — typically 2–8 hours/week — for evals, model swaps, cost reviews and small features. Cancel any time."],
    ["Why is your name Proxima?", "Closest star, next era of work. Also: we believe the best AI products feel like a colleague who's nearby, not a tool you summon."],
  ];
  return (
    <section className="s wrap" id="faq" aria-labelledby="faq-title">
      <header className="section-head">
        <span className="eyebrow">Frequently asked</span>
        <div>
          <h2 id="faq-title" className="display title">Questions, answered.</h2>
        </div>
      </header>
      <div className="faq">
        {qs.map(([q, a]) => (
          <details key={q}>
            <summary>
              <span>{q}</span>
              <span className="plus" aria-hidden="true">+</span>
            </summary>
            <div className="answer">{a}</div>
          </details>
        ))}
      </div>
    </section>
  );
}

/* --------------------------- CTA + FOOTER --------------------------- */
/* --------------------------- CONTACT FORM --------------------------- */
// SMTP wiring: set FORM_ENDPOINT to your transactional-email handler
// (e.g. a Resend/SendGrid/Postmark Lambda, Formspree, or your own /api/contact
// route that turns the JSON payload into a sendMail() call). If left null,
// the form gracefully falls back to a prefilled mailto: link.
const FORM_ENDPOINT = "/api/contact";
const CONTACT_EMAIL = "umme.kalsoom584@gmail.com";

const BUDGETS = ["< $50k", "$50k — $120k", "$120k — $250k", "$250k — $500k", "$500k+"];
const PROJECTS = ["Agent build", "Copilot UX", "RAG / retrieval", "Evals & ops", "Discovery sprint", "Other"];

function CTA() {
  const [form, setForm] = useState({
    name: "", email: "", company: "", budget: "", project: "Agent build",
    message: "", website: "", // honeypot
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const pick = (k, v) => setForm({ ...form, [k]: v });

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Required";
    if (!form.email.trim()) e.email = "Required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Looks off";
    if (!form.message.trim() || form.message.trim().length < 12) e.message = "Tell us a little more";
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (form.website) return; // honeypot tripped
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    setStatus("sending");
    const payload = {
      to: CONTACT_EMAIL,
      subject: `New inquiry — ${form.project} — ${form.name}${form.company ? " @ " + form.company : ""}`,
      from: { name: form.name, email: form.email },
      meta: { company: form.company, budget: form.budget, project: form.project },
      body: form.message,
      submittedAt: new Date().toISOString(),
    };

    try {
      if (FORM_ENDPOINT) {
        const res = await fetch(FORM_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Mail server returned " + res.status);
      } else {
        // No backend wired — simulate latency so the UI feels real, then
        // hand off to the user's mail client as a graceful fallback.
        await new Promise((r) => setTimeout(r, 900));
        const subject = encodeURIComponent(payload.subject);
        const body = encodeURIComponent(
          `From: ${form.name} <${form.email}>\nCompany: ${form.company || "—"}\nProject: ${form.project}\nBudget: ${form.budget || "—"}\n\n${form.message}`
        );
        window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
      }
      setStatus("sent");
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  };

  if (status === "sent") {
    return (
      <section className="cta" id="contact" aria-labelledby="cta-title">
        <div className="cta-inner">
          <div className="form-success">
            <div className="success-ring" aria-hidden="true">
              <svg viewBox="0 0 36 36" width="36" height="36">
                <path d="M9 18 l6 6 l12 -12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="eyebrow" style={{ marginTop: 24 }}>Message sent</span>
            <h2 id="cta-title" className="display" style={{ marginTop: 12, fontSize: "clamp(40px, 6vw, 80px)" }}>
              Got it. We'll be in touch<br/>within one business day.
            </h2>
            <p style={{ color: "var(--fg-2)", marginTop: 18, maxWidth: "44ch" }}>
              A confirmation is on its way to <strong>{form.email}</strong>. If
              urgent, you can also reach us directly at{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} style={{ textDecoration: "underline" }}>{CONTACT_EMAIL}</a>.
            </p>
            <button
              className="btn btn-ghost"
              style={{ marginTop: 28 }}
              onClick={() => { setStatus("idle"); setForm({ ...form, message: "" }); }}
            >
              Send another
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="cta" id="contact" aria-labelledby="cta-title">
      <div className="cta-inner">
        <span className="eyebrow">Start something</span>
        <h2 id="cta-title" className="display" style={{ marginTop: 12 }}>
          Tell us the Monday<br/>you'd like to make quieter.
        </h2>

        <div className="contact-grid">
          <aside className="contact-side">
            <p>
              We respond within one business day. Discovery sprints typically
              kick off within 2 weeks. Email is best for first contact.
            </p>

            <div className="contact-channels">
              <a className="channel" href={`mailto:${CONTACT_EMAIL}`}>
                <span className="channel-label">Email</span>
                <span className="channel-value">{CONTACT_EMAIL}</span>
              </a>
              <a className="channel" href="#">
                <span className="channel-label">Book a call</span>
                <span className="channel-value">30 min · Calendly</span>
              </a>
              <div className="channel">
                <span className="channel-label">Response time</span>
                <span className="channel-value">&lt; 24h on business days</span>
              </div>
              <div className="channel">
                <span className="channel-label">Office hours</span>
                <span className="channel-value">Mon–Fri · NYC · LIS · SGP</span>
              </div>
            </div>
          </aside>

          <form className="contact-form" onSubmit={submit} noValidate>
            <input
              type="text" name="website" tabIndex={-1} autoComplete="off"
              value={form.website} onChange={set("website")}
              aria-hidden="true"
              style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
            />

            <div className="field-row">
              <div className={"field" + (errors.name ? " has-error" : "")}>
                <label htmlFor="c-name">Name</label>
                <input id="c-name" type="text" value={form.name} onChange={set("name")} placeholder="Jane Operator" autoComplete="name" />
                {errors.name && <span className="field-error">{errors.name}</span>}
              </div>
              <div className={"field" + (errors.email ? " has-error" : "")}>
                <label htmlFor="c-email">Work email</label>
                <input id="c-email" type="email" value={form.email} onChange={set("email")} placeholder="jane@company.com" autoComplete="email" />
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="c-company">Company</label>
                <input id="c-company" type="text" value={form.company} onChange={set("company")} placeholder="Acme Corp" autoComplete="organization" />
              </div>
              <div className="field">
                <label htmlFor="c-budget">Budget</label>
                <select id="c-budget" value={form.budget} onChange={set("budget")}>
                  <option value="">Select a range</option>
                  {BUDGETS.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
            </div>

            <div className="field">
              <label>Project type</label>
              <div className="chip-row" role="radiogroup" aria-label="Project type">
                {PROJECTS.map((p) => (
                  <button
                    type="button" key={p} role="radio"
                    aria-checked={form.project === p}
                    className={"chip" + (form.project === p ? " is-on" : "")}
                    onClick={() => pick("project", p)}
                  >{p}</button>
                ))}
              </div>
            </div>

            <div className={"field" + (errors.message ? " has-error" : "")}>
              <label htmlFor="c-message">What Monday do you want to make quieter?</label>
              <textarea
                id="c-message" rows="5"
                value={form.message} onChange={set("message")}
                placeholder="Briefly — the workflow, the bottleneck, and what 'done' would look like."
              />
              {errors.message && <span className="field-error">{errors.message}</span>}
            </div>

            <div className="form-foot">
              <span className="form-note mono">
                Encrypted in transit · we never share or sell your information.
              </span>
              <button type="submit" className="btn btn-primary" disabled={status === "sending"}>
                {status === "sending" ? <>Sending<span className="dots"></span></> : <>Send message <Arrow /></>}
              </button>
            </div>

            {status === "error" && (
              <div className="form-banner" role="alert">
                Couldn't deliver right now. Email us directly at{" "}
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer>
      <div className="footer-grid">
        <div>
          <div className="brand" style={{ marginBottom: 16 }}>
            <span className="brand-mark" />
            PROXIMA
            <span className="brand-sub">/ AI Studio</span>
          </div>
          <p style={{ maxWidth: 36 + "ch", color: "var(--fg-2)" }}>
            An AI product studio for ambitious operators. Remote-first, with
            engineers in NYC, Lisbon, and Singapore.
          </p>
        </div>
        <div>
          <h5>Studio</h5>
          <ul>
            <li><a href="#services">Services</a></li>
            <li><a href="#work">Work</a></li>
            <li><a href="#process">Process</a></li>
            <li><a href="#manifesto">Manifesto</a></li>
          </ul>
        </div>
        <div>
          <h5>Resources</h5>
          <ul>
            <li><a href="#">Field notes</a></li>
            <li><a href="#">Eval playbook</a></li>
            <li><a href="#">Hiring</a></li>
            <li><a href="#faq">FAQ</a></li>
          </ul>
        </div>
        <div>
          <h5>Contact</h5>
          <ul>
            <li><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></li>
            <li><a href="#">LinkedIn</a></li>
            <li><a href="#">GitHub</a></li>
            <li><a href="#">X / Twitter</a></li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Proxima Studio · All rights reserved</span>
        <span>Made with restraint</span>
      </div>
    </footer>
  );
}

/* --------------------------- APP --------------------------- */
function App() {
  const [theme, setTheme] = useTheme();
  return (
    <React.Fragment>
      <a href="#main" className="sr-only">Skip to content</a>
      <Nav theme={theme} setTheme={setTheme} />
      <main id="main">
        <Hero />
        <Marquee />
        <Services />
        <Work />
        <Process />
        <Manifesto />
        <Stack />
        <FAQ />
        <CTA />
      </main>
      <Footer />
    </React.Fragment>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
