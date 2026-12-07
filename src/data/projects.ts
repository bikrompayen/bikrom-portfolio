export type ProjectStatus = "concept" | "in-progress" | "completed";

export type Project = {
  slug: string;
  title: string;
  summary: string;
  tagline: string; // one italic line shown under the title
  status: ProjectStatus; // only set "completed" when a working version exists
  tech: string[];
  highlights: string[];
  image?: string;
  githubUrl?: string;
  liveUrl?: string;
};

export const projects: Project[] = [
  {
    slug: "clinicflow-saas",
    title: "ClinicFlow SaaS",
    summary: "Clinic management platform.",
    tagline: "Appointments and patients, in one calm place.", // TODO: write your own line
    status: "concept",
    tech: [], // TODO: add the real stack
    highlights: ["Appointment management", "Patient management"],
  },
  {
    slug: "smart-reminder-system",
    title: "Smart Reminder System",
    summary: "AI-powered task parsing with automated reminders.",
    tagline: "Say it once. It remembers.", // TODO
    status: "concept",
    tech: [], // TODO
    highlights: ["AI-powered task parsing", "Automated reminders", "Workflow automation"],
  },
  {
    slug: "industrial-anomaly-detection",
    title: "Industrial Image Anomaly Detection",
    summary: "Detecting defects in industrial images.",
    tagline: "Teaching machines to notice what is wrong.", // TODO
    status: "concept",
    tech: ["Computer Vision", "Deep Learning", "MVTec AD"],
    highlights: ["Computer Vision", "Deep Learning", "MVTec AD dataset"],
  },
  {
    slug: "intelligent-video-surveillance",
    title: "Intelligent Video Surveillance",
    summary: "AI-powered security with object and activity detection.",
    tagline: "Watching, so people don’t have to.", // TODO
    status: "concept",
    tech: [], // TODO
    highlights: ["Object detection", "Abnormal activity recognition", "AI-powered security"],
  },
  {
    slug: "personal-ai-assistant",
    title: "Personal AI Assistant",
    summary: "AI chatbot and personal knowledge assistant.",
    tagline: "A second memory, always within reach.", // TODO
    status: "concept",
    tech: [], // TODO
    highlights: ["AI chatbot", "Personal knowledge assistant"],
  },
];