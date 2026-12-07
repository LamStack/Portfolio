export const socials = {
  github: "https://github.com/LamStack",
  linkedin: "https://www.linkedin.com/in/lamees-adel/",
  email: "lamees1dawood@outlook.com",
};

export type PathKind = "work" | "award" | "volunteer" | "study";

export type PathEntry = {
  kind: PathKind;
  title: string;
  org: string;
  date: string;
  description?: string;
  image?: { src: string; alt: string; w: number; h: number };
  current?: boolean;
};

export type PathYear = { year: string; entries: PathEntry[] };

export const path: PathYear[] = [
  {
    year: "2026",
    entries: [
      {
        kind: "study",
        title: "Graduating, BSc Computer Engineering",
        org: "University of Bahrain",
        date: "Dec 2026",
        description: "Four years of signals, circuits, embedded systems and a lot of side projects.",
        current: true,
      },
      {
        kind: "work",
        title: "Product Engineering Intern",
        org: "DOO",
        date: "Oct 2026 to now",
        description: "Back at DOO after the Builders League, working on product engineering for its AI products.",
        current: true,
      },
      {
        kind: "award",
        title: "The Handover, AI Coding Hackathon",
        org: "BHash, with team Hackademics",
        date: "29 to 31 Oct 2026",
        description:
          "Three days at Reboot Coding Institute in Seef auditing, fixing and shipping a real-world payment app with AI, as part of team Hackademics.",
        image: { src: "/images/award-handover.jpg", alt: "Certificate of participation from The Handover hackathon", w: 720, h: 510 },
      },
      {
        kind: "work",
        title: "AI Builder",
        org: "DOO, MK Labs Builders League",
        date: "Aug to Sep 2026",
        description:
          "University-recognized internship in DOO's MK Labs program. Built AI prototypes and integration connectors and shipped working demos under real deadlines.",
      },
      {
        kind: "volunteer",
        title: "Volunteer, Guide & Organizer",
        org: "University of Bahrain",
        date: "Induction week 2026/2027",
        description:
          "Came back as a returning volunteer to guide new students around campus and help organize the week.",
      },
      {
        kind: "award",
        title: "1st Place, Senior Projects Exhibition",
        org: "University of Bahrain",
        date: "2026",
        description: "BlinkTalk, the blink-to-speech system at the top of this page, took first place.",
        image: { src: "/images/award-senior-projects.jpg", alt: "BlinkTalk at the Senior Projects Exhibition", w: 480, h: 335 },
      },
      {
        kind: "award",
        title: "4th Place & DOO Automation Award",
        org: "Startup Bahrain",
        date: "May 2026",
        description:
          "Pitched Auctor, an AI ecosystem that judges hiring on real problem solving. Made the final, placed 4th and won the DOO Automation Award.",
        image: { src: "/images/award-doo.jpg", alt: "Startup Bahrain award ceremony", w: 480, h: 270 },
      },
      {
        kind: "award",
        title: "5th Place, AWS AI GameDay",
        org: "Amazon Web Services",
        date: "2026",
        description: "Placed 5th of 8 teams in a hands-on AWS AI challenge.",
        image: { src: "/images/award-aws-gameday.jpg", alt: "AWS AI GameDay", w: 480, h: 853 },
      },
    ],
  },
  {
    year: "2025",
    entries: [
      {
        kind: "work",
        title: "Project Coordinator",
        org: "GITEX Global 2025, Tech Innovators Program",
        date: "Oct 2025, 1 week",
        description:
          "Led a student team demoing projects at GITEX Global, including our Azure AI language-learning chatbot. Explained the tech to engineers and non-engineers all week.",
      },
      {
        kind: "volunteer",
        title: "Student Volunteer",
        org: "University of Bahrain",
        date: "Induction week 2025/2026",
        description: "Helped new students find their way into the university community.",
      },
      {
        kind: "volunteer",
        title: "Exhibitor",
        org: "BITEX / MEET ICT 2025",
        date: "2025",
        description: "Represented and exhibited student project work.",
        image: { src: "/images/volunteer-bitex.jpg", alt: "Exhibiting at BITEX MEET ICT 2025", w: 480, h: 319 },
      },
      {
        kind: "volunteer",
        title: "Ambassador",
        org: "ThinkSmart for Development and Training",
        date: "Feb 2025 to Sep 2026",
        description: "Represented ThinkSmart with students, starting at the University of Bahrain career fair.",
      },
    ],
  },
  {
    year: "2022",
    entries: [
      {
        kind: "study",
        title: "Started BSc Computer Engineering",
        org: "University of Bahrain",
        date: "2022",
      },
    ],
  },
];

export type Cert = { name: string; issuer: string; date?: string; id?: string; url?: string };

export const certifications: Cert[] = [
  {
    name: "HCIA-AI",
    issuer: "Huawei",
    date: "Dec 2026",
  },
  {
    name: "Python for Data Science, AI & Development",
    issuer: "IBM",
    date: "Aug 2025",
    id: "SPWDBRASDIQO",
    url: "https://www.coursera.org/account/accomplishments/records/SPWDBRASDIQO",
  },
  {
    name: "Generative AI: Introduction and Applications",
    issuer: "IBM",
    date: "Aug 2025",
    id: "JO1ZFPUY8DZB",
    url: "https://www.coursera.org/account/accomplishments/records/JO1ZFPUY8DZB",
  },
  {
    name: "Introduction to Artificial Intelligence",
    issuer: "IBM",
    date: "Aug 2025",
    id: "VVBZ0GGIEYP4",
    url: "https://www.coursera.org/account/accomplishments/records/VVBZ0GGIEYP4",
  },
  {
    name: "Ethics of Artificial Intelligence",
    issuer: "Coursera",
    date: "Mar 2025",
    url: "https://coursera.org/share/1a5ae1540849ba6b5448f7674a427248",
  },
  {
    name: "Essentials of Career Development",
    issuer: "ThinkSmart Gulf",
  },
];

export const azure: Cert = {
  name: "Azure AI Engineer Associate",
  issuer: "Microsoft Certified",
  date: "Nov 2024",
  id: "328E98F8A58F7683",
  url: "https://learn.microsoft.com/api/credentials/share/en-us/lameesdaoud-4628/328E98F8A58F7683?sharingId=901E81B64F5B615F",
};

export const stack: { group: string; items: string }[] = [
  { group: "Languages", items: "Python, Java, C/C++, C#, JavaScript, TypeScript, SQL" },
  { group: "Web", items: "Next.js, React, HTML, CSS, Streamlit, Firebase, Prisma, PostgreSQL, MongoDB" },
  { group: "AI", items: "Azure AI, Claude API, OpenAI APIs, MediaPipe, NLP, computer vision, AI agents" },
  { group: "Hardware", items: "Raspberry Pi, Arduino, embedded systems, Twilio, Unity" },
  { group: "People", items: "Leading teams, pitching, explaining tech to non-engineers" },
  { group: "Languages I speak", items: "Arabic (native), English (fluent)" },
];
