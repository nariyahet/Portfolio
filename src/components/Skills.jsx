import skills from "../data/skills";

function Skills() {
  return (
    <section className="skills-section" id="skills">
      <div className="section-container">
        <div className="section-heading skills-heading">
          <span>MY SKILLS</span>

          <h2>
            Technologies I <strong>Build With</strong>
          </h2>

          <p>
            My core technologies, development tools, and creative skills used
            to build modern digital experiences.
          </p>
        </div>

        <div className="skills-grid">
          {skills.map((skill, index) => (
            <article
              className={`skill-card ${
                index < 4 ? "skill-card-core" : ""
              }`}
              key={skill.name}
            >
              <div className="skill-card-top">
                <div>
                  <span className="skill-index">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <h3>{skill.name}</h3>
                </div>

                <span className="skill-category">
                  {skill.category}
                </span>
              </div>

              <div className="skill-progress-info">
                <span>{skill.level}</span>
                <strong>{skill.percentage}%</strong>
              </div>

              <div className="skill-progress">
                <div
                  className="skill-progress-bar"
                  style={{
                    "--skill-width": `${skill.percentage}%`,
                  }}
                />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Skills;