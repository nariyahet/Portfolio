import { useCallback, useEffect, useState } from "react";
import { ProjectPreviewFallback } from "./ProjectCard";

function ProjectGallery({ project }) {
  const screenshots = project.screenshots || [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    setActiveIndex(0);
    setLightboxOpen(false);
  }, [project.slug]);

  const hasMultiple = screenshots.length > 1;

  const goPrev = useCallback(() => {
    if (!hasMultiple) return;
    setActiveIndex((prev) => (prev - 1 + screenshots.length) % screenshots.length);
  }, [hasMultiple, screenshots.length]);

  const goNext = useCallback(() => {
    if (!hasMultiple) return;
    setActiveIndex((prev) => (prev + 1) % screenshots.length);
  }, [hasMultiple, screenshots.length]);

  useEffect(() => {
    if (!lightboxOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setLightboxOpen(false);
      } else if (event.key === "ArrowLeft") {
        goPrev();
      } else if (event.key === "ArrowRight") {
        goNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxOpen, goPrev, goNext]);

  if (screenshots.length === 0) {
    return (
      <div className="case-study-gallery">
        <div className="case-study-fallback-frame">
          <ProjectPreviewFallback project={project} />
        </div>
        <p className="case-study-gallery-caption">
          Visual preview fallback for {project.title}. Use the Live Demo link
          below to explore the live interface.
        </p>
      </div>
    );
  }

  const activeShot = screenshots[activeIndex] || screenshots[0];

  return (
    <div className="case-study-gallery">
      <div className="case-study-primary-shot">
        <button
          type="button"
          className="case-study-shot-trigger"
          onClick={() => setLightboxOpen(true)}
          aria-label={`Open ${project.title} screenshot in lightbox`}
        >
          <img src={activeShot.src} alt={activeShot.alt} />
          <span className="case-study-zoom-hint">Click to expand ⤢</span>
        </button>
      </div>

      {activeShot.caption && (
        <p className="case-study-gallery-caption">{activeShot.caption}</p>
      )}

      <div className="case-study-thumbnails">
        {screenshots.map((shot, index) => (
          <button
            key={shot.src}
            type="button"
            className={`case-study-thumb ${index === activeIndex ? "active" : ""}`}
            onClick={() => {
              setActiveIndex(index);
              setLightboxOpen(true);
            }}
            aria-label={`Preview screenshot ${index + 1} of ${project.title}`}
          >
            <img src={shot.src} alt={shot.alt} loading="lazy" />
          </button>
        ))}
      </div>

      {lightboxOpen && (
        <div
          className="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} screenshot preview`}
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="lightbox-dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="lightbox-header">
              <span>
                {project.title} — Screenshot {activeIndex + 1} of{" "}
                {screenshots.length}
              </span>

              <button
                type="button"
                className="lightbox-close"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close screenshot preview"
              >
                ×
              </button>
            </div>

            <div className="lightbox-media">
              {hasMultiple && (
                <button
                  type="button"
                  className="lightbox-nav prev"
                  onClick={goPrev}
                  aria-label="Previous screenshot"
                >
                  ‹
                </button>
              )}

              <img src={activeShot.src} alt={activeShot.alt} />

              {hasMultiple && (
                <button
                  type="button"
                  className="lightbox-nav next"
                  onClick={goNext}
                  aria-label="Next screenshot"
                >
                  ›
                </button>
              )}
            </div>

            {activeShot.caption && (
              <p className="lightbox-caption">{activeShot.caption}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default ProjectGallery;
