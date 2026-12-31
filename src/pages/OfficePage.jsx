import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "../context/RouterContext";
import { OfficeEngine } from "../office/OfficeEngine";
import OfficeHUD from "../components/office/OfficeHUD";
import OfficeFallback from "../components/office/OfficeFallback";
import "../styles/office.css";

function OfficePage() {
  const containerRef = useRef(null);
  const engineRef = useRef(null);
  const { navigate } = useRouter();

  const [webglFailed, setWebglFailed] = useState(false);
  const [isSceneReady, setIsSceneReady] = useState(false);
  const [hudState, setHudState] = useState({
    zoneIndex: 0,
    mode: "scroll",
    progressPct: 0,
    paused: false,
    qualityTier: "high",
    gateOpen: false,
    nearReception: false,
    receptionOpen: false,
    selectedProjectSlug: null,
    meetingRoomContext: null,
    activePanel: null,
    activeHint: null,
    tourStatus: "idle",
    tourStep: 0,
    receptionistState: "seated",
    receptionistLabel: "",
  });

  const handleExit = useCallback(() => {
    navigate("/portfolio");
  }, [navigate]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const container = containerRef.current;
    if (!container) {
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }

    const engine = new OfficeEngine(container, {
      onStateChange: (nextState) => setHudState(nextState),
      onReady: () => setIsSceneReady(true),
      onWebGLError: () => {
        setIsSceneReady(true);
        setWebglFailed(true);
      },
      onEscape: () => {
        if (engineRef.current?.paused) {
          engineRef.current.setPaused(false);
        }
      },
    });

    engineRef.current = engine;

    return () => {
      document.body.style.overflow = prevOverflow;
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const handleSelectZone = useCallback((zoneIndex) => {
    engineRef.current?.goToZone(zoneIndex);
  }, []);

  const handleGuideToZone = useCallback((zoneIndex, openPanelId = null) => {
    engineRef.current?.guideFromReception(zoneIndex, openPanelId);
  }, []);

  const handleSelectPanel = useCallback((panelId) => {
    engineRef.current?.setActivePanel(panelId);
  }, []);

  const handleTriggerHint = useCallback(() => {
    engineRef.current?.triggerProximityAction();
  }, []);

  const handleStartTour = useCallback(() => {
    engineRef.current?.startGuidedTour();
  }, []);

  const handlePauseTour = useCallback(() => {
    engineRef.current?.pauseGuidedTour();
  }, []);

  const handleResumeTour = useCallback(() => {
    engineRef.current?.resumeGuidedTour();
  }, []);

  const handleSkipTour = useCallback(() => {
    engineRef.current?.skipGuidedTour();
  }, []);

  const handleEnterFreeExplore = useCallback(() => {
    engineRef.current?.enterFreeExplore();
  }, []);

  const handleScrubProgress = useCallback((progress) => {
    engineRef.current?.setScrollProgress(progress);
  }, []);

  const handleTogglePause = useCallback(() => {
    if (!engineRef.current) return;
    engineRef.current.setPaused(!engineRef.current.paused);
  }, []);

  const handleReturnToScroll = useCallback(() => {
    engineRef.current?.releaseFreeExplore();
  }, []);

  const handleToggleGate = useCallback(() => {
    engineRef.current?.toggleGate();
  }, []);

  const handleToggleReception = useCallback((open) => {
    engineRef.current?.setReceptionOpen(open);
  }, []);

  const handleSelectProject = useCallback((slug) => {
    engineRef.current?.setSelectedProject(slug);
  }, []);

  const handleToggleMeetingDoor = useCallback((doorId) => {
    engineRef.current?.toggleMeetingDoor(doorId);
  }, []);

  const handleCycleSlide = useCallback((delta) => {
    engineRef.current?.cyclePresentationSlide(delta);
  }, []);

  const handleToggleProjectDetails = useCallback(() => {
    engineRef.current?.toggleActiveProjectDetails();
  }, []);

  const handleExitPresentation = useCallback(() => {
    engineRef.current?.exitPresentationMode();
  }, []);

  const handleZoom = useCallback((delta) => {
    engineRef.current?.zoomBy(delta);
  }, []);

  const handleCycleQuality = useCallback(() => {
    engineRef.current?.cycleQualityTier();
  }, []);

  return (
    <section className="office-viewport" aria-label="Interactive 3D Office">
      <div
        className="office-canvas-host"
        ref={containerRef}
        aria-hidden={webglFailed}
      />

      {!isSceneReady && !webglFailed && (
        <div
          className="office-loading office-loading-overlay"
          role="status"
          aria-live="polite"
        >
          <span className="office-loading-spinner" aria-hidden="true" />
          <span>Preparing your interactive office...</span>
        </div>
      )}

      {webglFailed ? (
        <OfficeFallback onExit={handleExit} />
      ) : (
        <OfficeHUD
          hudState={hudState}
          onSelectZone={handleSelectZone}
          onGuideToZone={handleGuideToZone}
          onSelectPanel={handleSelectPanel}
          onTriggerHint={handleTriggerHint}
          onStartTour={handleStartTour}
          onPauseTour={handlePauseTour}
          onResumeTour={handleResumeTour}
          onSkipTour={handleSkipTour}
          onEnterFreeExplore={handleEnterFreeExplore}
          onScrubProgress={handleScrubProgress}
          onTogglePause={handleTogglePause}
          onReturnToScroll={handleReturnToScroll}
          onToggleGate={handleToggleGate}
          onToggleReception={handleToggleReception}
          onSelectProject={handleSelectProject}
          onToggleMeetingDoor={handleToggleMeetingDoor}
          onCycleSlide={handleCycleSlide}
          onToggleProjectDetails={handleToggleProjectDetails}
          onExitPresentation={handleExitPresentation}
          onZoom={handleZoom}
          onExit={handleExit}
          onCycleQuality={handleCycleQuality}
        />
      )}
    </section>
  );
}

export default OfficePage;
