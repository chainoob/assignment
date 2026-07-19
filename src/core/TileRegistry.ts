import { CSS3DObject } from "three/examples/jsm/renderers/CSS3DRenderer.js";
import { Person } from "../types/Person";

export interface TileNode {
  id: string;
  element: HTMLElement;
  css3dObject: CSS3DObject;
  lastPerson: Person;
}

// Global active element index preventing memory leaks and tracking references
export const TileRegistry = new Map<string, TileNode>();
