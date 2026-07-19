import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { CSS3DRenderer, CSS3DObject } from "three/examples/jsm/renderers/CSS3DRenderer.js";
import * as TWEEN from "@tweenjs/tween.js";

import { Person } from "../types/Person";
import { TileRegistry, TileNode } from "./TileRegistry";
import { TileFactory, getColorClass } from "../factories/TileFactory";
import { ObjectFactory } from "../factories/ObjectFactory";
import { Layouts } from "./Layouts";

import { VISUAL_CONFIG } from "../config/visualConfig";

export class SceneManager {
  private container: HTMLDivElement;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: CSS3DRenderer;
  private controls!: OrbitControls;
  private animationFrameId: number | null = null;
  private tweenGroup = new TWEEN.Group();

  // Re-entrancy Locks to prevent initialization and disposal races
  private isInitializing = false;
  private isDisposing = false;
  
  // Transition Lock for click debouncing
  public isTransitioning = false;

  constructor(container: HTMLDivElement) {
    this.container = container;
  }

  public async initialize(data: Person[], currentLayout: "table" | "sphere" | "helix" | "grid" = "table"): Promise<void> {
    if (this.isInitializing || this.isDisposing) return;
    this.isInitializing = true;

    // 1. Initialize Scene Graph & Perspective Camera
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      45,
      this.container.clientWidth / this.container.clientHeight,
      1,
      10000
    );
    this.camera.position.z = 2500;

    // 2. Setup CSS3DRenderer
    this.renderer = new CSS3DRenderer();
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderer.domElement.style.position = "absolute";
    this.renderer.domElement.style.top = "0";
    this.renderer.domElement.style.outline = "none";
    this.container.appendChild(this.renderer.domElement);

    // 3. Bind Orbit Controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.minDistance = 500;
    this.controls.maxDistance = 7500;

    // 4. Generate & Insert Tiles via Registry
    this.buildSceneFromData(data);

    // 5. Start Render Animation Sequence Loop
    this.animate();

    // 6. Perform initial layout transformation immediately
    this.transformLayout(currentLayout, 1500);

    this.isInitializing = false;
  }

  private buildSceneFromData(data: Person[]): void {
    if (data.length === 0) return;

    const visibleData = data.slice(0, VISUAL_CONFIG.maxTiles);
    if (data.length > VISUAL_CONFIG.maxTiles) {
      console.warn(`SceneManager: Dataset size (${data.length}) exceeds MAX_TILES (${VISUAL_CONFIG.maxTiles}). Truncating to first ${VISUAL_CONFIG.maxTiles} items.`);
    }

    visibleData.forEach((person) => {
      const colorClass = getColorClass(person.netWorth);

      const element = TileFactory.create(person, colorClass);
      const css3dObject = ObjectFactory.createCSS3D(element);

      // Randomize initial positions for explosion entry feel
      css3dObject.position.x = Math.random() * 4000 - 2000;
      css3dObject.position.y = Math.random() * 4000 - 2000;
      css3dObject.position.z = Math.random() * 4000 - 2000;

      this.scene.add(css3dObject);

      // Track inside memory registry
      TileRegistry.set(person.id, {
        id: person.id,
        element,
        css3dObject,
        lastPerson: { ...person }
      });
    });
  }

  /**
   * Real-Time Diff Update Strategy (Performance Optimization)
   */
  public updateData(newData: Person[], currentLayout: "table" | "sphere" | "helix" | "grid"): void {
    if (this.isDisposing || this.isInitializing) return;

    const visibleData = newData.slice(0, VISUAL_CONFIG.maxTiles);
    if (newData.length > VISUAL_CONFIG.maxTiles) {
      console.warn(`SceneManager: Incoming update payload size (${newData.length}) exceeds MAX_TILES (${VISUAL_CONFIG.maxTiles}). Truncating.`);
    }

    const newKeys = new Set(visibleData.map((p) => p.id));

    // Diff nodes
    visibleData.forEach((person) => {
      const existingNode = TileRegistry.get(person.id);
      const colorClass = getColorClass(person.netWorth);

      if (existingNode) {
        // Fast inequality check before triggering DOM updates
        const isChanged =
          existingNode.lastPerson.netWorth !== person.netWorth ||
          existingNode.lastPerson.name !== person.name ||
          existingNode.lastPerson.company !== person.company ||
          existingNode.lastPerson.country !== person.country ||
          existingNode.lastPerson.photo !== person.photo;

        if (isChanged) {
          TileFactory.update(existingNode.element, person, colorClass);
          existingNode.lastPerson = { ...person };
        }
      } else {
        // Node does not exist: Assemble and add new CSS3DObject
        const element = TileFactory.create(person, colorClass);
        const css3dObject = ObjectFactory.createCSS3D(element);

        // Explode from random location
        css3dObject.position.x = Math.random() * 4000 - 2000;
        css3dObject.position.y = Math.random() * 4000 - 2000;
        css3dObject.position.z = Math.random() * 4000 - 2000;

        this.scene.add(css3dObject);

        TileRegistry.set(person.id, {
          id: person.id,
          element,
          css3dObject,
          lastPerson: { ...person }
        });
      }
    });

    // Prune old records missing in payload
    TileRegistry.forEach((node, id) => {
      if (!newKeys.has(id)) {
        this.scene.remove(node.css3dObject);
        TileFactory.destroy(node.element);
        TileRegistry.delete(id);
      }
    });

    // 4. Trigger target layout transitions for newly updated dataset
    this.transformLayout(currentLayout, 1000);
  }

  /**
   * Transforms elements to the specified layout geometry with click debouncing check
   */
  public transformLayout(layout: "table" | "sphere" | "helix" | "grid", duration: number = 1000): void {
    if (this.isDisposing || TileRegistry.size === 0) return;

    this.isTransitioning = true;
    this.tweenGroup.removeAll();

    const nodes = Array.from(TileRegistry.values());
    const total = nodes.length;

    nodes.forEach((node, index) => {
      let target: { position: THREE.Vector3; rotation: THREE.Euler };

      switch (layout) {
        case "table":
          target = Layouts.getTable(index, total);
          break;
        case "sphere":
          target = Layouts.getSphere(index, total);
          break;
        case "helix":
          target = Layouts.getDoubleHelix(index, total);
          break;
        case "grid":
          target = Layouts.getGrid(index, total);
          break;
        default:
          target = Layouts.getTable(index, total);
      }

      // Smooth position tween interpolation
      new TWEEN.Tween(node.css3dObject.position, this.tweenGroup)
        .to(
          {
            x: target.position.x,
            y: target.position.y,
            z: target.position.z
          },
          duration
        )
        .easing(TWEEN.Easing.Exponential.InOut)
        .start();

      // Smooth rotation tween interpolation
      new TWEEN.Tween(node.css3dObject.rotation, this.tweenGroup)
        .to(
          {
            x: target.rotation.x,
            y: target.rotation.y,
            z: target.rotation.z
          },
          duration
        )
        .easing(TWEEN.Easing.Exponential.InOut)
        .start();
    });

    // Set transition locks off after tween completing
    setTimeout(() => {
      this.isTransitioning = false;
    }, duration + 50);
  }

  private animate = (): void => {
    if (this.isDisposing) return;
    this.animationFrameId = requestAnimationFrame(this.animate);
    this.tweenGroup.update();
    if (this.controls) {
      this.controls.update();
    }
    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }
  };

  public resize(width: number, height: number): void {
    if (!this.camera || !this.renderer) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  /**
   * Deterministic Disposal Loop: Completely dismantles everything in the Scene Graph,
   * purges events, unlinks references, and cleans out DOM overlays.
   */
  public dispose(): void {
    if (this.isDisposing) return;
    this.isDisposing = true;

    // 1. Terminate actively running loop sequences
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    // 2. Clear controls
    if (this.controls) {
      try {
        this.controls.dispose();
      } catch (e) {
        // ignore
      }
    }

    // 3. Purge elements tracked in TileRegistry
    TileRegistry.forEach((node) => {
      try {
        TileFactory.destroy(node.element);
      } catch (e) {
        // ignore
      }
    });
    TileRegistry.clear();

    // 4. Wipe Scene hierarchy objects
    if (this.scene) {
      this.scene.clear();
    }

    // 5. Unlink and strip Renderer elements from the DOM container
    if (this.renderer && this.renderer.domElement) {
      if (this.container.contains(this.renderer.domElement)) {
        try {
          this.container.removeChild(this.renderer.domElement);
        } catch (e) {
          // ignore
        }
      }
    }

    // 6. Hard-clean the container interior to collect any unmanaged hanging nodes
    this.container.innerHTML = "";

    this.isDisposing = false;
  }
}
