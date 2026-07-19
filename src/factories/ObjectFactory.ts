import { CSS3DObject } from "three/examples/jsm/renderers/CSS3DRenderer.js";

export class ObjectFactory {
  public static createCSS3D(element: HTMLElement): CSS3DObject {
    const object = new CSS3DObject(element);
    // Standard initialization coordinate parameters
    object.position.set(0, 0, 0);
    object.rotation.set(0, 0, 0);
    return object;
  }
}
