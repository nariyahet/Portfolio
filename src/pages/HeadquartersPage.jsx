import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "../context/RouterContext";
import { HQEngine } from "../hq/HQEngine";
import { HQ_CONFIG } from "../hq/config/hqConfig";
import { ELEVATOR_FLOORS } from "../hq/elevator/elevatorConfig";
import HeadquartersHUD from "../components/hq/HeadquartersHUD";
import OfficeFallback from "../components/office/OfficeFallback";
import "../styles/hq.css";

function HeadquartersPage() {
  const containerRef = useRef(null);
  const engineRef = useRef(null);
  const { navigate } = useRouter();

  const [webglFailed, setWebglFailed] = useState(false);
  const [isSceneReady, setIsSceneReady] = useState(false);
  const [hudState, setHudState] = useState({
    viewMode: "overview",
    qualityTier: "high",
    doorsOpen: false,
    nearEntrance: false,
    insideVestibule: false,
    nearReception: false,
    inElevatorAlcove: false,
    visitorPos: { x: HQ_CONFIG.visitorSpawn.x, z: HQ_CONFIG.visitorSpawn.z },
    activeHint: null,
    infoModalOpen: false,
    receptionDialogOpen: false,
    floorModal: null,
    floorStations: [],
    elevator: {
      state: "IDLE",
      isBusy: false,
      doorsOpen: false,
      currentFloor: 1,
      displayFloor: 1,
      targetFloor: 1,
      currentFloorTitle: ELEVATOR_FLOORS[0].title,
      targetFloorTitle: ELEVATOR_FLOORS[0].title,
      panelOpen: false,
      statusNote: "",
    },
  });

  const handleExitToPortfolio = useCallback(() => {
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

    const engine = new HQEngine(container, {
      onStateChange: (nextState) => setHudState(nextState),
      onReady: () => setIsSceneReady(true),
      onOpenOfficeRoute: () => navigate("/office"),
      onWebGLError: () => {
        setIsSceneReady(true);
        setWebglFailed(true);
      },
    });

    engineRef.current = engine;

    return () => {
      document.body.style.overflow = prevOverflow;
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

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

  return (
    <section
      className="hq-viewport"
      aria-label="Het Nariya 10-Floor Corporate Headquarters"
    >
      <div
        className="hq-canvas-host"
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
          <span>Preparing Corporate Headquarters exterior...</span>
        </div>
      )}

      {webglFailed ? (
        <OfficeFallback onExit={handleExitToPortfolio} />
      ) : (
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
          onToggleReceptionDialog={handleToggleReceptionDialog}
          onToggleDoors={handleToggleDoors}
          onTriggerInteract={handleTriggerInteract}
          onVirtualMove={handleVirtualMove}
          onZoom={handleZoom}
        />
      )}
    </section>
  );
}

export default HeadquartersPage;
