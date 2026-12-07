"use client";

import { useState, type FormEvent } from "react";
import { socials } from "@/data/content";
import { areas, engagements, leadSummary, timelines, type Lead } from "@/data/lead";

type Status = "idle" | "sending" | "sent" | "mail" | "error";

export function LeadForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [firstName, setFirstName] = useState("");

  const submit = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const fd = new FormData(ev.currentTarget);
    const lead: Lead & { website: string } = {
      name: String(fd.get("name") ?? "").trim(),
      email: String(fd.get("email") ?? "").trim(),
      company: String(fd.get("company") ?? "").trim(),
      engagement: String(fd.get("engagement") ?? engagements[0]),
      areas: fd.getAll("areas").map(String),
      timeline: String(fd.get("timeline") ?? ""),
      message: String(fd.get("message") ?? "").trim(),
      website: String(fd.get("website") ?? ""),
    };
    setFirstName(lead.name.split(" ")[0]);
    setStatus("sending");
    setError("");

    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lead),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setStatus("sent");
        return;
      }
      // A validation message from the API: show it and let them fix the form.
      if (res.status === 422 && data.error) {
        setError(data.error);
        setStatus("error");
        return;
      }
      // No webhook configured, a failed hand-off, or a host without the API:
      // never lose the enquiry, hand it to the visitor's email app instead.
      openMail(lead);
      setStatus("mail");
    } catch {
      openMail(lead);
      setStatus("mail");
    }
  };

  if (status === "sent" || status === "mail") {
    return (
      <div className="lead lead--done" role="status">
        <p className="lead__done-title">{status === "sent" ? `Thank you${firstName ? `, ${firstName}` : ""}.` : "Almost there."}</p>
        <p className="lead__done-text">
          {status === "sent" ? (
            "Your note is with Lamees. Expect a reply by email."
          ) : (
            <>
              Your email app should open with everything filled in. If it didn&apos;t, write to{" "}
              <a className="text-link" href={`mailto:${socials.email}`}>
                {socials.email}
              </a>
              .
            </>
          )}
        </p>
        <button type="button" className="btn btn--small" onClick={() => setStatus("idle")}>
          Send another
        </button>
      </div>
    );
  }

  return (
    <form className="lead" onSubmit={submit} aria-label="Work with Lamees">
      <fieldset className="lead__group">
        <legend className="lead__label">I&apos;m looking for</legend>
        <div className="opts">
          {engagements.map((e, i) => (
            <label key={e} className="opt">
              <input type="radio" name="engagement" value={e} defaultChecked={i === 0} />
              <span>{e}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="lead__group">
        <legend className="lead__label">
          Areas <span className="lead__hint">Pick any</span>
        </legend>
        <div className="opts">
          {areas.map((a) => (
            <label key={a} className="opt">
              <input type="checkbox" name="areas" value={a} />
              <span>{a}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="lead__grid">
        <label className="field">
          <span className="lead__label">Name</span>
          <input name="name" autoComplete="name" required maxLength={120} />
        </label>
        <label className="field">
          <span className="lead__label">Email</span>
          <input name="email" type="email" autoComplete="email" required maxLength={200} />
        </label>
        <label className="field">
          <span className="lead__label">
            Company <span className="lead__hint">Optional</span>
          </span>
          <input name="company" autoComplete="organization" maxLength={160} />
        </label>
        <label className="field">
          <span className="lead__label">Timeline</span>
          <select name="timeline" defaultValue={timelines[1]}>
            {timelines.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label className="field field--wide">
          <span className="lead__label">Tell me about it</span>
          <textarea
            name="message"
            rows={4}
            required
            minLength={10}
            maxLength={4000}
            placeholder="The idea, the role or the problem, and where it stands today."
          />
        </label>
      </div>

      <label className="lead__trap" aria-hidden="true">
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>

      <div className="lead__foot">
        <p className="lead__note" role={status === "error" ? "alert" : undefined}>
          {status === "error" ? error : "Goes straight to Lamees. No mailing lists."}
        </p>
        <button type="submit" className="btn btn--cta" disabled={status === "sending"}>
          {status === "sending" ? "Sending" : "Send enquiry"}
        </button>
      </div>
    </form>
  );
}

function openMail(lead: Lead) {
  const subject = `${lead.engagement}: enquiry from ${lead.name}`;
  window.location.href = `mailto:${socials.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(leadSummary(lead))}`;
}
