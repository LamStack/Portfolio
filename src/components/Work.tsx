"use client";

import Image from "next/image";
import { useState } from "react";
import { auctor, projects } from "@/data/projects";
import { GitHubIcon, ExternalIcon, PlusIcon } from "./Icons";

const engines = ["Code", "SQL", "Sales", "Soft skills", "Report"] as const;
type Engine = (typeof engines)[number];

function CodeEngine() {
  const [ran, setRan] = useState(false);
  return (
    <>
      <p className="console__caption">A backend candidate gets a real editor and real tests.</p>
      <div className="code" aria-label="Code sample">
        <span className="k">function</span> <span className="n">dedupeOrders</span>(orders) {"{\n"}
        {"  "}<span className="k">const</span> seen = <span className="k">new</span> Set();{"\n"}
        {"  "}<span className="k">return</span> orders.filter((o) =&gt; {"{\n"}
        {"    "}<span className="k">if</span> (seen.has(o.id)) <span className="k">return</span> false;{"\n"}
        {"    "}seen.add(o.id);{"\n"}
        {"    "}<span className="k">return</span> true;{"\n"}
        {"  "}{"});\n"}
        {"}"}
      </div>
      <div className="tests" aria-live="polite">
        {["keeps first copy", "empty list", "10k orders under 50ms", "keeps order"].map((t) => (
          <span key={t} className={ran ? "pass" : ""}>
            {ran ? "Passed: " : ""}
            {t}
          </span>
        ))}
      </div>
      <div className="actions" style={{ marginTop: "1.25rem" }}>
        <button type="button" className="btn btn--small" style={{ borderColor: "rgba(255,255,255,.4)", color: "#fff" }} onClick={() => setRan(true)} disabled={ran}>
          {ran ? "4 of 4 tests passed" : "Run tests"}
        </button>
      </div>
    </>
  );
}

function SqlEngine() {
  return (
    <>
      <p className="console__caption">A data candidate queries a live sandbox database.</p>
      <div className="code">
        <span className="k">SELECT</span> region, <span className="k">SUM</span>(total) <span className="k">AS</span> revenue{"\n"}
        <span className="k">FROM</span> orders{"\n"}
        <span className="k">WHERE</span> created_at &gt;= <span className="s">&apos;2026-01-01&apos;</span>{"\n"}
        <span className="k">GROUP BY</span> region{"\n"}
        <span className="k">ORDER BY</span> revenue <span className="k">DESC</span>;
      </div>
      <table className="sql-table">
        <thead>
          <tr>
            <th>region</th>
            <th>revenue</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>Capital</td><td>48,210.500</td></tr>
          <tr><td>Muharraq</td><td>31,904.250</td></tr>
          <tr><td>Northern</td><td>27,118.000</td></tr>
        </tbody>
      </table>
    </>
  );
}

const salesChoices = [
  { t: "I can knock 20% off today if you sign now.", f: "Fast close, but you just gave away margin without learning anything." },
  { t: "What does your current setup cost you when it breaks?", f: "Strong. You moved the conversation from price to value." },
  { t: "Our competitors are much worse, honestly.", f: "Risky. The client hears you attacking instead of listening." },
];

function SalesEngine() {
  const [pick, setPick] = useState<number | null>(null);
  return (
    <>
      <p className="console__caption">A sales candidate handles a branching client conversation.</p>
      <div className="chat">
        <div className="bubble">Your price is 20% higher than what we pay now. Why would we switch?</div>
        {pick !== null && <div className="bubble bubble--me">{salesChoices[pick].t}</div>}
        {pick !== null && (
          <div className="bubble" role="status">
            <strong>Scored: </strong>
            {salesChoices[pick].f}
          </div>
        )}
      </div>
      {pick === null ? (
        <div className="choices">
          {salesChoices.map((c, i) => (
            <button key={i} type="button" className="choice" onClick={() => setPick(i)}>
              {c.t}
            </button>
          ))}
        </div>
      ) : (
        <div className="actions" style={{ marginTop: "1rem" }}>
          <button type="button" className="btn btn--small" style={{ borderColor: "rgba(255,255,255,.4)", color: "#fff" }} onClick={() => setPick(null)}>
            Try another reply
          </button>
        </div>
      )}
    </>
  );
}

const startTasks = ["Reply to the angry client", "Fix the failing deploy", "Prep tomorrow's demo", "Answer HR's form"];

function SoftEngine() {
  const [list, setList] = useState(startTasks);
  const move = (i: number, d: -1 | 1) => {
    const next = [...list];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    setList(next);
  };
  const good = list[0] === "Fix the failing deploy" && list[1] === "Reply to the angry client";
  return (
    <>
      <p className="console__caption">It&apos;s 9 AM. Put these in the order you&apos;d handle them.</p>
      <ol className="order-list">
        {list.map((t, i) => (
          <li key={t}>
            <span className="rank">{i + 1}</span>
            {t}
            <span className="move">
              <button type="button" aria-label={`Move ${t} up`} disabled={i === 0} onClick={() => move(i, -1)}>
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 8l4-4 4 4" stroke="currentColor" strokeWidth="1.8" fill="none" /></svg>
              </button>
              <button type="button" aria-label={`Move ${t} down`} disabled={i === list.length - 1} onClick={() => move(i, 1)}>
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.8" fill="none" /></svg>
              </button>
            </span>
          </li>
        ))}
      </ol>
      <p className="console__caption" style={{ marginTop: "1rem", marginBottom: 0 }} role="status">
        {good
          ? "Nice. Production first, then the person who's waiting. That's what most hiring managers pick."
          : "Auctor scores the order and the time you took, not just the final answer."}
      </p>
    </>
  );
}

const report = [
  { k: "Problem solving", v: 86 },
  { k: "Code quality", v: 78 },
  { k: "Communication", v: 91 },
  { k: "Prioritizing", v: 72 },
  { k: "Data reasoning", v: 81 },
];

function ReportEngine() {
  return (
    <>
      <p className="console__caption">Every run ends in a skill report the hiring team can compare.</p>
      <div className="report">
        <div className="report__rank">
          <b>Top 12%</b>
          <span>on the Backend track, sample candidate</span>
        </div>
        {report.map((r, i) => (
          <div className="bar" key={r.k}>
            <span>{r.k}</span>
            <span className="bar__track">
              <span className="bar__fill" style={{ display: "block", width: `${r.v}%`, animationDelay: `${i * 70}ms` }} />
            </span>
            <span className="bar__val">{r.v}</span>
          </div>
        ))}
      </div>
    </>
  );
}

function Console() {
  const [tab, setTab] = useState<Engine>("Code");
  return (
    <div className="console">
      <div className="console__tabs" role="tablist" aria-label="Auctor engines">
        {engines.map((e) => (
          <button
            key={e}
            type="button"
            role="tab"
            id={`tab-${e}`}
            aria-selected={tab === e}
            aria-controls="auctor-panel"
            className="console__tab"
            onClick={() => setTab(e)}
          >
            {e}
          </button>
        ))}
      </div>
      <div className="console__panel" role="tabpanel" id="auctor-panel" aria-labelledby={`tab-${tab}`} key={tab}>
        {tab === "Code" && <CodeEngine />}
        {tab === "SQL" && <SqlEngine />}
        {tab === "Sales" && <SalesEngine />}
        {tab === "Soft skills" && <SoftEngine />}
        {tab === "Report" && <ReportEngine />}
      </div>
    </div>
  );
}

export function Work() {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <section id="work" className="section" aria-labelledby="work-title" style={{ background: "var(--paper)" }}>
      <div className="wrap">
        <div className="section-head">
          <h2 id="work-title" className="section-title">Things I&apos;ve built</h2>
          <p className="section-lede">One company in progress, a few prizes, and a lot of weekends.</p>
        </div>

        <div className="flagship">
          <div>
            <Image className="flagship__logo" src="/images/auctor-mark.png" alt="" width={64} height={64} />
            <h3 className="flagship__name">{auctor.name}</h3>
            <p className="flagship__tagline">{auctor.tagline}</p>
            <p className="flagship__desc">{auctor.description}</p>
            <div className="flagship__meta">
              <span>
                <b>Role</b> {auctor.role}
              </span>
              <span>
                <b>Recognition</b> {auctor.highlight}
              </span>
              <span>
                <b>Built with</b> {auctor.tags.join(", ")}
              </span>
            </div>
            <div className="actions">
              <a className="btn btn--solid" href={auctor.live} target="_blank" rel="noreferrer">
                <ExternalIcon />
                Open Auctor
              </a>
              <a className="btn" href={auctor.repo} target="_blank" rel="noreferrer">
                <GitHubIcon />
                Code
              </a>
            </div>
          </div>
          <Console />
        </div>

        <ul className="index" aria-label="More projects">
          {projects.map((p) => {
            const isOpen = open === p.name;
            const id = `proj-${p.name.toLowerCase().replace(/[^a-z]+/g, "-")}`;
            return (
              <li key={p.name} className="index__item">
                <button
                  type="button"
                  className="index__row"
                  aria-expanded={isOpen}
                  aria-controls={id}
                  onClick={() => setOpen(isOpen ? null : p.name)}
                >
                  <span className="index__name">{p.name}</span>
                  <span className="index__tagline">{p.tagline}</span>
                  <span className="index__toggle" aria-hidden="true">
                    <PlusIcon />
                  </span>
                </button>
                <div className="index__panel" id={id} data-open={isOpen} inert={!isOpen}>
                  <div>
                    <div className="index__detail">
                      <div className="index__aside">
                        {p.highlight && <span className="highlight">{p.highlight}</span>}
                        <span>{p.tags.join(", ")}</span>
                      </div>
                      <p>{p.description}</p>
                      {(p.live || p.repo) && (
                        <div className="actions">
                          {p.live && (
                            <a className="btn btn--small btn--solid" href={p.live} target="_blank" rel="noreferrer">
                              <ExternalIcon />
                              Open live site
                            </a>
                          )}
                          {p.repo && (
                            <a className="btn btn--small" href={p.repo} target="_blank" rel="noreferrer">
                              <GitHubIcon />
                              Code
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
