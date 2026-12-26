import projects from "../../data/projects";
import services from "../../data/services";
import skills from "../../data/skills";

/**
 * Centralized, editable content catalog for Phase 4 Floors (2, 3, 4, 6, 7, 8, 9, 10).
 * Uses strictly verified portfolio facts from src/data/*, About.jsx, and Experience.jsx.
 * AI Innovation Lab items (Floor 8) are explicitly labeled Experimental / Planned Concept.
 */

export const FLOOR2_COMPANY_DATA = {
  bannerTitle: "HETNARIYA.DEV",
  bannerSubtitle: "Full-Stack Web & Application Studio · Floor 02",
  stations: {
    identity: {
      id: "fl2-identity",
      eyebrow: "FLOOR 2 · IDENTITY WALL",
      title: "Het Nariya — Software & Web Development",
      badge: "Verified Profile",
      description:
        "I am Het Nariya, a Full Stack Developer focused on building modern web applications that pair responsive frontend interfaces with reliable backend architecture.",
      highlights: [
        "Focus: End-to-end web development using React.js, Node.js, Express.js, and MySQL.",
        "Academic Background: Bachelor of Computer Applications (BCA), 2023 – 2026 (Completed).",
        "Core Mindset: Practical, maintainable digital products built for usability and clarity.",
      ],
      tags: ["Full Stack Developer", "React.js", "Node.js", "Express.js", "MySQL"],
      links: [{ label: "Open About Page (/about) →", to: "/about" }],
    },
    mission: {
      id: "fl2-mission",
      eyebrow: "FLOOR 2 · MISSION & VISION",
      title: "Mission & Engineering Direction",
      badge: "Editable Overview",
      description:
        "Turn practical business and user problems into clean, fast, and responsive web software through disciplined frontend and backend engineering.",
      highlights: [
        "Mission: Deliver dependable full-stack web applications with clear workflows, authentication, and structured data handling.",
        "Vision: Continuously expand architectural depth across modern JavaScript frameworks, REST APIs, and emerging development tooling.",
      ],
      tags: ["Clarity", "Performance", "Clean Architecture"],
      links: [{ label: "Explore Projects (/projects) →", to: "/projects" }],
    },
    values: {
      id: "fl2-values",
      eyebrow: "FLOOR 2 · CORE VALUES",
      title: "Development Principles & Values",
      badge: "Engineering Standards",
      description:
        "Every project is approached with practical problem solving, honest craftsmanship, and attention to responsive design across devices.",
      highlights: [
        "User-First UI: Clean visual hierarchy across desktop, tablet, and mobile viewports.",
        "Reliable Backend: Structured REST APIs and normalized MySQL relational schemas.",
        "Continuous Iteration: Testing, debugging, and refining features through real hands-on builds.",
      ],
      tags: ["Usability", "Reliability", "Iteration"],
      links: [],
    },
    kiosk: {
      id: "fl2-kiosk",
      eyebrow: "FLOOR 2 · VISITOR KIOSK",
      title: "Headquarters Floor Guide & Quick Overview",
      badge: "Interactive Kiosk",
      description:
        "Explore technical labs, full-stack services, verified project exhibits, or step up to Floor 5 for the complete 7-zone 3D portfolio office.",
      highlights: [
        "Floors 2–4: Company Overview, Technology Lab & Digital Services Studio.",
        "Floor 5: Existing 7-Zone Interactive 3D Office (/office).",
        "Floors 6–8: Project Gallery, Experience Center & Experimental AI Lab.",
        "Floors 9–10: Executive Conference Center & CEO Penthouse.",
      ],
      tags: ["Freelance & Remote Ready", "10-Floor HQ"],
      links: [
        { label: "Contact Het Nariya (/contact) →", to: "/contact" },
        { label: "View 2D About (/about) →", to: "/about" },
      ],
    },
    lounge: {
      id: "fl2-lounge",
      eyebrow: "FLOOR 2 · VISITOR LOUNGE",
      title: "Company Overview Briefing Lounge",
      badge: "Seating Zone",
      description:
        "A quiet seating area welcoming visitors reviewing engineering capabilities, project demos, and collaboration opportunities.",
      highlights: [
        "Availability: Open for freelance and remote web development projects.",
        "Location Reference: Use the Floor 2 Elevator to visit any department across Floors 1–10.",
      ],
      tags: ["Freelance", "Remote Collaboration"],
      links: [{ label: "Get in Touch (/contact) →", to: "/contact" }],
    },
  },
};

export const FLOOR3_TECH_DATA = {
  stations: {
    architecture: {
      id: "fl3-arch",
      eyebrow: "FLOOR 3 · SOFTWARE ARCHITECTURE",
      title: "Three-Tier Full-Stack Architecture",
      badge: "Frontend · API · DB",
      description:
        "Core application architecture implemented across full-stack portfolio projects like SmartBilling and Real Estate Management System.",
      highlights: [
        "Presentation Layer: Component-driven React.js views with responsive CSS styling.",
        "Application Layer: Node.js + Express.js REST API endpoints handling auth, CRUD, and validation.",
        "Data Layer: MySQL relational schemas storing normalized entities and transaction records.",
      ],
      tags: ["React.js", "Node.js", "Express.js", "MySQL", "REST API"],
      links: [{ label: "Inspect Skills Page (/skills) →", to: "/skills" }],
    },
    workstations: {
      id: "fl3-dev-rig",
      eyebrow: "FLOOR 3 · DEVELOPER WORKSTATIONS",
      title: "Multi-Monitor Full-Stack Workstations",
      badge: "Core Stack",
      description:
        "Primary engineering desks configured for frontend UI development, REST endpoint debugging, and multi-viewport responsiveness testing.",
      highlights: [
        "Frontend Tooling: HTML5, CSS3, modern JavaScript (ES6+), React.js, Three.js.",
        "Version Control: Git branching and GitHub repository workflows.",
      ],
      tags: ["HTML5", "CSS3", "JavaScript", "React.js", "Git & GitHub"],
      links: [{ label: "Launch Floor 5 Office (/office) →", to: "/office" }],
    },
    databaseApi: {
      id: "fl3-db-api",
      eyebrow: "FLOOR 3 · DATABASE & API CONSOLE",
      title: "MySQL Relational Storage & Express REST APIs",
      badge: "Backend Lab",
      description:
        "Dedicated backend monitor displaying SQL relational patterns, authenticated route handling, and clean JSON API contracts.",
      highlights: [
        "Relational Modeling: Structured MySQL tables connecting users, products, invoices, and listings.",
        "API Design: Modular Express.js routes for CRUD workflows, search filtering, and reporting.",
      ],
      tags: ["MySQL", "SQL", "Express.js", "Authentication", "CRUD"],
      links: [{ label: "SmartBilling Case Study →", to: "/projects/smartbilling" }],
    },
    aiWorkstation: {
      id: "fl3-ai-ws",
      eyebrow: "FLOOR 3 · AI DEV WORKSTATION",
      title: "AI-Assisted Development & Exploratory Tooling",
      badge: "Lab Workstation",
      description:
        "Experimental developer desk exploring how structured prompts, code verification loops, and automation assist modern web workflows.",
      highlights: [
        "Focus: Rapid prototyping, QA regression checklists, and clean documentation hygiene.",
        "Note: Full conceptual AI visualizations are showcased on Floor 8 (AI Innovation Lab).",
      ],
      tags: ["Workflow Tooling", "QA Verification", "Clean Code"],
      links: [],
    },
    serverRack: {
      id: "fl3-servers",
      eyebrow: "FLOOR 3 · SERVER INFRASTRUCTURE",
      title: "Application Runtime & Hosting Stack",
      badge: "Deployment Node",
      description:
        "Visualizes local Node.js runtime services, Vite production bundle optimization, and static/API deployment targets.",
      highlights: [
        "Build Pipeline: Vite production bundling with lazy code-splitting for 3D modules.",
        "Server Runtime: Node.js + Express.js backend service handling contact and app APIs.",
      ],
      tags: ["Vite", "Node.js", "Express.js", "SPA Routing"],
      links: [],
    },
    collaboration: {
      id: "fl3-collab",
      eyebrow: "FLOOR 3 · COLLABORATION ZONE",
      title: "Engineering Review & Planning Table",
      badge: "Team Table",
      description:
        "Compact lab workspace for reviewing component hierarchies, database migrations, and responsive QA verification across breakpoints.",
      highlights: [
        "Verified Stack: JavaScript, React.js, HTML5, CSS3, Node.js, MySQL, Git/GitHub.",
      ],
      tags: skills.map((s) => s.name),
      links: [{ label: "Explore All Skills (/skills) →", to: "/skills" }],
    },
  },
};

export const FLOOR4_SERVICES_DATA = {
  services,
  stations: {
    webStudio: {
      id: "fl4-web",
      eyebrow: "FLOOR 4 · WEB DEVELOPMENT STUDIO",
      title: services[0].title,
      badge: "Core Service",
      description: services[0].description,
      highlights: [
        "Semantic HTML5 structure and modular CSS layouts across desktop and mobile viewports.",
        "Interactive vanilla JavaScript or React.js experiences without bloat.",
      ],
      tags: services[0].technologies,
      links: [{ label: "View All Services (/services) →", to: "/services" }],
    },
    uiuxDesign: {
      id: "fl4-uiux",
      eyebrow: "FLOOR 4 · UI/UX DESIGN WORKSTATION",
      title: services[2].title,
      badge: "Frontend & UX",
      description: services[2].description,
      highlights: [
        "Component layout systems, accessible contrast, and smooth responsive breakpoints.",
        "Interactive states designed for real usability on mobile touch and desktop screens.",
      ],
      tags: services[2].technologies,
      links: [{ label: "View All Services (/services) →", to: "/services" }],
    },
    graphicDesign: {
      id: "fl4-graphic",
      eyebrow: "FLOOR 4 · GRAPHIC DESIGN STATION",
      title: services[5].title,
      badge: "Creative Suite",
      description: services[5].description,
      highlights: [
        "Visual assets, digital banners, icons, and polished layout templates crafted with Adobe Photoshop and Illustrator.",
      ],
      tags: services[5].technologies,
      links: [{ label: "Open Services Page (/services) →", to: "/services" }],
    },
    fullstackSaas: {
      id: "fl4-fullstack",
      eyebrow: "FLOOR 4 · FULL-STACK & SAAS STUDIO",
      title: `${services[1].title} & Architecture`,
      badge: "End-to-End",
      description: services[1].description,
      highlights: [
        `${services[3].title}: ${services[3].description}`,
        `${services[4].title}: ${services[4].description}`,
      ],
      tags: ["React.js", "Node.js", "Express.js", "MySQL", "REST API"],
      links: [
        { label: "See SmartBilling Case Study →", to: "/projects/smartbilling" },
        { label: "See Real Estate Case Study →", to: "/projects/real-estate" },
      ],
    },
    consultation: {
      id: "fl4-consult",
      eyebrow: "FLOOR 4 · CLIENT CONSULTATION LOUNGE",
      title: "Project Consultation & Scope Planning",
      badge: "Editable Services",
      description:
        "Review service categories — from landing websites and responsive dashboards to full-stack web portals — before kicking off a project.",
      highlights: services.map((s) => `${s.title} (${s.technologies.join(", ")})`),
      tags: ["Web", "Full-Stack", "Database", "Design"],
      links: [{ label: "Discuss a Project (/contact) →", to: "/contact" }],
    },
  },
};

export const FLOOR6_PROJECTS_DATA = {
  // Include the 5 specifically requested projects + verified Dashboard entry from src/data/projects.js
  galleryProjects: projects,
  getStationForProject(project) {
    const links = [
      { label: `Open Case Study (/projects/${project.slug}) →`, to: `/projects/${project.slug}` },
    ];
    if (project.liveDemo) {
      links.push({ label: "Open Live Demo ↗", href: project.liveDemo });
    }
    if (project.github) {
      links.push({ label: "View GitHub Repo ↗", href: project.github });
    }
    return {
      id: `fl6-proj-${project.slug}`,
      eyebrow: `FLOOR 6 · ${project.type.toUpperCase()}`,
      title: project.title,
      badge: "Verified Portfolio Project",
      image: project.image,
      description: project.overview || project.description,
      highlights: project.features.slice(0, 6),
      tags: project.technologies,
      links,
    };
  },
};

export const FLOOR7_EXPERIENCE_DATA = {
  pillars: [
    {
      id: "fl7-exp-1",
      code: "01",
      eyebrow: "FLOOR 7 · EXPERIENCE PILLAR 01",
      title: "Independent Software Development",
      badge: "Project-Based Experience",
      description:
        "Independently designed, developed, and tested multiple web applications and software projects across frontend interfaces, backend APIs, database integration, authentication, and responsive UI.",
      highlights: [
        "Built and iterated on full-stack web products without corporate templates.",
        "Handled both UI responsiveness and relational data modeling.",
      ],
      tags: ["HTML", "CSS", "JavaScript", "Git", "GitHub"],
      links: [{ label: "View Experience Page (/experience) →", to: "/experience" }],
    },
    {
      id: "fl7-exp-2",
      code: "02",
      eyebrow: "FLOOR 7 · EXPERIENCE PILLAR 02",
      title: "Full Stack Project Development",
      badge: "Full-Stack Architecture",
      description:
        "Built practical applications using React.js, Node.js, Express.js, and MySQL — implementing application features, REST APIs, database operations, authentication, and frontend-backend integration.",
      highlights: [
        "Applied in SmartBilling (inventory, invoicing, PDF reports) and Real Estate Management System (listings, agent & admin APIs).",
      ],
      tags: ["React.js", "Node.js", "Express.js", "MySQL"],
      links: [{ label: "Inspect Skills Matrix (/skills) →", to: "/skills" }],
    },
    {
      id: "fl7-exp-3",
      code: "03",
      eyebrow: "FLOOR 7 · EXPERIENCE PILLAR 03",
      title: "Problem Solving & Implementation",
      badge: "Testing & Iteration",
      description:
        "Worked independently on debugging, testing, improving application performance, and implementing new features across self-developed projects.",
      highlights: [
        "Education: Bachelor of Computer Applications (BCA), 2023 – 2026 (Completed).",
        "Workflow: Scope -> Schema & API Design -> Component UI -> Cross-Viewport Verification.",
      ],
      tags: ["Debugging", "BCA 2023–2026", "QA Testing"],
      links: [{ label: "View Experience Page (/experience) →", to: "/experience" }],
    },
  ],
  skillsOverviewStation: {
    id: "fl7-skills",
    eyebrow: "FLOOR 7 · SKILLS VISUALIZATION",
    title: "Technical Expertise Across Stack Layers",
    badge: "Verified Skills",
    description:
      "Skills span Frontend UI, Backend APIs, Relational Databases, Developer Tooling, and Graphic Design tools used across shipped portfolio work.",
    highlights: skills.map((s) => `${s.name} — ${s.category} (${s.level})`),
    tags: skills.map((s) => s.name),
    links: [{ label: "Open Skills Page (/skills) →", to: "/skills" }],
  },
  workflowStation: {
    id: "fl7-workflow",
    eyebrow: "FLOOR 7 · DEVELOPMENT WORKFLOW",
    title: "Problem-Solving & Delivery Workflow",
    badge: "Process Showcase",
    description:
      "Structured engineering workflow connecting user requirements with verifiable implementation and responsive browser checks.",
    highlights: [
      "1. Architecture & Data Modeling: Normalize MySQL tables and API routes early.",
      "2. Modular UI Engineering: Build reusable React components for desktop and mobile.",
      "3. Verification & Debugging: Validate edge cases, console output, and production builds.",
    ],
    tags: ["Architecture", "UI Components", "Validation"],
    links: [{ label: "Browse Project Case Studies (/projects) →", to: "/projects" }],
  },
};

export const FLOOR8_AI_DATA = {
  stations: {
    neuralCore: {
      id: "fl8-neural",
      eyebrow: "FLOOR 8 · NEURAL NETWORK VISUALIZATION",
      title: "Neural Layer Topology Showcase",
      badge: "Experimental / Planned Concept",
      description:
        "Conceptual spatial model illustrating multi-layer node connectivity, feature propagation, and representation weights. Visual prototype only — not a deployed product.",
      highlights: [
        "Status: Experimental Concept (Research & Architectural Study).",
        "Goal: Interactive educational visualization of node-to-node inference paths.",
      ],
      tags: ["Experimental Concept", "Topology Visual", "3D Prototype"],
      links: [],
    },
    mlPipeline: {
      id: "fl8-ml",
      eyebrow: "FLOOR 8 · MACHINE LEARNING CONCEPT",
      title: "ML Workflow & Feature Engineering Concept",
      badge: "Planned Concept",
      description:
        "Planned research pipeline demonstrating data ingestion, cleaning, training evaluation stages, and validation checkpoints.",
      highlights: [
        "Status: Planned Concept — not yet integrated as a production service.",
        "Focus: Understanding practical inference API integration for web applications.",
      ],
      tags: ["Planned Concept", "Evaluation Stages", "Web Integration"],
      links: [],
    },
    analyticsDemo: {
      id: "fl8-analytics",
      eyebrow: "FLOOR 8 · ANALYTICS CONCEPT DEMO",
      title: "AI-Assisted Data Analytics Dashboard Concept",
      badge: "Conceptual Prototype",
      description:
        "Conceptual dashboard study showing how summary KPIs, anomaly highlights, and query insights can integrate alongside SQL data stores.",
      highlights: [
        "Status: Experimental UI Concept (Not a live deployed SaaS product).",
      ],
      tags: ["Experimental", "Data Concept", "UI Study"],
      links: [],
    },
    automationFlow: {
      id: "fl8-automation",
      eyebrow: "FLOOR 8 · AUTOMATION WORKFLOW",
      title: "Automated Task & Notification Orchestration Concept",
      badge: "Experimental / Planned Concept",
      description:
        "Conceptual workflow mapping webhook triggers, backend job queues, and structured verification steps for developer tools.",
      highlights: [
        "Status: Planned R&D Exploration.",
        "Safeguard: Clearly distinguished from deployed portfolio applications on Floor 6.",
      ],
      tags: ["Automation Concept", "Job Flows", "Experimental"],
      links: [{ label: "View Deployed Projects (/projects) →", to: "/projects" }],
    },
  },
};

export const FLOOR9_CONFERENCE_DATA = {
  stations: {
    table: {
      id: "fl9-table",
      eyebrow: "FLOOR 9 · EXECUTIVE CONFERENCE TABLE",
      title: "Boardroom Collaboration & Project Review",
      badge: "Conference Suite",
      description:
        "Central Executive Conference Table designed for technical architecture walkthroughs, client requirement scoping, and milestone reviews.",
      highlights: [
        "Agenda 01: Project Scope & Database / REST API Design Review.",
        "Agenda 02: UI/UX Prototyping & Multi-Viewport Quality Standards.",
        "Agenda 03: Deployment Architecture & Post-Launch Iteration.",
      ],
      tags: ["Client Scoping", "Architecture Review", "Remote Meetings"],
      links: [{ label: "Schedule Discussion (/contact) →", to: "/contact" }],
    },
    presentationScreen: {
      id: "fl9-screen",
      eyebrow: "FLOOR 9 · PRESENTATION WALL DISPLAY",
      title: "Interactive Portfolio Capabilities Deck",
      badge: "Boardroom Presentation",
      description:
        "Overview of technical capabilities, full-stack projects, and collaboration workflows tailored for prospective clients and teams.",
      highlights: [
        "Full-Stack Apps: SmartBilling & Real Estate Management System (React, Node, Express, MySQL).",
        "Interactive Web Apps: Currency Converter, Tic-Tac-Toe, Stone Paper Scissors, Dashboard.",
        "Services: Web Development, Full Stack, Frontend, Backend, Database, Graphic Design.",
      ],
      tags: ["Live Projects", "Full-Stack Capabilities", "Verified Stack"],
      links: [
        { label: "View Projects (/projects) →", to: "/projects" },
        { label: "Open Contact Page (/contact) →", to: "/contact" },
      ],
    },
    meetingPod: {
      id: "fl9-digital",
      eyebrow: "FLOOR 9 · DIGITAL MEETING INTERFACE",
      title: "Remote Collaboration & Contact Hub",
      badge: "Direct Inquiry",
      description:
        "Digital conference terminal connecting prospective remote clients and hiring teams directly to the portfolio Contact page.",
      highlights: [
        "Direct Contact Form: Available at /contact with structured project inquiry fields.",
      ],
      tags: ["Remote Collaboration", "Contact API"],
      links: [{ label: "Open Contact Form (/contact) →", to: "/contact" }],
    },
  },
};

export const FLOOR10_PENTHOUSE_DATA = {
  stations: {
    ceoDesk: {
      id: "fl10-desk",
      eyebrow: "FLOOR 10 · CEO EXECUTIVE DESK",
      title: "Het Nariya — Founder & Full Stack Developer",
      badge: "Executive Suite",
      description:
        "Executive workspace overlooking the night skyline from the top floor of the Titanium Graphite headquarters.",
      highlights: [
        "Role: Full Stack Developer focused on scalable, responsive web software.",
        "Education: Bachelor of Computer Applications (BCA), Completed 2026.",
        "Core Stack: React.js, Node.js, Express.js, MySQL, HTML5, CSS3, JavaScript.",
      ],
      tags: ["Het Nariya", "Full Stack", "CEO Penthouse"],
      links: [
        { label: "Contact Directly (/contact) →", to: "/contact" },
        { label: "View 2D Portfolio (/portfolio) →", to: "/portfolio" },
      ],
    },
    skylineLounge: {
      id: "fl10-lounge",
      eyebrow: "FLOOR 10 · PANORAMIC SKYLINE LOUNGE",
      title: "Executive Private Lounge & City View",
      badge: "Skyline Terrace",
      description:
        "Private penthouse seating framed by floor-to-ceiling Titanium Graphite glazing with panoramic city tower views outside.",
      highlights: [
        "Explore any floor across the 10-story headquarters using the Elevator behind the executive suite.",
      ],
      tags: ["Skyline View", "Industrial Luxury"],
      links: [{ label: "Visit Floor 5 3D Office (/office) →", to: "/office" }],
    },
    meetingCorner: {
      id: "fl10-meeting",
      eyebrow: "FLOOR 10 · PRIVATE MEETING CORNER",
      title: "Executive Discussion & Advisory Table",
      badge: "Advisory Corner",
      description:
        "Intimate 4-seat executive meeting corner for focused product discussions, technical feedback, and remote project onboarding.",
      highlights: [
        "Open for freelance and remote full-stack web application engagements.",
      ],
      tags: ["Freelance", "Remote Onboarding"],
      links: [{ label: "Start a Conversation (/contact) →", to: "/contact" }],
    },
    brandingWall: {
      id: "fl10-brand",
      eyebrow: "FLOOR 10 · CORPORATE BRANDING",
      title: "HETNARIYA.DEV — Headquarters Summit",
      badge: "Level 10",
      description:
        "Thank you for touring all ten levels of the Titanium Graphite interactive headquarters.",
      highlights: [
        "Navigate back to Floor 1 Reception or any specific floor using the Elevator right outside this suite.",
      ],
      tags: ["HETNARIYA.DEV", "Titanium Graphite"],
      links: [{ label: "View Complete 2D Portfolio (/portfolio) →", to: "/portfolio" }],
    },
  },
};
