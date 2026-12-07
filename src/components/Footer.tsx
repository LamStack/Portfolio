import { azure, socials } from "@/data/content";
import { auctor, projects } from "@/data/projects";
import { GitHubIcon, LinkedInIcon } from "./Icons";
import { MorseLine } from "./Morse";
import { Wordmark } from "./Wordmark";

type Item = { label: string; href: string; external?: boolean };

const explore: Item[] = [
  { label: "Work", href: "#work" },
  { label: "Path", href: "#path" },
  { label: "Toolkit", href: "#toolkit" },
  { label: "Arcade", href: "#arcade" },
  { label: "Work with me", href: "#contact" },
];

const built: Item[] = [auctor, ...projects]
  .filter((p) => p.live || p.repo)
  .slice(0, 5)
  .map((p) => ({ label: p.name, href: (p.live ?? p.repo)!, external: true }));

const elsewhere: Item[] = [
  { label: "LinkedIn", href: socials.linkedin, external: true },
  { label: "GitHub", href: socials.github, external: true },
  { label: "Résumé (PDF)", href: "/cv/Lamees-Adel-CV.pdf", external: true },
  { label: "Azure credential", href: azure.url!, external: true },
];

function Column({ title, items }: { title: string; items: Item[] }) {
  return (
    <div className="fcol">
      <h2 className="fcol__title">{title}</h2>
      <ul>
        {items.map((i) => (
          <li key={i.label}>
            <a href={i.href} {...(i.external ? { target: "_blank", rel: "noreferrer" } : {})}>
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="footer" data-tone="dark">
      <div className="footer__wrap">
        <div className="footer__cols">
          <Column title="Explore" items={explore} />
          <Column title="Built" items={built} />
          <Column title="Elsewhere" items={elsewhere} />
          <div className="fcol fcol--info">
            <h2 className="fcol__title">Based in</h2>
            <p>Bahrain, open to remote</p>
            <h2 className="fcol__title">Now</h2>
            <p>Product Engineering Intern at DOO</p>
            <div className="fsocial">
              <a href={socials.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                <LinkedInIcon />
              </a>
              <a href={socials.github} target="_blank" rel="noreferrer" aria-label="GitHub">
                <GitHubIcon />
              </a>
            </div>
          </div>
        </div>

        <Wordmark text="Lamees" />

        <div className="footer__base">
          <span>© 2026 Lamees Adel. Built with Next.js.</span>
          <MorseLine text="Lamees Adel" />
        </div>
      </div>
    </footer>
  );
}
