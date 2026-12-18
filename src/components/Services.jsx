import services from "../data/services";
import "../styles/sections.css";

function Services() {
  return (
    <section className="services-section" id="services">
      <div className="services-container">
        <div className="services-heading">
          <span className="section-label">WHAT I DO</span>

          <h1>Services</h1>

          <p>
            I build modern digital experiences, web applications, and creative
            designs using the technologies I work with.
          </p>
        </div>

        <div className="services-grid">
          {services.map((service) => (
            <article className="service-card" key={service.id}>
              <div className="service-top">
                <div className="service-icon">{service.icon}</div>

                <span className="service-number">
                  {String(service.id).padStart(2, "0")}
                </span>
              </div>

              <h2>{service.title}</h2>

              <p>{service.description}</p>

              <div className="service-technologies">
                {service.technologies.map((technology) => (
                  <span key={technology}>{technology}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Services;
