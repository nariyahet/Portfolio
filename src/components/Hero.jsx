import { Link } from "../context/RouterContext";

function Hero() {
  const downloadResume = async () => {
    try {
      const response = await fetch("/Resume/Het_Nariya_Resume.pdf");

      if (!response.ok) {
        throw new Error("Resume file not found");
      }

      const blob = await response.blob();

      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = "Het_Nariya_Resume.pdf";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Resume download failed:", error);
      alert("Unable to download resume. Please try again.");
    }
  };

  return (
    <section id="home" className="hero">
      <div className="container">
        <div className="hero-content">
          <div className="hero-badge">
            <i className="fas fa-circle"></i>
            Available for Freelance Projects
          </div>

          <h1>
            Hi, I'm <span className="highlight">Het Nariya</span>
            <br />
            Full Stack Developer
          </h1>

          <p>
            I design and build modern, scalable web applications with React.js,
            Node.js, Express.js and MySQL. I focus on clean architecture,
            responsive interfaces and reliable user experiences that turn ideas
            into real digital products.
          </p>

          <div className="btn-group">
            <Link to="/projects" className="btn btn-primary">
              <i className="fas fa-code"></i>
              View My Work
            </Link>

            <Link to="/contact" className="btn btn-outline">
              <i className="fas fa-paper-plane"></i>
              Let's Work Together
            </Link>

            <a
              href="/resume/Het_Nariya_Resume.pdf"
              download="Het_Nariya_Resume.pdf"
              className="btn btn-resume"
            >
              <i className="fas fa-file-arrow-down"></i>
              Download Resume
            </a>

            <Link to="/office" className="btn btn-office">
              Explore 3D World
            </Link>
          </div>

          <div className="hero-trust">
            <span>
              <i className="fas fa-check-circle"></i>
              React.js
            </span>

            <span>
              <i className="fas fa-check-circle"></i>
              Node.js
            </span>

            <span>
              <i className="fas fa-check-circle"></i>
              Express.js
            </span>

            <span>
              <i className="fas fa-check-circle"></i>
              MySQL
            </span>

            <span>
              <i className="fas fa-check-circle"></i>
              REST APIs
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
