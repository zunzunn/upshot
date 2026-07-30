import { WebGLRenderer, PerspectiveCamera, Scene as ThreeScene } from 'three';
import { EventBus } from '../core/EventBus';

export class Renderer {
  private renderer!: WebGLRenderer;
  private cam!: PerspectiveCamera;

  init(container?: HTMLElement): void {
    const target = container ?? document.body;

    this.renderer = new WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    target.appendChild(this.renderer.domElement);

    this.cam = new PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000,
    );
    this.cam.position.set(8, 6, 10);
    this.cam.lookAt(0, 0, 0);

    EventBus.getInstance().on('resize', ({ width, height }) => {
      this.renderer.setSize(width, height);
      this.cam.aspect = width / height;
      this.cam.updateProjectionMatrix();
    });
  }

  render(scene: ThreeScene): void {
    this.renderer.render(scene, this.cam);
  }

  get camera(): PerspectiveCamera {
    return this.cam;
  }

  get info() {
    return this.renderer.info;
  }

  get domElement(): HTMLCanvasElement {
    return this.renderer.domElement;
  }

  dispose(): void {
    this.renderer.dispose();
  }
}
