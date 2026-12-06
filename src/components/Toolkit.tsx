import { azure, certifications, stack } from "@/data/content";

export function Toolkit() {
  return (
    <section id="toolkit" className="section" aria-labelledby="toolkit-title" style={{ background: "var(--paper)" }}>
      <div className="wrap">
        <div className="section-head">
          <h2 id="toolkit-title" className="section-title">Toolkit</h2>
          <p className="section-lede">What I&apos;m certified in and what I reach for when I build.</p>
        </div>
        <div className="toolkit">
          <div>
            <h3 className="subhead">Certifications</h3>
            <div className="cert-hero">
              <span className="cert-hero__issuer">{azure.issuer}</span>
              <span className="cert-hero__name">{azure.name}</span>
              <span className="cert-hero__foot">
                <span>
                  {azure.date}, credential {azure.id}
                </span>
                <a href={azure.url} target="_blank" rel="noreferrer">
                  Verify on Microsoft Learn
                </a>
              </span>
            </div>
            <ul className="certs">
              {certifications.map((c) => (
                <li key={c.name}>
                  <span className="cert__name">{c.name}</span>
                  <span className="cert__issuer">{c.issuer}</span>
                  <span className="cert__right">
                    {c.date && <span>{c.date}</span>}
                    {c.url && (
                      <a className="text-link" href={c.url} target="_blank" rel="noreferrer">
                        Verify
                        <span className="sr-only"> {c.name}</span>
                      </a>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="subhead">Stack</h3>
            <dl className="stack">
              {stack.map((s) => (
                <div key={s.group}>
                  <dt>{s.group}</dt>
                  <dd>{s.items}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
