export class ScrollController {
  constructor(domElement, cameraRig) {
    this.domElement = domElement;
    this.cameraRig = cameraRig;

    this.handleWheel = (event) => {
      if (
        event.target instanceof Element &&
        event.target.closest(".office-hud-scrollable")
      ) {
        return;
      }

      event.preventDefault();

      if (event.ctrlKey || event.metaKey) {
        this.cameraRig.zoomBy(event.deltaY * 0.02);
        return;
      }

      this.cameraRig.addScrollDelta(event.deltaY * 0.00045);
    };

    this.domElement.addEventListener("wheel", this.handleWheel, {
      passive: false,
    });
  }

  dispose() {
    this.domElement.removeEventListener("wheel", this.handleWheel);
  }
}
