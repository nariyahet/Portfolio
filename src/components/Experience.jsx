import "../styles/sections.css";

function Experience() {
  return (
    <section className="experience-section" id="experience">
      <div className="experience-container">
        <div className="experience-heading">
          <span className="section-label">MY JOURNEY</span>

          <h2>Experience & Education</h2>

          <p>
            My journey in software development, building projects and
            continuously improving my technical skills.
          </p>
        </div>

        <div className="experience-timeline">
          <div className="experience-item">
            <div className="experience-dot"></div>

            <div className="experience-card">
              <span className="experience-date">CURRENT</span>

              <h3>Software Developer</h3>

              <h4>Independent Developer</h4>

              <p>
                Building responsive web applications and full-stack projects
                using modern frontend, backend, and database technologies.
              </p>

              <div className="experience-tech">
                <span>React.js</span>
                <span>Node.js</span>
                <span>MySQL</span>
                <span>JavaScript</span>
              </div>
            </div>
          </div>

          <div className="experience-item">
            <div className="experience-dot"></div>

            <div className="experience-card">
              <span className="experience-date">EDUCATION</span>

              <h3>Bachelor of Computer Applications</h3>

              <h4>Bhagwan Mahavir College of Computer Application</h4>

              <p>
                Studying computer applications with a focus on programming,
                software development, databases, and web technologies.
              </p>

              <div className="experience-tech">
                <span>Programming</span>
                <span>Web Development</span>
                <span>Database</span>
              </div>
            </div>
          </div>

          <div className="experience-item">
            <div className="experience-dot"></div>

            <div className="experience-card">
              <span className="experience-date">PROJECT EXPERIENCE</span>

              <h3>Full Stack Projects</h3>

              <h4>Personal & Freelance-Oriented Projects</h4>

              <p>
                Developed practical projects including billing software,
                dashboards, games, utility applications, and responsive
                websites.
              </p>

              <div className="experience-tech">
                <span>HTML</span>
                <span>CSS</span>
                <span>JavaScript</span>
                <span>Git/GitHub</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Experience;
