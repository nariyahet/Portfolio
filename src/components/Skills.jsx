import skills from "../data/skills";

function Skills() {
  return (
    <section className="skills-section" id="skills">
      <div className="section-container">
        <div className="section-heading">
          <span>My Skills</span>
          <h2>Technologies & Tools</h2>
          <p>
            Technologies and creative tools I use to build modern digital
            experiences.
          </p>
        </div>

        <div className="skills-grid">
          {skills.map((skill) => (
            <div className="skill-card" key={skill.name}>
              <div className="skill-card-top">
                <h3>{skill.name}</h3>
                <span>{skill.category}</span>
              </div>

              <div className="skill-progress">
                <div className="skill-progress-bar"></div>
              </div>

              <p>{skill.level}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Skills;
