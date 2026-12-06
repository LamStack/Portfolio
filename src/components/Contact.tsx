"use client";

import { useState } from "react";
import { socials } from "@/data/content";
import { MorseLine } from "./Morse";
import { GitHubIcon, LinkedInIcon } from "./Icons";

export function Contact() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(socials.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${socials.email}`;
    }
  };

  return (
    <>
      <section id="contact" className="section" aria-labelledby="contact-title">
        <div className="wrap">
          <h2 id="contact-title" className="contact__title">Let&apos;s build something.</h2>
          <p className="contact__lede">
            Open to roles, internships and collaborations, in Bahrain or remote. Email is the fastest way to reach me.
          </p>
          <div className="email">
            <a href={`mailto:${socials.email}`}>{socials.email}</a>
            <button type="button" className="btn btn--solid" onClick={copy} aria-live="polite">
              {copied ? "Copied" : "Copy email"}
            </button>
          </div>
          <div className="actions" style={{ marginTop: "1.5rem" }}>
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
      </section>
      <footer className="footer">
        <div className="wrap footer__inner">
          <span>© 2026 Lamees Adel. Built with Next.js.</span>
          <MorseLine text="Lamees Adel" />
        </div>
      </footer>
    </>
  );
}
