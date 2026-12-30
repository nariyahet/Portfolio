import * as THREE from "three";

export class InteractionManager {
  constructor(domElement, camera, interactiveObjects, onInteract, options = {}) {
    this.domElement = domElement;
    this.camera = camera;
    this.interactiveObjects = interactiveObjects;
    this.onInteract = onInteract;
    this.shouldCheckHover = options.shouldCheckHover || (() => true);

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.downPos = { x: 0, y: 0 };
    this.isPointerDragging = false;
    this.lastHoverCheckTime = 0;

    this.handlePointerDown = (event) => {
      this.downPos.x = event.clientX;
      this.downPos.y = event.clientY;
      this.isPointerDragging = false;
    };

    this.handlePointerMove = (event) => {
      if (event.target !== this.domElement || event.pointerType === "touch") {
        return;
      }
      if (event.buttons > 0) {
        const dx = event.clientX - this.downPos.x;
        const dy = event.clientY - this.downPos.y;
        if (Math.hypot(dx, dy) > 6) {
          this.isPointerDragging = true;
          this.domElement.style.cursor = "grabbing";
          return;
        }
      }
      if (!this.shouldCheckHover()) {
        if (this.domElement.style.cursor !== "grab") {
          this.domElement.style.cursor = "grab";
        }
        return;
      }
      const now = performance.now();
      if (now - this.lastHoverCheckTime < 45) {
        return;
      }
      this.lastHoverCheckTime = now;
      const hit = this.pickObject(event);
      this.domElement.style.cursor = hit ? "pointer" : "grab";
    };

    this.handlePointerUp = (event) => {
      if (event.target !== this.domElement) return;
      const dx = event.clientX - this.downPos.x;
      const dy = event.clientY - this.downPos.y;
      const threshold = event.pointerType === "touch" ? 12 : 6;
      const wasDragging = this.isPointerDragging || Math.hypot(dx, dy) > threshold;
      this.isPointerDragging = false;

      if (wasDragging) {
        return; // Ignore orbit drag
      }

      const hit = this.pickObject(event);
      if (hit && hit.object?.userData?.interactionType) {
        this.onInteract(hit.object.userData);
      }
    };

    this.domElement.addEventListener("pointerdown", this.handlePointerDown);
    this.domElement.addEventListener("pointermove", this.handlePointerMove);
    this.domElement.addEventListener("pointerup", this.handlePointerUp);
  }

  pickObject(event) {
    const rect = this.domElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;

    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactiveObjects, false);
    const validHit = hits.find((hit) => hit.object?.userData?.interactionType);
    return validHit || null;
  }

  dispose() {
    this.domElement.removeEventListener("pointerdown", this.handlePointerDown);
    this.domElement.removeEventListener("pointermove", this.handlePointerMove);
    this.domElement.removeEventListener("pointerup", this.handlePointerUp);
    this.domElement.style.cursor = "";
  }
}
