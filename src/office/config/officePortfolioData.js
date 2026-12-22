import skills from "../../data/skills";
import services from "../../data/services";

export const ABOUT_PORTFOLIO_DATA = {
  eyebrow: "ABOUT ME",
  title: "Het Nariya",
  role: "Full Stack Developer",
  summary:
    "Full Stack Developer focused on building modern web applications that combine clean design with reliable backend architecture.",
  paragraphs: [
    "I work across the complete development lifecycle — from responsive React.js interfaces and reusable components to secure REST APIs, authentication, database design, and deployment.",
    "I enjoy turning real-world ideas into polished digital products that are fast, responsive, maintainable, and easy to use.",
  ],
  highlights: [
    { label: "Role", value: "Full Stack Developer" },
    { label: "Core Focus", value: "Modern Web Applications" },
    { label: "Backend", value: "Node.js, Express.js & REST APIs" },
    { label: "Database", value: "MySQL & Relational Data" },
    { label: "Availability", value: "Freelance & Remote Projects" },
  ],
  stack: [
    "JavaScript",
    "React.js",
    "Node.js",
    "Express.js",
    "MySQL",
    "REST APIs",
    "Git & GitHub",
  ],
};

const SKILL_CATEGORY_ORDER = [
  { key: "Frontend", title: "Frontend Development" },
  { key: "Backend", title: "Backend Development" },
  { key: "Database", title: "Database" },
  { key: "Tools", title: "Tools & Technologies" },
  { key: "Design", title: "Design Tools" },
];

export const SKILL_GROUPS = SKILL_CATEGORY_ORDER.map((group) => ({
  title: group.title,
  items: skills.filter((item) => item.category === group.key),
})).filter((group) => group.items.length > 0);

export const EXPERIENCE_PILLARS = [
  {
    id: "01",
    label: "PROJECT-BASED EXPERIENCE",
    title: "Independent Software Development",
    description:
      "Independently designed, developed, and tested multiple web applications and software projects across frontend development, backend APIs, database integration, authentication, and responsive UI.",
    technologies: ["HTML", "CSS", "JavaScript", "Git", "GitHub"],
  },
  {
    id: "02",
    label: "FULL-STACK ARCHITECTURE",
    title: "Full Stack Project Development",
    description:
      "Built practical applications using React.js, Node.js, Express.js, and MySQL with application features, REST APIs, authentication, and complete frontend-backend integration.",
    technologies: ["React.js", "Node.js", "Express.js", "MySQL"],
  },
  {
    id: "03",
    label: "TESTING & ITERATION",
    title: "Problem Solving & Implementation",
    description:
      "Worked independently on debugging, testing, improving application performance, and implementing new features across self-developed projects.",
    technologies: ["JavaScript", "React.js", "Node.js", "Git", "GitHub"],
  },
];

export const SERVICES_PORTFOLIO_DATA = services;

export const EXECUTIVE_CONTACT_DATA = {
  eyebrow: "EXECUTIVE OFFICE",
  title: "Let's Work Together",
  welcome:
    "Welcome to Het Nariya's Executive Office. Have a web application, full-stack project, or freelance opportunity in mind? Connect directly or open the full contact form.",
  email: "nariyahet49@gmail.com",
  github: "https://github.com/nariyahet",
  linkedin: "https://www.linkedin.com/in/het-nariya-ba4842340/",
  availability: "Available for freelance & remote software development projects",
};

export const RECEPTION_DESTINATIONS = [
  {
    id: "projects",
    label: "Explore My Projects",
    zoneIndex: 4,
    openPanelOnArrival: null,
  },
  {
    id: "about",
    label: "Learn About Me",
    zoneIndex: 2,
    openPanelOnArrival: "about",
  },
  {
    id: "skills",
    label: "Explore My Skills",
    zoneIndex: 3,
    openPanelOnArrival: "skills",
  },
  {
    id: "services",
    label: "Discover My Services",
    zoneIndex: 5,
    openPanelOnArrival: "services-experience",
  },
  {
    id: "executive",
    label: "Visit Executive Office",
    zoneIndex: 6,
    openPanelOnArrival: null,
  },
  {
    id: "contact",
    label: "Contact Me",
    zoneIndex: 6,
    openPanelOnArrival: "contact",
  },
];
