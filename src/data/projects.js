const projects = [
  {
    id: 1,
    slug: "smartbilling",
    title: "SmartBilling",
    type: "Full Stack Web Application",
    purpose:
      "Streamline product inventory, customer records, billing workflows, and invoice generation in one unified system.",
    description:
      "A full-stack billing and invoice management system built with React.js, Node.js, Express.js and MySQL. Includes secure authentication, product management, billing, invoice generation and a responsive dashboard.",
    overview:
      "SmartBilling is a full-stack billing and business management application designed for day-to-day retail and service operations. It brings together authenticated access, product and customer directories, cart-based billing, automated invoice creation, invoice history tracking, sales reporting, and low-stock monitoring in a single web interface.",
    problemStatement:
      "Managing billing, customer records, stock quantities, and past invoices across disconnected spreadsheets or manual registers creates repetitive data entry and inventory visibility gaps. SmartBilling addresses this by connecting inventory, customer management, and invoice generation to a shared relational database.",
    image: "/projects/smartBilling.png",
    screenshots: [
      {
        src: "/projects/smartBilling.png",
        alt: "SmartBilling dashboard displaying customer, product, invoice, and sales totals alongside low stock alerts and business summary",
        caption:
          "Dashboard view showing KPI totals, Low Stock Products monitoring, and Business Summary.",
      },
    ],
    technologies: ["React.js", "Node.js", "Express.js", "MySQL"],
    techDetails: [
      { name: "React.js", role: "Frontend UI & state management" },
      { name: "Node.js", role: "Server runtime environment" },
      { name: "Express.js", role: "REST API & route handlers" },
      { name: "MySQL", role: "Relational database storage" },
      { name: "Git", role: "Version control" },
      { name: "GitHub", role: "Repository hosting" },
    ],
    features: [
      "Authentication",
      "Product Management",
      "Customer Management",
      "Cart & Billing",
      "Invoice Generation",
      "Invoice History",
      "Invoice PDF Download",
      "Dashboard",
      "Low Stock Alerts",
      "Sales Report",
      "Business Settings",
    ],
    challenges: [
      {
        challenge: "Keeping product stock synchronized with generated invoices",
        solution:
          "Structured relational MySQL tables linking products, customers, and invoices so billing updates inventory counts and triggers low-stock alerts when items drop to threshold levels.",
      },
      {
        challenge: "Connecting multi-step billing workflows across frontend and backend",
        solution:
          "Built dedicated Express.js REST endpoints consumed by modular React views for Dashboard, Products, Customers, Invoices, Invoice History, and Sales Reports.",
      },
      {
        challenge: "Protecting business data while supporting live demo evaluation",
        solution:
          "Implemented authenticated user sessions alongside a dedicated demo account so visitors can evaluate the workflow without exposing production configurations.",
      },
    ],
    liveDemo: "https://smartbilling-sigma.vercel.app/",
    github: "https://github.com/nariyahet/SmartBilling",
    demoEmail: "demo@smartbilling.com",
    demoPassword: "Demo@12345",
  },

  {
    id: 2,
    slug: "real-estate",
    title: "Real Estate Management System",
    type: "Full Stack Web Application",
    purpose:
      "Provide a centralized admin and property management platform for listings, agents, users, and status tracking.",
    description:
      "A full-stack real estate management platform built with React.js, Node.js, Express.js and MySQL. Includes secure authentication, property management, agent operations, admin APIs, search and filtering, CRUD operations and a responsive interface.",
    overview:
      "The Real Estate Management System is a full-stack property administration platform powered by React.js, Node.js, Express.js, and MySQL. It equips administrators and operators with a structured dashboard to oversee users, agents, and property listings across Available, Sold, Rented, and Inactive statuses.",
    problemStatement:
      "Coordinating property listings, agent assignments, user accounts, and changing availability statuses becomes error-prone without centralized CRUD controls and filtering. This platform consolidates property inventory, agent operations, and admin APIs into one responsive workspace.",
    image: "/projects/realEstate.png",
    screenshots: [
      {
        src: "/projects/realEstate.png",
        alt: "Real Estate Management System admin dashboard showing user, agent, and property counts with status breakdown cards",
        caption:
          "Admin dashboard displaying user, agent, and property counts with Available, Sold, Rented, and Inactive status cards.",
      },
    ],
    technologies: ["React.js", "Node.js", "Express.js", "MySQL"],
    techDetails: [
      { name: "React.js", role: "Responsive admin & listing UI" },
      { name: "Node.js", role: "Backend runtime" },
      { name: "Express.js", role: "Admin, agent & property APIs" },
      { name: "MySQL", role: "Relational property & user data" },
      { name: "Git", role: "Version control" },
      { name: "GitHub", role: "Repository hosting" },
    ],
    features: [
      "Secure Authentication",
      "Admin Dashboard & Overview",
      "Property CRUD Management",
      "Agent Operations",
      "User Management",
      "Property Status Tracking (Available, Sold, Rented, Inactive)",
      "Search & Filtering",
      "Admin REST APIs",
      "Responsive Interface",
    ],
    challenges: [
      {
        challenge: "Managing role-oriented entities across users, agents, and properties",
        solution:
          "Designed normalized MySQL relationships and dedicated Express.js admin and agent routes to keep property ownership and status updates consistent.",
      },
      {
        challenge: "Keeping large property records easy to locate and update",
        solution:
          "Implemented structured search, filtering, and status-grouped summary cards in React.js so administrators can inspect Available, Sold, Rented, and Inactive properties at a glance.",
      },
    ],
    liveDemo: "https://real-estate-eight-ochre.vercel.app/",
    github: "https://github.com/nariyahet/real-estate",
    demoEmail: "demo@realestate.com",
    demoPassword: "Demo@123",
  },

  {
    id: 3,
    slug: "dashboard",
    title: "Dashboard",
    type: "Frontend Web Interface",
    purpose:
      "Present operational statistics, summaries, and key metrics in a structured, responsive browser dashboard.",
    description:
      "A responsive dashboard interface designed to present data, statistics, and important information in a clean and organized layout.",
    overview:
      "Dashboard is a clean, responsive frontend interface built with core web technologies to organize statistics, summary panels, and structured information blocks. It focuses on visual hierarchy, readable spacing, and adaptable grid behavior across desktop and mobile screens.",
    problemStatement:
      "Raw data and multi-metric summaries quickly become cluttered on smaller screens without clear card boundaries and grid discipline. This project addresses layout readability by organizing metrics into consistent, responsive visual blocks using pure HTML, CSS, and JavaScript.",
    image: null,
    screenshots: [],
    technologies: ["HTML", "CSS", "JavaScript"],
    techDetails: [
      { name: "HTML", role: "Semantic dashboard structure" },
      { name: "CSS", role: "Responsive grid & card styling" },
      { name: "JavaScript", role: "Interactive UI behavior" },
      { name: "Git", role: "Version control" },
      { name: "GitHub", role: "Repository & Pages hosting" },
    ],
    features: [
      "Structured Statistics & Summary Cards",
      "Clean Information Hierarchy",
      "Responsive Multi-Viewport Layout",
      "Organized Navigation & Content Panels",
      "Lightweight Dependency-Free Implementation",
    ],
    challenges: [
      {
        challenge: "Maintaining balanced card alignment across desktop, tablet, and mobile screens",
        solution:
          "Used flexible CSS grid and media-query breakpoints so metric cards and content panels reflow cleanly without horizontal overflow.",
      },
      {
        challenge: "Presenting dense information without visual clutter",
        solution:
          "Applied consistent card padding, typographic contrast, and grouped sections in semantic HTML to keep key figures scannable.",
      },
    ],
    liveDemo: "https://nariyahet.github.io/Dashboard-/",
    github: "https://github.com/nariyahet/Dashboard-",
  },

  {
    id: 4,
    slug: "tic-tac-toe",
    title: "Tic-Tac-Toe",
    type: "Interactive Browser Game",
    purpose:
      "Deliver a responsive, interactive Tic-Tac-Toe game supporting both local 2-player matches and computer play.",
    description:
      "A responsive interactive Tic-Tac-Toe game with a simple interface and smooth gameplay experience.",
    overview:
      "Tic-Tac-Toe is an interactive browser game built with HTML, CSS, and JavaScript. It supports both 2 Players and vs Computer modes, tracks Player O, Draws, and Player X scores, highlights the current turn, and provides quick Reset Game and Clear Scores controls.",
    problemStatement:
      "Traditional static board implementations often lack clear turn feedback, opponent mode switching, and persistent round score tracking. This application solves that by combining mode selection, live turn indicators, and instant board/score reset controls in a clean layout.",
    image: "/projects/tic-tac-toe.png",
    screenshots: [
      {
        src: "/projects/tic-tac-toe.png",
        alt: "Tic-Tac-Toe interface showing 2 Players and vs Computer modes, Player O, Draws, and Player X scoreboards, and the 3x3 board",
        caption:
          "Game interface featuring 2 Players / vs Computer mode toggle, live turn indicator, scorecards, and 3x3 board.",
      },
    ],
    technologies: ["HTML", "CSS", "JavaScript"],
    techDetails: [
      { name: "HTML", role: "Board & control markup" },
      { name: "CSS", role: "Board styling & responsive layout" },
      { name: "JavaScript", role: "Game logic, AI turns & score state" },
      { name: "Git", role: "Version control" },
      { name: "GitHub", role: "Repository & Pages hosting" },
    ],
    features: [
      "2 Players & vs Computer Modes",
      "Free Play Mode Selector",
      "Player O, Draws & Player X Score Tracking",
      "Live Current Turn Indicator",
      "Interactive 3x3 Game Board",
      "Reset Game & Clear Scores Controls",
      "Sound, Statistics & Settings Controls",
    ],
    challenges: [
      {
        challenge: "Managing turn transitions and win/draw detection reliably across modes",
        solution:
          "Centralized board-state evaluation in JavaScript to check winning combinations and draw conditions after every move while preventing invalid clicks on occupied cells.",
      },
      {
        challenge: "Keeping gameplay controls intuitive on both desktop and mobile viewports",
        solution:
          "Structured the mode toggle, scorecards, 3x3 grid, and Reset/Clear actions in a compact centered layout.",
      },
    ],
    liveDemo: "https://nariyahet.github.io/Tic-Tac-Toe/",
    github: "https://github.com/nariyahet/Tic-Tac-Toe",
  },

  {
    id: 5,
    slug: "stone-paper-scissors",
    title: "Stone Paper Scissors",
    type: "Interactive Browser Game",
    purpose:
      "Provide an engaging Stone Paper Scissors browser game with multiple match formats, AI levels, and score tracking.",
    description:
      "An interactive Stone Paper Scissors game built with JavaScript featuring real-time player and computer choices with score tracking.",
    overview:
      "Stone Paper Scissors (presented as Rock Paper Scissors) is an interactive JavaScript game featuring Classic, Best of 3, Best of 5, Best of 10, and Challenge modes alongside selectable AI Intelligence levels. Players can pick moves via click or keyboard shortcuts (R, P, S) while tracking Round, Streak, and Best Score.",
    problemStatement:
      "Basic single-round rock-paper-scissors demos provide minimal replayability and unclear round outcomes. This project enhances usability with structured match formats, real-time move comparison between Player and AI Core, streak counters, and keyboard shortcuts.",
    image: "/projects/stone-paper-scissors.png",
    screenshots: [
      {
        src: "/projects/stone-paper-scissors.png",
        alt: "Stone Paper Scissors game interface with game mode selector, AI intelligence dropdown, Player vs AI Core scoreboard, and Rock Paper Scissors move cards",
        caption:
          "Game arena showing match mode pills, AI Intelligence selector, Player vs AI Core scoreboard, and R/P/S move cards.",
      },
    ],
    technologies: ["HTML", "CSS", "JavaScript"],
    techDetails: [
      { name: "HTML", role: "Arena & scoreboard structure" },
      { name: "CSS", role: "Card layouts & responsive styling" },
      { name: "JavaScript", role: "Match modes, AI logic & keyboard input" },
      { name: "Git", role: "Version control" },
      { name: "GitHub", role: "Repository & Pages hosting" },
    ],
    features: [
      "Multiple Game Modes (Classic, Best of 3, Best of 5, Best of 10, Challenge)",
      "Selectable AI Intelligence Levels",
      "Real-Time Player vs AI Core Scoreboard",
      "Round, Streak & Best Score Tracking",
      "Keyboard Shortcuts (R, P, S) & Card Controls",
      "One-Click Reset Game",
    ],
    challenges: [
      {
        challenge: "Supporting multiple match formats and streak tracking cleanly",
        solution:
          "Separated round outcome resolution from match-mode state in JavaScript so Classic, Best-of-N, and Challenge modes share the same move handler while updating Round, Streak, and Best Score accurately.",
      },
      {
        challenge: "Making move selection fast across mouse, touch, and keyboard",
        solution:
          "Added clickable Rock, Paper, and Scissors cards paired with R, P, and S keyboard listeners and instant visual move-comparison feedback.",
      },
    ],
    liveDemo: "https://nariyahet.github.io/Stone-Paper-Scissors-Game/",
    github: "https://github.com/nariyahet/Stone-Paper-Scissors-Game",
  },

  {
    id: 6,
    slug: "currency-converter",
    title: "Currency Converter",
    type: "Frontend Utility Web App",
    purpose:
      "Enable fast, clean currency conversions with preset amounts, quick swapping, and shareable results.",
    description:
      "A responsive currency conversion application that provides a simple interface for converting currencies.",
    overview:
      "Currency Converter (CurrencyPro) is a responsive frontend web application built with HTML, CSS, and JavaScript for converting amounts between global currencies. It includes quick amount presets (1, 10, 100, 1K, 10K), country-flagged From/To currency selectors, one-click currency swapping, Copy and Share actions, and a theme toggle.",
    problemStatement:
      "Quick currency checks often require navigating ad-heavy portals or repeatedly retyping amounts and swapping pairs manually. This application streamlines conversion into a focused card interface with preset amounts, instant From/To swapping, and one-click result copying.",
    image: "/projects/currency-converter.png",
    screenshots: [
      {
        src: "/projects/currency-converter.png",
        alt: "Currency Converter interface showing amount input, quick amount presets, INR to USD selectors with swap button, live rate result, and Convert, Copy, and Share buttons",
        caption:
          "CurrencyPro converter displaying amount presets, From/To selectors with flags, live conversion output, and Convert/Copy/Share actions.",
      },
    ],
    technologies: ["HTML", "CSS", "JavaScript"],
    techDetails: [
      { name: "HTML", role: "Form & converter markup" },
      { name: "CSS", role: "Card layout & dark/light theme styling" },
      { name: "JavaScript", role: "Rate conversion, swap & clipboard actions" },
      { name: "Git", role: "Version control" },
      { name: "GitHub", role: "Repository & Pages hosting" },
    ],
    features: [
      "Live Currency Rate Conversion",
      "Quick Amount Presets (1, 10, 100, 1K, 10K)",
      "From & To Currency Selectors with Flags",
      "One-Click Currency Swap",
      "Copy & Share Conversion Result",
      "Theme Toggle & Responsive Layout",
    ],
    challenges: [
      {
        challenge: "Synchronizing amount inputs, preset buttons, and currency swaps without stale outputs",
        solution:
          "Wired preset selections, From/To dropdowns, and the swap action through a shared conversion update function in JavaScript so displayed rates and totals stay consistent.",
      },
      {
        challenge: "Making conversion outputs immediately reusable",
        solution:
          "Added dedicated Copy and Share actions alongside clear unit-rate and timestamp readouts.",
      },
    ],
    liveDemo: "https://nariyahet.github.io/Currency-Converter/",
    github: "https://github.com/nariyahet/Currency-Converter",
  },
];

export function getProjectBySlug(slug) {
  return projects.find((project) => project.slug === slug) || null;
}

export default projects;
