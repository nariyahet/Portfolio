import "../styles/sections.css";

const experiencePillars = [
  {
    id: "01",
    label: "PROJECT-BASED EXPERIENCE",
    title: "01. Independent Software Development",
    description:
      "Independently designed, developed, and tested multiple web applications and software projects. Worked across frontend development, backend APIs, database integration, authentication, and responsive UI development.",
    technologies: ["HTML", "CSS", "JavaScript", "Git", "GitHub"],
  },
  {
    id: "02",
    label: "FULL-STACK ARCHITECTURE",
    title: "02. Full Stack Project Development",
    description:
      "Built practical applications using React.js, Node.js, Express.js, and MySQL. Implemented application features, REST APIs, database operations, authentication, and complete frontend-backend integration.",
    technologies: ["React.js", "Node.js", "Express.js", "MySQL"],
  },
  {
    id: "03",
    label: "TESTING & ITERATION",
    title: "03. Problem Solving & Implementation",
    description:
      "Worked independently on debugging, testing, improving application performance, and implementing new features across self-developed projects.",
    technologies: ["JavaScript", "React.js", "Node.js", "Git", "GitHub"],
  },
];

function Experience() {
  return (
    <section className="experience-section" id="experience">
      <div className="experience-container">
        <div className="experience-heading">
          <span className="section-label">MY JOURNEY</span>

          <h1>Development Experience</h1>

          <p>
            Building real-world projects through independent learning,
            experimentation, and hands-on development.
          </p>
        </div>

        <div className="experience-timeline">
          {experiencePillars.map((item) => (
            <div className="experience-item" key={item.id}>
              <div className="experience-dot" aria-hidden="true"></div>

              <article className="experience-card">
                <span className="experience-date">{item.label}</span>

                <h2>{item.title}</h2>

                <p>{item.description}</p>

                <div className="experience-tech">
                  {item.technologies.map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Experience;
