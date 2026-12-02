import * as THREE from 'three';
import { InteractionTarget } from '../types/game';
import { sound } from '../utils/audio';

export interface BoundingBox2D {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export class FPSController {
  public camera: THREE.PerspectiveCamera;
  private domElement: HTMLElement;
  private isLocked: boolean = false;
  private enabled: boolean = true;

  // Camera rotations (Euler: pitch & yaw)
  private pitch: number = 0; // vertical (X)
  private yaw: number = 0;   // horizontal (Y)

  // Player position & physics
  public position: THREE.Vector3 = new THREE.Vector3(0, 1.7, 10);
  private velocity: THREE.Vector3 = new THREE.Vector3();
  private readonly eyeHeight: number = 1.65;
  private readonly playerRadius: number = 0.22;

  // Movement keys
  private keys = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    sprint: false
  };

  // Virtual touch / joystick input
  private virtualInput = { x: 0, z: 0 };
  private virtualSprint: boolean = false;

  // Head bobbing & step metrics
  private bobTimer: number = 0;
  private currentBobOffset: number = 0;
  private stepDistance: number = 0;

  // Collision boundaries
  private obstacles: BoundingBox2D[] = [];
  private boundary: { minX: number; maxX: number; minZ: number; maxZ: number } = {
    minX: -45,
    maxX: 45,
    minZ: -45,
    maxZ: 45
  };

  // Raycasting for interaction
  private raycaster = new THREE.Raycaster();
  public currentTarget: InteractionTarget | null = null;
  private interactableObjects: THREE.Object3D[] = [];

  // Interaction callback
  public onInteractRequest: () => void = () => {};
  public onLockChange: (locked: boolean) => void = () => {};

  constructor(camera: THREE.PerspectiveCamera, domElement: HTMLElement) {
    this.camera = camera;
    this.domElement = domElement;

    this.bindEvents();
  }

  public setObstacles(obstacles: BoundingBox2D[], boundary?: { minX: number; maxX: number; minZ: number; maxZ: number }) {
    this.obstacles = obstacles;
    if (boundary) this.boundary = boundary;
  }

  public setInteractables(objects: THREE.Object3D[]) {
    this.interactableObjects = objects;
  }

  public setPosition(x: number, y: number, z: number, yawAngle: number = 0) {
    this.position.set(x, y, z);
    this.velocity.set(0, 0, 0);
    this.bobTimer = 0;
    this.currentBobOffset = 0;
    this.stepDistance = 0;
    this.camera.position.set(x, y + this.eyeHeight, z);
    this.yaw = yawAngle;
    this.pitch = 0;
    this.applyRotation();
  }

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (!enabled) {
      this.keys.forward = false;
      this.keys.backward = false;
      this.keys.left = false;
      this.keys.right = false;
      this.keys.sprint = false;
      this.virtualInput.x = 0;
      this.virtualInput.z = 0;
      this.virtualSprint = false;
      this.velocity.set(0, 0, 0);
      this.currentBobOffset = 0;
      this.camera.position.set(this.position.x, this.position.y + this.eyeHeight, this.position.z);
      this.exitPointerLock();
    }
  }

  public requestPointerLock() {
    if (!this.isLocked && this.enabled) {
      try {
        this.domElement.requestPointerLock();
      } catch (e) {
        console.warn('PointerLock error', e);
      }
    }
  }

  public exitPointerLock() {
    if (document.pointerLockElement) {
      try {
        document.exitPointerLock();
      } catch (e) {
        // Ignore exit lock errors
      }
    }
  }

  public isPointerLocked(): boolean {
    return this.isLocked;
  }

  private bindEvents() {
    document.addEventListener('pointerlockchange', () => {
      this.isLocked = document.pointerLockElement === this.domElement;
      this.onLockChange(this.isLocked);
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.isLocked || !this.enabled) return;

      const sensitivity = 0.0022;
      this.yaw -= e.movementX * sensitivity;
      this.pitch -= e.movementY * sensitivity;

      // Clamp vertical pitch to ~85 degrees up and down
      const maxPitch = (Math.PI / 2) * 0.92;
      this.pitch = Math.max(-maxPitch, Math.min(maxPitch, this.pitch));

      this.applyRotation();
    });

    window.addEventListener('keydown', (e) => {
      if (!this.enabled) return;

      if (e.code === 'KeyW' || e.code === 'ArrowUp') this.keys.forward = true;
      if (e.code === 'KeyS' || e.code === 'ArrowDown') this.keys.backward = true;
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.keys.left = true;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') this.keys.right = true;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.keys.sprint = true;

      if (e.code === 'KeyE') {
        this.onInteractRequest();
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'KeyW' || e.code === 'ArrowUp') this.keys.forward = false;
      if (e.code === 'KeyS' || e.code === 'ArrowDown') this.keys.backward = false;
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.keys.left = false;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') this.keys.right = false;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.keys.sprint = false;
    });

    this.domElement.addEventListener('click', (e) => {
      if (!this.enabled) return;
      if (!this.isLocked) {
        this.requestPointerLock();
      } else {
        // In gameplay, left click can also trigger interaction if looking at something
        this.onInteractRequest();
      }
    });
  }

  private applyRotation() {
    this.camera.rotation.set(0, 0, 0);
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
  }

  // Virtual movement methods for on-screen touch/mobile controls
  public setVirtualMovement(moveX: number, moveZ: number, sprint: boolean) {
    if (!this.enabled) {
      this.virtualInput.x = 0;
      this.virtualInput.z = 0;
      this.virtualSprint = false;
      return;
    }
    this.virtualInput.x = moveX;
    this.virtualInput.z = moveZ;
    this.virtualSprint = sprint;
  }

  public rotateBy(deltaX: number, deltaY: number) {
    if (!this.enabled) return;
    // Clamp single-frame swipe delta to prevent sudden jarring jumps
    const clampedDx = Math.max(-80, Math.min(80, deltaX));
    const clampedDy = Math.max(-80, Math.min(80, deltaY));
    const sensitivity = 0.0028;
    this.yaw -= clampedDx * sensitivity;
    this.pitch -= clampedDy * sensitivity;
    const maxPitch = (Math.PI / 2) * 0.92;
    this.pitch = Math.max(-maxPitch, Math.min(maxPitch, this.pitch));
    this.applyRotation();
  }

  public update(delta: number) {
    if (!this.enabled) return;

    // Clamp delta time to avoid large positional teleportation or physics stutter
    const dt = Math.min(delta, 0.04);

    // 1. Combine directional inputs from keyboard and virtual controls
    let inputX = 0;
    let inputZ = 0;

    if (this.keys.forward) inputZ -= 1;
    if (this.keys.backward) inputZ += 1;
    if (this.keys.left) inputX -= 1;
    if (this.keys.right) inputX += 1;

    // Blend virtual touch / D-pad input
    if (Math.abs(this.virtualInput.x) > 0.01) {
      inputX += this.virtualInput.x;
    }
    if (Math.abs(this.virtualInput.z) > 0.01) {
      // In touch controls, positive Z is forward, which corresponds to -Z in camera forward space
      inputZ -= this.virtualInput.z;
    }

    const isSprinting = this.keys.sprint || this.virtualSprint;
    const maxSpeed = isSprinting ? 6.5 : 3.8;

    // 2. Compute target velocity in world space
    const targetVelocity = new THREE.Vector3();
    const inputLenSq = inputX * inputX + inputZ * inputZ;

    if (inputLenSq > 0.0001) {
      const len = Math.sqrt(inputLenSq);
      const normX = len > 1 ? inputX / len : inputX;
      const normZ = len > 1 ? inputZ / len : inputZ;

      const moveDir = new THREE.Vector3(normX, 0, normZ);
      // Rotate by yaw so movement is relative to player's current view
      moveDir.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw);
      targetVelocity.copy(moveDir).multiplyScalar(maxSpeed);
    }

    // 3. Smooth exponential velocity damping (acceleration & deceleration)
    // Responsive yet continuous curve, completely eliminates "patah-patah" / jerky starts & stops
    const accelDecelRate = targetVelocity.lengthSq() > 0.001 ? 16.0 : 15.0;
    const smoothFactor = 1.0 - Math.exp(-accelDecelRate * dt);
    this.velocity.lerp(targetVelocity, smoothFactor);

    // Stop negligible micro-drift
    if (this.velocity.lengthSq() < 0.0001 && targetVelocity.lengthSq() === 0) {
      this.velocity.set(0, 0, 0);
    }

    // 4. Move position with wall-sliding collision resolution
    const moveX = this.velocity.x * dt;
    const moveZ = this.velocity.z * dt;
    const currentX = this.position.x;
    const currentZ = this.position.z;

    // Separate axis test: X movement
    if (Math.abs(moveX) > 1e-6) {
      const tryX = currentX + moveX;
      if (!this.checkCollision(tryX, currentZ)) {
        this.position.x = tryX;
      } else {
        // Obstructed on X: slide smoothly by cancelling only X velocity
        this.velocity.x = 0;
      }
    }

    // Separate axis test: Z movement
    if (Math.abs(moveZ) > 1e-6) {
      const tryZ = currentZ + moveZ;
      if (!this.checkCollision(this.position.x, tryZ)) {
        this.position.z = tryZ;
      } else {
        // Obstructed on Z: slide smoothly by cancelling only Z velocity
        this.velocity.z = 0;
      }
    }

    // Clamp within area boundary
    const r = this.playerRadius;
    this.position.x = Math.max(this.boundary.minX + r, Math.min(this.boundary.maxX - r, this.position.x));
    this.position.z = Math.max(this.boundary.minZ + r, Math.min(this.boundary.maxZ - r, this.position.z));

    // 5. Smooth Head Bobbing & Natural Footsteps
    const horizontalSpeed = Math.sqrt(this.velocity.x * this.velocity.x + this.velocity.z * this.velocity.z);

    if (horizontalSpeed > 0.2) {
      const bobFreq = isSprinting ? 12.0 : 8.5;
      const speedRatio = Math.min(1.2, horizontalSpeed / 3.8);
      this.bobTimer += dt * bobFreq * speedRatio;

      const bobAmp = isSprinting ? 0.022 : 0.014; // Gentle, realistic walking bob (1.4cm - 2.2cm)
      const targetBob = Math.sin(this.bobTimer) * bobAmp;

      // Smoothly blend bobbing offset
      this.currentBobOffset += (targetBob - this.currentBobOffset) * Math.min(1.0, 16.0 * dt);

      // Footstep sound triggered by actual ground distance traveled
      this.stepDistance += horizontalSpeed * dt;
      const stepInterval = isSprinting ? 2.4 : 1.9;
      if (this.stepDistance > stepInterval) {
        this.stepDistance = 0;
        sound.playStep();
      }
    } else {
      // Smoothly return camera height back to neutral without any sudden vertical pop
      this.currentBobOffset += (0 - this.currentBobOffset) * Math.min(1.0, 12.0 * dt);
      if (Math.abs(this.currentBobOffset) < 0.0005) {
        this.currentBobOffset = 0;
      }
    }

    this.camera.position.set(
      this.position.x,
      this.position.y + this.eyeHeight + this.currentBobOffset,
      this.position.z
    );

    // 6. Raycast forward from center of camera for interaction targeting
    this.updateInteractionTarget();
  }

  private checkCollision(x: number, z: number): boolean {
    const r = this.playerRadius;
    for (const box of this.obstacles) {
      if (
        x + r > box.minX &&
        x - r < box.maxX &&
        z + r > box.minZ &&
        z - r < box.maxZ
      ) {
        return true;
      }
    }
    return false;
  }

  private updateInteractionTarget() {
    this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);
    const intersects = this.raycaster.intersectObjects(this.interactableObjects, true);

    const defaultMaxDistance = 4.8;

    for (let i = 0; i < intersects.length; i++) {
      const hit = intersects[i];
      let obj: THREE.Object3D | null = hit.object;

      // Bubble up to find userData with interaction info
      while (obj && !obj.userData?.interactable && obj.parent) {
        obj = obj.parent;
      }

      if (obj && obj.userData?.interactable) {
        // Blackboard is a large wall feature that students view across the classroom
        const maxDist = obj.userData.type === 'blackboard' ? 10.5 : defaultMaxDistance;
        if (hit.distance <= maxDist) {
          this.currentTarget = {
            type: obj.userData.type,
            id: obj.userData.id,
            title: obj.userData.title,
            prompt: obj.userData.prompt || 'Tekan [E] untuk Berinteraksi',
            distance: hit.distance,
            details: { ...obj.userData, ...(obj.userData.details || {}) }
          };
          return;
        }
      }
    }

    this.currentTarget = null;
  }

  public getPosition(): THREE.Vector3 {
    return this.position;
  }
}
