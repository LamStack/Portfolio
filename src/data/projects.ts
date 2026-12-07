export type Project = {
  name: string;
  tagline: string;
  description: string;
  tags: string[];
  repo?: string;
  live?: string;
  highlight?: string;
};

export const auctor = {
  name: "Auctor",
  tagline: "Hiring on what people can do, not what their CV says.",
  description:
    "A gamified assessment platform. Candidates play through role-specific engines: a real coding IDE, a real SQL sandbox, a branching sales conversation and adaptive soft-skill mini-games. Auctor turns the run into a skill report and ranks it against everyone else on the same track.",
  tags: ["Next.js", "TypeScript", "Prisma", "PostgreSQL", "Claude API", "Monaco Editor"],
  repo: "https://github.com/LamStack/Auctor",
  live: "https://auctor-eta.vercel.app",
  role: "Founder and builder",
  highlight: "Startup Bahrain finalist, DOO Automation Award",
};

export const projects: Project[] = [
  {
    name: "BlinkTalk",
    tagline: "Eye blinks in, speech out.",
    description:
      "An assistive communication system for people who can't speak or move. A Raspberry Pi camera tracks blinks with MediaPipe Face Mesh, reads them as Morse code and turns that into text, speech, calls and SMS through Twilio, with autocomplete to speed things up. The decoder at the top of this page is a browser version of it.",
    tags: ["Raspberry Pi", "MediaPipe", "Computer vision", "Twilio"],
    repo: "https://github.com/LamStack/BlinkTalk-website",
    live: "https://blinktalk-project-website.vercel.app",
    highlight: "1st place, Senior Projects",
  },
  {
    name: "Wasl",
    tagline: "Customer support chat for Gulf businesses.",
    description:
      "An Intercom-style support app. A business uploads its knowledge base and gets a live chat widget for its site, answered by an AI agent called WaslAgent. It grew out of VoiceAI, my voice agent project.",
    tags: ["AI agents", "Live chat", "Knowledge base", "Embeddable widget"],
    live: "https://wasl-navy.vercel.app",
  },
  {
    name: "Azure AI Language Chatbot",
    tagline: "Learn a language by talking to it.",
    description:
      "A chatbot built with Azure AI and Python that teaches languages through real-time conversation, quizzes and feedback. Our team demoed it at GITEX Global 2025.",
    tags: ["Azure AI", "Python", "NLP"],
    highlight: "Shown at GITEX Global 2025",
  },
  {
    name: "VoidChat",
    tagline: "Real-time chat with some personality.",
    description:
      "Multi-channel chat with live text, compressed image sharing, in-browser voice notes and emoji reactions, plus unread badges across general, media and random channels.",
    tags: ["Firebase", "Realtime", "JavaScript"],
    repo: "https://github.com/LamStack/VoidChat",
    live: "https://void-chat-two.vercel.app",
  },
  {
    name: "OpenAI Purchases Chatbot",
    tagline: "Ask your receipts a question.",
    description:
      "A chatbot that lets people query and analyze their own purchase history in plain language, built with OpenAI, Python and MongoDB.",
    tags: ["OpenAI API", "Python", "MongoDB"],
  },
  {
    name: "Salmaniya Medical Complex",
    tagline: "A hospital site built right to left first.",
    description:
      "An Arabic, right-to-left website for Salmaniya Medical Complex, Bahrain's largest hospital. Patients can book an appointment, look up their test results, browse the specialist departments and find contact details. Built in cooperation with the Media project team.",
    highlight: "In cooperation with the Media project team",
    tags: ["HTML", "CSS", "RTL", "Arabic UX"],
    repo: "https://github.com/LamStack/SalmaniyaMedicalComplex",
    live: "https://lamstack.github.io/SalmaniyaMedicalComplex/",
  },
];
