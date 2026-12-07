import { socials } from "@/data/content";
import { fit } from "@/data/lead";
import { GitHubIcon, LinkedInIcon } from "./Icons";
import { LeadForm } from "./LeadForm";

export function Contact() {
  return (
    <section id="contact" className="section" aria-labelledby="contact-title">
      <div className="wrap contact">
        <div className="contact__intro">
          <h2 id="contact-title" className="contact__title">Let’s build something.</h2>
          <p className="contact__lede">
            Open to roles, internships and collaborations, in Bahrain or remote. Tell me what you&apos;re working on and
            I&apos;ll get back to you.
          </p>
          <dl className="contact__fit">
            {fit.map((f) => (
              <div key={f.k}>
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
          <div className="actions">
            <a className="btn" href={socials.linkedin} target="_blank" rel="noreferrer">
              <LinkedInIcon />
              LinkedIn
            </a>
            <a className="btn" href={socials.github} target="_blank" rel="noreferrer">
              <GitHubIcon />
              GitHub
            </a>
          </div>
        </div>
        <LeadForm />
      </div>
    </section>
  );
}
