function About() {
  return (
    <section id="about">
      <div className="container">
        <h1 className="section-title">About Me</h1>

        <p className="section-subtitle">
          I build practical, scalable and user-focused web applications with
          modern frontend and backend technologies.
        </p>

        <div className="about-grid">
          <div className="about-text glass-card">
            <p>
              I'm <strong>Het Nariya</strong>, a Full Stack Developer focused on
              building modern web applications that combine clean design with
              reliable backend architecture.
            </p>

            <p>
              I work across the complete development lifecycle — from responsive
              React.js interfaces and reusable components to secure REST APIs,
              authentication, database design and deployment.
            </p>

            <p>
              I enjoy turning real-world ideas into polished digital products
              that are fast, responsive, maintainable and easy to use.
            </p>

            <div className="skill-list">
              <span className="skill-tag">JavaScript</span>
              <span className="skill-tag">React.js</span>
              <span className="skill-tag">Node.js</span>
              <span className="skill-tag">Express.js</span>
              <span className="skill-tag">MySQL</span>
              <span className="skill-tag">REST APIs</span>
              <span className="skill-tag">Git & GitHub</span>
            </div>
          </div>

          <div className="about-details glass-card">
            <div className="about-detail-item">
              <div>
                <strong>Role</strong>
                <span>Full Stack Developer</span>
              </div>
            </div>

            <div className="about-detail-item">
              <div>
                <strong>Core Focus</strong>
                <span>Modern Web Applications</span>
              </div>
            </div>

            <div className="about-detail-item">
              <div>
                <strong>Backend</strong>
                <span>Node.js, Express.js & REST APIs</span>
              </div>
            </div>

            <div className="about-detail-item">
              <div>
                <strong>Database</strong>
                <span>MySQL & Relational Data</span>
              </div>
            </div>

            <div className="about-detail-item">
              <div>
                <strong>Availability</strong>
                <span>Freelance & Remote Projects</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default About;
