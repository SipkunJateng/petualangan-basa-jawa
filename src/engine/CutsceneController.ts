import * as THREE from 'three';
import { CutsceneStep } from '../types/game';

export class CutsceneController {
  private steps: CutsceneStep[] = [];
  private currentStepIndex: number = -1;
  private stepElapsedTime: number = 0;
  private isPlaying: boolean = false;
  private camera: THREE.PerspectiveCamera;
  private onStepChange: (step: CutsceneStep | null, index: number, total: number) => void;
  private onComplete: () => void;

  constructor(
    camera: THREE.PerspectiveCamera,
    onStepChange: (step: CutsceneStep | null, index: number, total: number) => void,
    onComplete: () => void
  ) {
    this.camera = camera;
    this.onStepChange = onStepChange;
    this.onComplete = onComplete;
  }

  public start(steps: CutsceneStep[]) {
    this.steps = steps;
    this.currentStepIndex = 0;
    this.stepElapsedTime = 0;
    this.isPlaying = true;

    if (this.steps.length > 0) {
      const first = this.steps[0];
      this.camera.position.set(...first.cameraStart.pos);
      this.camera.lookAt(new THREE.Vector3(...first.cameraStart.lookAt));
      if (first.onStart) first.onStart();
      this.onStepChange(first, 0, this.steps.length);
    }
  }

  public skip() {
    if (!this.isPlaying) return;
    this.isPlaying = false;
    this.onStepChange(null, 0, 0);
    this.onComplete();
  }

  public update(delta: number) {
    if (!this.isPlaying || this.currentStepIndex < 0 || this.currentStepIndex >= this.steps.length) {
      return;
    }

    const step = this.steps[this.currentStepIndex];
    this.stepElapsedTime += delta;

    const t = Math.min(1, this.stepElapsedTime / Math.max(0.1, step.duration));
    // Smooth easeInOutCubic
    const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const startPos = new THREE.Vector3(...step.cameraStart.pos);
    const endPos = new THREE.Vector3(...step.cameraEnd.pos);
    this.camera.position.lerpVectors(startPos, endPos, ease);

    const startLook = new THREE.Vector3(...step.cameraStart.lookAt);
    const endLook = new THREE.Vector3(...step.cameraEnd.lookAt);
    const currentLook = new THREE.Vector3().lerpVectors(startLook, endLook, ease);
    this.camera.lookAt(currentLook);

    if (this.stepElapsedTime >= step.duration) {
      if (step.onEnd) step.onEnd();
      this.currentStepIndex++;
      this.stepElapsedTime = 0;

      if (this.currentStepIndex < this.steps.length) {
        const nextStep = this.steps[this.currentStepIndex];
        if (nextStep.onStart) nextStep.onStart();
        this.onStepChange(nextStep, this.currentStepIndex, this.steps.length);
      } else {
        this.isPlaying = false;
        this.onStepChange(null, 0, 0);
        this.onComplete();
      }
    }
  }

  public active(): boolean {
    return this.isPlaying;
  }
}
