"use client";

import Image from "next/image";
import { useState } from "react";
import { path, type PathKind } from "@/data/content";

const filters: { id: PathKind | "all"; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "work", label: "Work" },
  { id: "award", label: "Competitions" },
  { id: "volunteer", label: "Volunteering" },
  { id: "study", label: "Study" },
];

export function Path() {
  const [filter, setFilter] = useState<PathKind | "all">("all");
  const all = path.flatMap((y) => y.entries);
  const count = (id: PathKind | "all") => (id === "all" ? all.length : all.filter((e) => e.kind === id).length);

  const years = path
    .map((y) => ({ ...y, entries: y.entries.filter((e) => filter === "all" || e.kind === filter) }))
    .filter((y) => y.entries.length);

  return (
    <section id="path" className="section" aria-labelledby="path-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="path-title" className="section-title">The path so far</h2>
          <p className="section-lede">Jobs, competitions, volunteering and the degree, newest first.</p>
        </div>

        <div className="filters" role="group" aria-label="Filter the timeline">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              className="chip"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
            >
              {f.id !== "all" && <span className={`marker marker--${f.id}`} aria-hidden="true" />}
              {f.label}
              <span className="chip__count">{count(f.id)}</span>
            </button>
          ))}
        </div>

        {years.map((y) => (
          <div className="year" key={y.year}>
            <h3 className="year__label">{y.year}</h3>
            <ol className="entries">
              {y.entries.map((e) => (
                <li className="entry" key={e.title + e.org}>
                  <span className={`marker marker--${e.kind}`} aria-hidden="true" />
                  <div>
                    <p className="entry__title">
                      {e.title}
                      {e.current && (
                        <span className="badge-now">
                          <span className="live-dot" aria-hidden="true" />
                          Now
                        </span>
                      )}
                    </p>
                    <p className="entry__org">{e.org}</p>
                  </div>
                  <p className="entry__date">{e.date}</p>
                  {e.description && <p className="entry__desc">{e.description}</p>}
                  {e.image && (
                    <Image
                      className="entry__img"
                      src={e.image.src}
                      alt={e.image.alt}
                      width={e.image.w}
                      height={e.image.h}
                      sizes="320px"
                    />
                  )}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}
