import * as THREE from "three";
import { VISUAL_CONFIG } from "../config/visualConfig";

export interface LayoutTarget {
  position: THREE.Vector3;
  rotation: THREE.Euler;
}

export class Layouts {
  /**
   * 20x10 Grid Table Layout (Capped at 200 elements)
   */
  public static getTable(index: number, total: number): LayoutTarget {
    const { cols, rows, spacingX, spacingY } = VISUAL_CONFIG.table;

    const col = index % cols;
    const row = Math.floor(index / cols);

    // Centered alignment calculation
    const x = (col - (cols - 1) / 2) * spacingX;
    const y = -(row - (rows - 1) / 2) * spacingY;
    const z = 0;

    return {
      position: new THREE.Vector3(x, y, z),
      rotation: new THREE.Euler(0, 0, 0)
    };
  }

  /**
   * Uniform Distribution Spherical Coordinates
   */
  public static getSphere(index: number, total: number): LayoutTarget {
    const radius = VISUAL_CONFIG.sphere.radius;

    const phi = Math.acos(-1 + (2 * index) / total);
    const theta = Math.sqrt(total * Math.PI) * phi;

    const x = radius * Math.cos(theta) * Math.sin(phi);
    const y = radius * Math.sin(theta) * Math.sin(phi);
    const z = radius * Math.cos(phi);

    const position = new THREE.Vector3(x, y, z);

    // Face outward from center
    const target = position.clone().multiplyScalar(2);
    const dummy = new THREE.Object3D();
    dummy.position.copy(position);
    dummy.lookAt(target);

    return {
      position,
      rotation: dummy.rotation.clone()
    };
  }

  /**
   * Intertwined Double Helix Layout
   */
  public static getDoubleHelix(index: number, total: number): LayoutTarget {
    const radius = VISUAL_CONFIG.helix.radius;
    const track = index % 2; // Even/odd track parity check

    const trackIndex = Math.floor(index / 2);
    const phaseOffset = track * Math.PI; // 180 degrees phase offset

    // Scale step density to fit double track distribution
    const theta = trackIndex * 0.175 * 2 + phaseOffset + Math.PI;

    // Vertical spacing
    const y = -(trackIndex * 55) + 1500;

    const x = radius * Math.sin(theta);
    const z = radius * Math.cos(theta);

    const position = new THREE.Vector3(x, y, z);

    // Cylinder outward look-at vector mapping
    const target = new THREE.Vector3(x * 2, y, z * 2);
    const dummy = new THREE.Object3D();
    dummy.position.copy(position);
    dummy.lookAt(target);

    return {
      position,
      rotation: dummy.rotation.clone()
    };
  }

  /**
   * 5x4x10 Matrix Grid Layout (Capacity: 200 elements)
   */
  public static getGrid(index: number, total: number): LayoutTarget {
    const { x: dimX, y: dimY, spacingX, spacingY, spacingZ } = VISUAL_CONFIG.grid;

    const xIdx = index % dimX;
    const yIdx = Math.floor(index / dimX) % dimY;
    const zIdx = Math.floor(index / (dimX * dimY));

    // Centered layout coordinates
    const x = (xIdx - (dimX - 1) / 2) * spacingX;
    const y = -(yIdx - (dimY - 1) / 2) * spacingY;
    const z = (zIdx - 4.5) * spacingZ;

    return {
      position: new THREE.Vector3(x, y, z),
      rotation: new THREE.Euler(0, 0, 0)
    };
  }
}
