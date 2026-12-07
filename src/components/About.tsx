import Image from "next/image";

const facts = [
  { k: "Certified", v: "Microsoft Azure AI Engineer Associate and Huawei HCIA-AI" },
  { k: "Won", v: "1st place at the Senior Projects Exhibition with BlinkTalk" },
  { k: "Pitched", v: "Auctor to the Startup Bahrain final, 4th place" },
  { k: "Graduating", v: "BSc Computer Engineering, University of Bahrain, Dec 2026" },
];

export function About() {
  return (
    <section className="section" aria-labelledby="about-title" style={{ paddingTop: 0 }}>
      <div className="wrap about">
        <div className="about__photo">
          <Image
            src="/images/profile.jpg"
            alt="Lamees Adel holding two trophies at an awards ceremony"
            width={400}
            height={400}
            priority
            sizes="(max-width: 860px) 90vw, 440px"
          />
        </div>
        <div className="about__text">
          <h2 id="about-title" className="sr-only">
            About
          </h2>
          <p>
            I&apos;m Lamees, a computer engineering student at the University of Bahrain. I build AI products for
            real users: a hiring platform that tests skills instead of CVs, support agents for Gulf businesses, and a
            system that turns eye blinks into speech.
          </p>
          <p>
            I&apos;ve led teams through challenges, exhibitions and startup competitions, and I like the part where an
            idea turns into something you can click before the week is out.
          </p>
          <dl className="facts">
            {facts.map((f) => (
              <div key={f.k}>
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
