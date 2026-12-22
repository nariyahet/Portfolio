import { getProjectBySlug } from "../data/projects";

export const SITE_ORIGIN = "https://portfolio-eight-gules-gh94k7igj6.vercel.app";

export const HOME_OFFICE_ROUTE = {
  path: "/",
  label: "3D Office",
  title: "Het Nariya | Interactive 3D Developer Portfolio",
  description:
    "Explore Het Nariya's interactive 3D software developer office campus showcasing Full Stack projects, skills, services, experience, and contact info.",
};

export const OFFICE_ALIAS_ROUTE = {
  path: "/office",
  label: "3D Office",
  title: "Interactive 3D Office | Het Nariya",
  description:
    "Explore Het Nariya's interactive 3D virtual office environment using mouse, keyboard, and guided navigation.",
};

export const ROUTES = [
  {
    path: "/portfolio",
    label: "Home",
    title: "Het Nariya | Full Stack Developer",
    description:
      "Het Nariya is a Full Stack Developer building modern, scalable web applications with React.js, Node.js, Express.js, and MySQL.",
    shortDescription: "Traditional 2D portfolio overview and quick navigation.",
  },
  {
    path: "/about",
    label: "About",
    title: "About | Het Nariya — Full Stack Developer",
    description:
      "Learn about Het Nariya, a Full Stack Developer focused on React.js interfaces, Node.js and Express.js REST APIs, and MySQL databases.",
    shortDescription: "Background, approach, and core development focus.",
  },
  {
    path: "/skills",
    label: "Skills",
    title: "Skills & Technologies | Het Nariya",
    description:
      "Explore Het Nariya's technical skills across JavaScript, React.js, HTML5, CSS3, Node.js, MySQL, Git, GitHub, Photoshop, and Illustrator.",
    shortDescription: "Frontend, backend, database, and design stack.",
  },
  {
    path: "/projects",
    label: "Projects",
    title: "Projects | Het Nariya",
    description:
      "Browse featured web and full-stack projects built by Het Nariya, including SmartBilling, Real Estate Management System, Currency Converter, and more.",
    shortDescription: "Full-stack systems, live demos, and source code.",
  },
  {
    path: "/services",
    label: "Services",
    title: "Services | Het Nariya",
    description:
      "Web development, full stack application architecture, frontend UI, backend REST APIs, MySQL databases, and graphic design services.",
    shortDescription: "Web, full-stack, backend, and UI capabilities.",
  },
  {
    path: "/experience",
    label: "Experience",
    title: "Development Experience | Het Nariya",
    description:
      "Project-based development experience covering independent software development, full-stack engineering, and problem solving.",
    shortDescription: "Hands-on project engineering and iteration.",
  },
  {
    path: "/contact",
    label: "Contact",
    title: "Contact | Het Nariya",
    description:
      "Get in touch with Het Nariya for web development, full-stack projects, or collaboration via the contact form, email, GitHub, or LinkedIn.",
    shortDescription: "Send a message or connect via GitHub and LinkedIn.",
  },
];

export const NOT_FOUND_ROUTE = {
  title: "Page Not Found | Het Nariya",
  description:
    "The requested page could not be found on Het Nariya's developer portfolio.",
};

export function normalizePath(pathname) {
  if (!pathname || pathname === "/") {
    return "/";
  }

  const trimmed = pathname.replace(/\/+$/, "");
  return trimmed || "/";
}

export function getRouteMeta(pathname) {
  const normalized = normalizePath(pathname);

  if (normalized === "/") {
    return HOME_OFFICE_ROUTE;
  }

  if (normalized === OFFICE_ALIAS_ROUTE.path) {
    return OFFICE_ALIAS_ROUTE;
  }

  const exactMatch = ROUTES.find((route) => route.path === normalized);

  if (exactMatch) {
    return exactMatch;
  }

  if (normalized.startsWith("/projects/")) {
    const slug = normalized.slice("/projects/".length);
    if (!slug.includes("/")) {
      const project = getProjectBySlug(slug);
      if (project) {
        return {
          path: `/projects/${project.slug}`,
          label: project.title,
          title: `${project.title} | Projects — Het Nariya`,
          description: project.description,
        };
      }
    }
  }

  return null;
}
