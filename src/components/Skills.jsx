import { useState } from "react";
import skills from "../data/skills";

const categories = [
  "All",
  ...Array.from(new Set(skills.map((skill) => skill.category))),
];

function Skills() {
  const [activeCategory, setActiveCategory] = useState("All");

  const visibleSkills =
    activeCategory === "All"
      ? skills
      : skills.filter((skill) => skill.category === activeCategory);

  return (
    <section className="skills-section" id="skills">
      <div className="section-container">
        <div className="section-heading skills-heading">
          <span>MY SKILLS</span>

          <h1>
            Technologies I <strong>Build With</strong>
          </h1>

          <p>
            My core technologies, development tools, and creative skills used
            to build modern digital experiences.
          </p>
        </div>

        <div
          className="skills-filter"
          role="tablist"
          aria-label="Filter skills by category"
        >
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={activeCategory === category}
              className={`skills-filter-btn ${
                activeCategory === category ? "active" : ""
              }`}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="skills-grid">
          {visibleSkills.map((skill) => {
            const originalIndex = skills.findIndex(
              (item) => item.name === skill.name,
            );

            return (
              <article
                className={`skill-card ${
                  originalIndex < 4 ? "skill-card-core" : ""
                }`}
                key={skill.name}
              >
                <div className="skill-card-top">
                  <div>
                    <span className="skill-index">
                      {String(originalIndex + 1).padStart(2, "0")}
                    </span>

                    <h2>{skill.name}</h2>
                  </div>

                  <span className="skill-category">{skill.category}</span>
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
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Skills;
