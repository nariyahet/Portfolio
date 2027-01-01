import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "../context/RouterContext";
import { HQEngine } from "../hq/HQEngine";
import { HQ_CONFIG } from "../hq/config/hqConfig";
import { ELEVATOR_FLOORS } from "../hq/elevator/elevatorConfig";
import HeadquartersHUD from "../components/hq/HeadquartersHUD";
import OfficeFallback from "../components/office/OfficeFallback";
import {
  DEFAULT_FRESH_HQ_SPAWN,
  loadHQPlayerState,
} from "../shared/utils/playerPersistence";
import "../styles/hq.css";

const INITIAL_OFFICE_HUD = {
  zoneIndex: 0,
  mode: "scroll",
  progressPct: 0,
  paused: false,
  qualityTier: "high",
  gateOpen: false,
  nearReception: false,
  receptionOpen: false,
  selectedProjectSlug: null,
  activePanel: null,
  activeHint: null,
  tourStatus: "idle",
  tourStep: 0,
  receptionistState: "seated",
  receptionistLabel: "",
};

function HeadquartersPage() {
  const containerRef = useRef(null);
  const officeContainerRef = useRef(null);
  const engineRef = useRef(null);
  const officeEngineRef = useRef(null);
  const officeHUDRef = useRef(null);
  const enterOfficeInFlightRef = useRef(false);
  const transitionTimerRef = useRef(null);
  const { navigate } = useRouter();

  const initialSavedHQ = useRef(loadHQPlayerState()).current;
  const initialFloor =
    initialSavedHQ?.floor >= 1 && initialSavedHQ?.floor <= 10
      ? initialSavedHQ.floor
      : DEFAULT_FRESH_HQ_SPAWN.floor;
  const initialFloorInfo = ELEVATOR_FLOORS[initialFloor - 1] || ELEVATOR_FLOORS[0];
  const loadingMessage = !initialSavedHQ
    ? "Loading Floor 05 — Main Portfolio Office..."
    : initialFloor === 5
      ? "Restoring Floor 05 — Main Portfolio Office..."
      : initialFloor > 1
        ? `Restoring Floor ${String(initialFloor).padStart(2, "0")} — ${initialFloorInfo.title}...`
        : "Restoring Corporate Headquarters...";

  const [webglFailed, setWebglFailed] = useState(false);
  const [isSceneReady, setIsSceneReady] = useState(false);
  const [stageMode, setStageMode] = useState("hq"); // "hq" | "entering-office" | "floor5-office"
  const [officeHudState, setOfficeHudState] = useState(INITIAL_OFFICE_HUD);
  const [hudState, setHudState] = useState({
    viewMode:
      !initialSavedHQ
        ? DEFAULT_FRESH_HQ_SPAWN.viewMode
        : initialFloor > 1
          ? initialSavedHQ.viewMode && initialSavedHQ.viewMode !== "overview"
            ? initialSavedHQ.viewMode
            : initialFloor === 5
              ? "upper_landing"
              : "upper_floor"
          : initialSavedHQ.viewMode || "overview",
    qualityTier: "high",
    doorsOpen: false,
    floor5InOffice:
      initialFloor === 5 &&
      (initialSavedHQ ? initialSavedHQ.z >= -0.15 : DEFAULT_FRESH_HQ_SPAWN.z >= -0.15),
    floor5Arrival: null,
    nearEntrance: false,
    insideVestibule: false,
    nearReception: false,
    inElevatorAlcove: false,
    visitorPos: {
      x: initialSavedHQ?.x ?? DEFAULT_FRESH_HQ_SPAWN.x,
      z: initialSavedHQ?.z ?? DEFAULT_FRESH_HQ_SPAWN.z,
    },
    activeHint: null,
    infoModalOpen: false,
    receptionDialogOpen: false,
    floorModal: null,
    floorStations: [],
    elevator: {
      state: "IDLE",
      isBusy: false,
      doorsOpen: false,
      currentFloor: initialFloor,
      displayFloor: initialFloor,
      targetFloor: initialFloor,
      currentFloorTitle: initialFloorInfo.title,
      targetFloorTitle: initialFloorInfo.title,
      panelOpen: false,
      statusNote: "",
    },
  });

  const handleExitToPortfolio = useCallback(() => {
    navigate("/portfolio");
  }, [navigate]);

  const handleMountIntegratedOffice = useCallback(async () => {
    if (
      enterOfficeInFlightRef.current ||
      !engineRef.current ||
      officeEngineRef.current
    ) {
      return;
    }
    enterOfficeInFlightRef.current = true;
    setStageMode("entering-office");

    try {
      const [{ OfficeEngine }, { default: OfficeHUD }] = await Promise.all([
        import("../office/OfficeEngine"),
        import("../components/office/OfficeHUD"),
        import("../styles/office.css"),
      ]);
      officeHUDRef.current = OfficeHUD;

      const hqEngine = engineRef.current;
      const officeHost = officeContainerRef.current;
      if (!hqEngine || !officeHost) {
        enterOfficeInFlightRef.current = false;
        setStageMode("hq");
        return;
      }

      const sharedRenderer = hqEngine.suspend();
      const officeEngine = new OfficeEngine(officeHost, {
        sharedRenderer,
        initialQualityTier: hqEngine.quality.tier,
        onStateChange: (nextState) => setOfficeHudState(nextState),
        onReady: () => {
          setStageMode("floor5-office");
          enterOfficeInFlightRef.current = false;
        },
        onWebGLError: () => {
          enterOfficeInFlightRef.current = false;
          setStageMode("hq");
          setWebglFailed(true);
        },
        onEscape: () => {
          if (officeEngineRef.current?.paused) {
            officeEngineRef.current.setPaused(false);
          }
        },
      });
      officeEngineRef.current = officeEngine;
    } catch {
      enterOfficeInFlightRef.current = false;
      engineRef.current?.resume(containerRef.current);
      setStageMode("hq");
    }
  }, []);

  const handleReturnToHQ = useCallback(() => {
    if (transitionTimerRef.current) {
      clearTimeout(transitionTimerRef.current);
    }
    setStageMode("entering-office");
    transitionTimerRef.current = setTimeout(() => {
      if (officeEngineRef.current) {
        officeEngineRef.current.dispose();
        officeEngineRef.current = null;
      }
      if (engineRef.current && containerRef.current) {
        engineRef.current.resume(containerRef.current);
      }
      setStageMode("hq");
      transitionTimerRef.current = null;
    }, 140);
  }, []);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const container = containerRef.current;
    if (!container) {
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }

    const engine = new HQEngine(container, {
      onStateChange: (nextState) => setHudState(nextState),
      onReady: () => setIsSceneReady(true),
      onOpenOfficeRoute: () => handleMountIntegratedOffice(),
      onWebGLError: () => {
        setIsSceneReady(true);
        setWebglFailed(true);
      },
    });

    engineRef.current = engine;

    return () => {
      document.body.style.overflow = prevOverflow;
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current);
      }
      // Dispose Office first if currently active so shared renderer detaches cleanly before HQ cleanup
      if (officeEngineRef.current) {
        officeEngineRef.current.dispose();
        officeEngineRef.current = null;
      }
      engine.dispose();
      engineRef.current = null;
    };
  }, [handleMountIntegratedOffice]);

  const handleSetViewMode = useCallback((mode) => {
    engineRef.current?.setViewMode(mode);
  }, []);

  const handleWalkToEntrance = useCallback(() => {
    engineRef.current?.walkToEntrance();
  }, []);

  const handleEnterBuilding = useCallback(() => {
    engineRef.current?.enterBuilding();
  }, []);

  const handleWalkToElevator = useCallback(() => {
    engineRef.current?.walkToElevatorAlcove();
  }, []);

  const handleBoardElevator = useCallback(() => {
    engineRef.current?.boardElevator();
  }, []);

  const handleSelectElevatorFloor = useCallback((floorNumber) => {
    engineRef.current?.selectElevatorFloor(floorNumber);
  }, []);

  const handleExitElevator = useCallback(() => {
    engineRef.current?.exitElevator();
  }, []);

  const handleReturnToFloor1 = useCallback(() => {
    engineRef.current?.returnToFloor1();
  }, []);

  const handleCloseFloorModal = useCallback(() => {
    engineRef.current?.setFloorModal(null);
  }, []);

  const handleInspectStation = useCallback((stationId) => {
    engineRef.current?.inspectStationById(stationId);
  }, []);

  const handleEnterFloor5Office = useCallback(() => {
    engineRef.current?.enterFloor5Office();
  }, []);

  const handleWalkFloor5Zone = useCallback((zoneId) => {
    engineRef.current?.walkToFloor5Zone(zoneId);
  }, []);

  const handleCloseFloor5Panel = useCallback(() => {
    engineRef.current?.setFloor5OfficePanel(null);
  }, []);

  const handleCloseFloor5Project = useCallback(() => {
    engineRef.current?.setFloor5Project(null);
  }, []);

  const handleToggleReceptionDialog = useCallback((open) => {
    engineRef.current?.setReceptionDialogOpen(open);
  }, []);

  const handleToggleDoors = useCallback(() => {
    engineRef.current?.toggleDoors();
  }, []);

  const handleTriggerInteract = useCallback(() => {
    engineRef.current?.triggerInteract();
  }, []);

  const handleVirtualMove = useCallback((forward, right) => {
    engineRef.current?.setVirtualInput(forward, right);
  }, []);

  const handleZoom = useCallback((delta) => {
    engineRef.current?.zoomBy(delta);
  }, []);

  const handleCycleQuality = useCallback(() => {
    engineRef.current?.cycleQualityTier();
  }, []);

  const handleOfficeCycleQuality = useCallback(() => {
    const officeEngine = officeEngineRef.current;
    if (!officeEngine) return;
    officeEngine.cycleQualityTier();
    if (officeEngine.quality?.tier) {
      engineRef.current?.syncQualityTierState?.(officeEngine.quality.tier);
    }
  }, []);

  // Integrated Floor 5 Office HUD callbacks
  const handleOfficeSelectZone = useCallback((zoneIndex) => {
    officeEngineRef.current?.goToZone(zoneIndex);
  }, []);
  const handleOfficeGuideToZone = useCallback((zoneIndex, openPanelId = null) => {
    officeEngineRef.current?.guideFromReception(zoneIndex, openPanelId);
  }, []);
  const handleOfficeSelectPanel = useCallback((panelId) => {
    officeEngineRef.current?.setActivePanel(panelId);
  }, []);
  const handleOfficeTriggerHint = useCallback(() => {
    officeEngineRef.current?.triggerProximityAction();
  }, []);
  const handleOfficeStartTour = useCallback(() => {
    officeEngineRef.current?.startGuidedTour();
  }, []);
  const handleOfficePauseTour = useCallback(() => {
    officeEngineRef.current?.pauseGuidedTour();
  }, []);
  const handleOfficeResumeTour = useCallback(() => {
    officeEngineRef.current?.resumeGuidedTour();
  }, []);
  const handleOfficeSkipTour = useCallback(() => {
    officeEngineRef.current?.skipGuidedTour();
  }, []);
  const handleOfficeEnterFreeExplore = useCallback(() => {
    officeEngineRef.current?.enterFreeExplore();
  }, []);
  const handleOfficeScrubProgress = useCallback((progress) => {
    officeEngineRef.current?.setScrollProgress(progress);
  }, []);
  const handleOfficeTogglePause = useCallback(() => {
    if (!officeEngineRef.current) return;
    officeEngineRef.current.setPaused(!officeEngineRef.current.paused);
  }, []);
  const handleOfficeReturnToScroll = useCallback(() => {
    officeEngineRef.current?.releaseFreeExplore();
  }, []);
  const handleOfficeToggleGate = useCallback(() => {
    officeEngineRef.current?.toggleGate();
  }, []);
  const handleOfficeToggleReception = useCallback((open) => {
    officeEngineRef.current?.setReceptionOpen(open);
  }, []);
  const handleOfficeSelectProject = useCallback((slug) => {
    officeEngineRef.current?.setSelectedProject(slug);
  }, []);
  const handleOfficeToggleMeetingDoor = useCallback((doorId) => {
    officeEngineRef.current?.toggleMeetingDoor(doorId);
  }, []);
  const handleOfficeCycleSlide = useCallback((delta) => {
    officeEngineRef.current?.cyclePresentationSlide(delta);
  }, []);
  const handleOfficeToggleDetails = useCallback(() => {
    officeEngineRef.current?.toggleActiveProjectDetails();
  }, []);
  const handleOfficeExitPresentation = useCallback(() => {
    officeEngineRef.current?.exitPresentationMode();
  }, []);
  const handleFloor5ToggleMeetingDoor = useCallback((doorId) => {
    engineRef.current?.toggleFloor5MeetingDoor(doorId);
  }, []);
  const handleFloor5CycleSlide = useCallback((delta) => {
    engineRef.current?.cycleFloor5PresentationSlide(delta);
  }, []);
  const handleFloor5ToggleDetails = useCallback(() => {
    engineRef.current?.toggleFloor5ProjectDetails();
  }, []);
  const handleFloor5ExitPresentation = useCallback(() => {
    engineRef.current?.exitFloor5PresentationMode();
  }, []);
  const handleStartFloor5ArrivalTour = useCallback(() => {
    engineRef.current?.startFloor5ArrivalTour();
  }, []);
  const handleChooseFloor5Arrival = useCallback((action) => {
    engineRef.current?.chooseFloor5ArrivalAction(action);
  }, []);
  const handleDismissFloor5Arrival = useCallback(() => {
    engineRef.current?.dismissFloor5ArrivalPopup();
  }, []);
  const handleSubmitFloor5BossGreeting = useCallback((msg) => {
    engineRef.current?.submitFloor5BossGreeting(msg);
  }, []);
  const handleOpenFloor5BossContact = useCallback(() => {
    engineRef.current?.openFloor5BossContactFromGreeting();
  }, []);
  const handleSetBossMeetingView = useCallback((view, opts) => {
    engineRef.current?.setFloor5BossMeetingView(view, opts);
  }, []);
  const handleCycleBossProject = useCallback((delta) => {
    engineRef.current?.cycleFloor5BossProject(delta);
  }, []);
  const handleExitBossMeeting = useCallback(() => {
    engineRef.current?.exitFloor5BossMeeting();
  }, []);
  const handleOpenFloor5ZoneFromBoss = useCallback((zoneId, opts) => {
    engineRef.current?.openFloor5ZoneFromBossMeeting(zoneId, opts);
  }, []);
  const handleOpenFloor5PanelFromBoss = useCallback((panelId) => {
    engineRef.current?.openFloor5PanelFromBossMeeting(panelId);
  }, []);
  const handleCancelFloor5Navigation = useCallback(() => {
    engineRef.current?.cancelFloor5Navigation();
  }, []);

  const handleOfficeZoom = useCallback((delta) => {
    officeEngineRef.current?.zoomBy(delta);
  }, []);

  const LoadedOfficeHUD = officeHUDRef.current;

  return (
    <section
      className="hq-viewport"
      aria-label="Het Nariya 10-Floor Corporate Headquarters"
    >
      <div
        className={`hq-canvas-host ${stageMode === "floor5-office" ? "is-hidden" : ""}`}
        ref={containerRef}
        aria-hidden={webglFailed || stageMode === "floor5-office"}
      />

      <div
        className={`hq-office-stage ${stageMode === "floor5-office" ? "is-active" : ""}`}
        aria-hidden={stageMode !== "floor5-office"}
      >
        <div
          className="office-canvas-host"
          ref={officeContainerRef}
          aria-hidden={webglFailed}
        />
        {stageMode === "floor5-office" && LoadedOfficeHUD && (
          <LoadedOfficeHUD
            hudState={officeHudState}
            onSelectZone={handleOfficeSelectZone}
            onGuideToZone={handleOfficeGuideToZone}
            onSelectPanel={handleOfficeSelectPanel}
            onTriggerHint={handleOfficeTriggerHint}
            onStartTour={handleOfficeStartTour}
            onPauseTour={handleOfficePauseTour}
            onResumeTour={handleOfficeResumeTour}
            onSkipTour={handleOfficeSkipTour}
            onEnterFreeExplore={handleOfficeEnterFreeExplore}
            onScrubProgress={handleOfficeScrubProgress}
            onTogglePause={handleOfficeTogglePause}
            onReturnToScroll={handleOfficeReturnToScroll}
            onToggleGate={handleOfficeToggleGate}
            onToggleReception={handleOfficeToggleReception}
            onSelectProject={handleOfficeSelectProject}
            onToggleMeetingDoor={handleOfficeToggleMeetingDoor}
            onCycleSlide={handleOfficeCycleSlide}
            onToggleProjectDetails={handleOfficeToggleDetails}
            onExitPresentation={handleOfficeExitPresentation}
            onZoom={handleOfficeZoom}
            onExit={handleExitToPortfolio}
            onReturnToHQ={handleReturnToHQ}
            onCycleQuality={handleOfficeCycleQuality}
          />
        )}
      </div>

      {!isSceneReady && !webglFailed && (
        <div
          className="office-loading office-loading-overlay"
          role="status"
          aria-live="polite"
        >
          <span className="office-loading-spinner" aria-hidden="true" />
          <span>{loadingMessage}</span>
        </div>
      )}

      {stageMode === "entering-office" && (
        <div
          className="hq-stage-transition"
          role="status"
          aria-live="polite"
        >
          <span className="office-loading-spinner" aria-hidden="true" />
          <span>Entering Main Portfolio Office...</span>
        </div>
      )}

      {webglFailed ? (
        <OfficeFallback onExit={handleExitToPortfolio} />
      ) : (
        stageMode === "hq" && (
          <HeadquartersHUD
            hudState={hudState}
            onSetViewMode={handleSetViewMode}
            onWalkToEntrance={handleWalkToEntrance}
            onEnterBuilding={handleEnterBuilding}
            onWalkToElevator={handleWalkToElevator}
            onBoardElevator={handleBoardElevator}
            onSelectElevatorFloor={handleSelectElevatorFloor}
            onExitElevator={handleExitElevator}
            onReturnToFloor1={handleReturnToFloor1}
            onCloseFloorModal={handleCloseFloorModal}
            onInspectStation={handleInspectStation}
            onEnterFloor5Office={handleEnterFloor5Office}
            onWalkFloor5Zone={handleWalkFloor5Zone}
            onCloseFloor5Panel={handleCloseFloor5Panel}
            onCloseFloor5Project={handleCloseFloor5Project}
            onToggleFloor5MeetingDoor={handleFloor5ToggleMeetingDoor}
            onCycleFloor5Slide={handleFloor5CycleSlide}
            onToggleFloor5ProjectDetails={handleFloor5ToggleDetails}
            onExitFloor5Presentation={handleFloor5ExitPresentation}
            onStartFloor5ArrivalTour={handleStartFloor5ArrivalTour}
            onChooseFloor5Arrival={handleChooseFloor5Arrival}
            onDismissFloor5Arrival={handleDismissFloor5Arrival}
            onSubmitFloor5BossGreeting={handleSubmitFloor5BossGreeting}
            onOpenFloor5BossContactFromGreeting={handleOpenFloor5BossContact}
            onSetBossMeetingView={handleSetBossMeetingView}
            onCycleBossProject={handleCycleBossProject}
            onExitBossMeeting={handleExitBossMeeting}
            onOpenFloor5ZoneFromBossMeeting={handleOpenFloor5ZoneFromBoss}
            onOpenFloor5PanelFromBossMeeting={handleOpenFloor5PanelFromBoss}
            onCancelFloor5Navigation={handleCancelFloor5Navigation}
            onToggleReceptionDialog={handleToggleReceptionDialog}
            onToggleDoors={handleToggleDoors}
            onTriggerInteract={handleTriggerInteract}
            onVirtualMove={handleVirtualMove}
            onZoom={handleZoom}
            onCycleQuality={handleCycleQuality}
          />
        )
      )}
    </section>
  );
}

export default HeadquartersPage;
