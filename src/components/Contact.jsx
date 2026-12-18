import { useState } from "react";
import "../styles/sections.css";

function Contact() {
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    const form = e.currentTarget;
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();

    setStatus("");

    if (!name || !email || !message) {
      setStatus("Please fill in all fields.");
      return;
    }

    try {
      setSending(true);

      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          message,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to send message.");
      }

      setStatus("Message sent successfully! 🚀");
      form.reset();
    } catch (error) {
      console.error("Contact form error:", error);

      setStatus(
        error.message ||
          "Unable to send your message. Please try again later.",
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="section contact-section" id="contact">
      <div className="section-container">
        <div className="section-heading">
          <span className="section-label">GET IN TOUCH</span>

          <h1>
            Let's <span>Work Together</span>
          </h1>

          <p>
            Have a project in mind or looking for a developer? Send me a
            message and let's build something great together.
          </p>
        </div>

        <div className="contact-grid">
          <div className="contact-info">
            <div className="contact-card">
              <div className="contact-icon">✉</div>

              <div>
                <span>Email</span>
                <a href="mailto:nariyahet49@gmail.com">
                  nariyahet49@gmail.com
                </a>
              </div>
            </div>

            <div className="contact-card">
              <div className="contact-icon">GH</div>

              <div>
                <span>GitHub</span>
                <a
                  href="https://github.com/nariyahet"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  github.com/nariyahet
                </a>
              </div>
            </div>

            <div className="contact-card">
              <div className="contact-icon">in</div>

              <div>
                <span>LinkedIn</span>
                <a
                  href="https://www.linkedin.com/in/het-nariya-ba4842340/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  LinkedIn Profile
                </a>
              </div>
            </div>

            <div className="contact-availability">
              <span className="availability-dot"></span>

              <div>
                <strong>Available for work</strong>
                <p>Open to freelance and full-time opportunities.</p>
              </div>
            </div>
          </div>

          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Your Name</label>

              <input
                id="name"
                name="name"
                type="text"
                placeholder="Enter your name"
                autoComplete="name"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address</label>

              <input
                id="email"
                name="email"
                type="email"
                placeholder="Enter your email"
                autoComplete="email"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="message">Message</label>

              <textarea
                id="message"
                name="message"
                rows="6"
                placeholder="Tell me about your project..."
                required
              ></textarea>
            </div>

            {status && (
              <p
                className={`contact-status ${
                  status.includes("successfully")
                    ? "success"
                    : "error"
                }`}
                role="status"
              >
                {status}
              </p>
            )}

            <button
              type="submit"
              className="contact-submit"
              disabled={sending}
            >
              {sending ? "Sending..." : "Send Message"}

              {!sending && <span>↗</span>}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export default Contact;

