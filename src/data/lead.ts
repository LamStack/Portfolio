// Options for the "Work with me" form. The API route validates against these.

export const engagements = ["A project", "Full-time role", "Internship", "Collaboration"] as const;

export const areas = [
  "AI agents & chatbots",
  "AI product or prototype",
  "Web app or website",
  "Computer vision",
  "Embedded & IoT",
  "Something else",
] as const;

export const timelines = ["As soon as possible", "Within a month", "In 1 to 3 months", "Just exploring"] as const;

/** What the contact section says Lamees can take on, grounded in her projects. */
export const fit = [
  { k: "AI agents", v: "Support agents, chatbots and voice agents, like Wasl." },
  { k: "Products", v: "From an idea to something people can click, like Auctor." },
  { k: "Vision & hardware", v: "Camera and sensor builds, like BlinkTalk." },
];

export type Lead = {
  name: string;
  email: string;
  company: string;
  engagement: string;
  areas: string[];
  timeline: string;
  message: string;
};

export function leadSummary(l: Lead) {
  return [
    `Looking for: ${l.engagement}`,
    l.areas.length ? `Areas: ${l.areas.join(", ")}` : "",
    l.timeline ? `Timeline: ${l.timeline}` : "",
    `From: ${l.name}${l.company ? `, ${l.company}` : ""} <${l.email}>`,
    "",
    l.message,
  ]
    .filter((line, i) => line !== "" || i === 4)
    .join("\n");
}
