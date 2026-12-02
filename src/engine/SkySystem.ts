import * as THREE from 'three';
import { ProceduralTextures } from './ProceduralTextures';
import { GraphicsQuality } from '../types/game';

interface CloudInstance {
  group: THREE.Group;
  speed: number;
  bobPhase: number;
  bobSpeed: number;
  baseY: number;
}

interface BirdInstance {
  group: THREE.Group;
  wingLeft: THREE.Object3D;
  wingRight: THREE.Object3D;
  orbitRadius: number;
  orbitSpeed: number;
  orbitCenter: THREE.Vector2;
  angle: number;
  baseY: number;
  flapPhase: number;
}

export class SkySystem {
  public group: THREE.Group = new THREE.Group();
  private sunCorona: THREE.Mesh | null = null;
  private clouds: CloudInstance[] = [];
  private birds: BirdInstance[] = [];
  private dustPoints: THREE.Points | null = null;
  private quality: GraphicsQuality = 'seimbang';
  private frameCount: number = 0;

  constructor(parentScene: THREE.Scene) {
    this.group.name = 'skySystem';
    parentScene.add(this.group);

    this.createSkyDome();
    this.createSunSystem();
    this.createClouds();
    this.createBirds();
    this.createSunDustMotes();
  }

  public setQuality(quality: GraphicsQuality) {
    this.quality = quality;
    if (this.dustPoints) {
      // In light/battery-saver mode for phones, disable particle motes to save CPU/GPU cycles
      this.dustPoints.visible = quality !== 'ringan';
    }
  }

  // -------------------------------------------------------------
  // 1. SKY DOME GRADIENT
  // -------------------------------------------------------------
  private createSkyDome() {
    const skyGeo = new THREE.SphereGeometry(150, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5);
    const skyMat = new THREE.MeshBasicMaterial({
      map: ProceduralTextures.getSkyGradient(),
      side: THREE.BackSide,
      fog: false,
      depthWrite: false
    });

    const skyDome = new THREE.Mesh(skyGeo, skyMat);
    skyDome.name = 'skyDome';
    skyDome.position.y = -5;
    this.group.add(skyDome);
  }

  // -------------------------------------------------------------
  // 2. 3D LUMINOUS SUN & RADIANT CORONA
  // -------------------------------------------------------------
  private createSunSystem() {
    const sunPos = new THREE.Vector3(45, 68, 30);

    // Glowing core sphere
    const sunCoreGeo = new THREE.SphereGeometry(4.2, 16, 16);
    const sunCoreMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      fog: false
    });
    const sunCore = new THREE.Mesh(sunCoreGeo, sunCoreMat);
    sunCore.position.copy(sunPos);
    this.group.add(sunCore);

    // Solar Corona & Flare Billboard
    const coronaGeo = new THREE.PlaneGeometry(28, 28);
    const coronaMat = new THREE.MeshBasicMaterial({
      map: ProceduralTextures.getSunCoronaTexture(),
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
      fog: false
    });
    this.sunCorona = new THREE.Mesh(coronaGeo, coronaMat);
    this.sunCorona.position.copy(sunPos);
    this.group.add(this.sunCorona);

    // Subtle golden volumetric god-ray beam cone
    const rayGeo = new THREE.CylinderGeometry(1.5, 22, 70, 16, 1, true);
    const rayMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.06,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
      fog: false
    });
    const ray = new THREE.Mesh(rayGeo, rayMat);
    ray.position.set(sunPos.x * 0.6, sunPos.y * 0.5, sunPos.z * 0.6);
    ray.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), sunPos.clone().normalize());
    this.group.add(ray);
  }

  // -------------------------------------------------------------
  // 3. FLUFFY 3D CUMULUS CLOUDS
  // -------------------------------------------------------------
  private createClouds() {
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.95,
      metalness: 0.02,
      flatShading: true
    });

    const puffGeometries = [
      new THREE.IcosahedronGeometry(2.4, 1),
      new THREE.IcosahedronGeometry(3.2, 1),
      new THREE.IcosahedronGeometry(2.0, 1),
      new THREE.IcosahedronGeometry(1.6, 1)
    ];

    // Seeded cloud cluster definitions
    const cloudSeeds = [
      { x: -55, y: 44, z: -40, puffs: 6, scale: 1.4, speed: 0.9 },
      { x: -30, y: 38, z: 25, puffs: 5, scale: 1.1, speed: 1.1 },
      { x: -10, y: 48, z: -55, puffs: 7, scale: 1.6, speed: 0.8 },
      { x: 15, y: 40, z: -15, puffs: 5, scale: 1.2, speed: 1.05 },
      { x: 40, y: 46, z: -45, puffs: 6, scale: 1.5, speed: 0.85 },
      { x: 55, y: 36, z: 20, puffs: 5, scale: 1.0, speed: 1.25 },
      { x: -65, y: 42, z: 45, puffs: 6, scale: 1.3, speed: 0.95 },
      { x: 20, y: 52, z: 40, puffs: 7, scale: 1.7, speed: 0.75 },
      { x: -40, y: 34, z: -20, puffs: 4, scale: 0.9, speed: 1.3 },
      { x: 60, y: 45, z: -20, puffs: 6, scale: 1.35, speed: 0.9 },
      { x: 0, y: 39, z: 50, puffs: 5, scale: 1.15, speed: 1.1 }
    ];

    cloudSeeds.forEach((seed, idx) => {
      const cloudGroup = new THREE.Group();
      cloudGroup.position.set(seed.x, seed.y, seed.z);

      // Build organic flat-bottomed cumulus cloud puffs
      for (let p = 0; p < seed.puffs; p++) {
        const geo = puffGeometries[p % puffGeometries.length];
        const puff = new THREE.Mesh(geo, cloudMat);

        // Organic puff offsets
        const px = (p - seed.puffs / 2) * 1.8 * seed.scale;
        const py = Math.sin((p / seed.puffs) * Math.PI) * 1.2 * seed.scale;
        const pz = (Math.sin(p * 2.3 + idx) * 1.4) * seed.scale;

        puff.position.set(px, py, pz);
        // Fluffy cumulus shape: slightly flattened on Y
        puff.scale.set(1.0 * seed.scale, 0.65 * seed.scale, 0.95 * seed.scale);
        cloudGroup.add(puff);
      }

      this.group.add(cloudGroup);
      this.clouds.push({
        group: cloudGroup,
        speed: seed.speed,
        bobPhase: idx * 1.2,
        bobSpeed: 0.4 + (idx % 3) * 0.15,
        baseY: seed.y
      });
    });
  }

  // -------------------------------------------------------------
  // 4. OVERHEAD FLYING BIRDS (BURUNG WALET)
  // -------------------------------------------------------------
  private createBirds() {
    const birdBodyMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.8
    });
    const birdWingMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.7,
      side: THREE.DoubleSide
    });

    const birdBodyGeo = new THREE.ConeGeometry(0.12, 0.8, 5);
    birdBodyGeo.rotateX(Math.PI / 2);

    const wingGeo = new THREE.PlaneGeometry(0.7, 0.28);
    wingGeo.translate(0.35, 0, 0);

    for (let i = 0; i < 7; i++) {
      const bird = new THREE.Group();

      // Fuselage body
      const body = new THREE.Mesh(birdBodyGeo, birdBodyMat);
      bird.add(body);

      // Left wing pivot
      const wingLeftPivot = new THREE.Group();
      wingLeftPivot.position.set(-0.06, 0.02, 0);
      const wingLeft = new THREE.Mesh(wingGeo, birdWingMat);
      wingLeft.scale.set(-1, 1, 1);
      wingLeftPivot.add(wingLeft);
      bird.add(wingLeftPivot);

      // Right wing pivot
      const wingRightPivot = new THREE.Group();
      wingRightPivot.position.set(0.06, 0.02, 0);
      const wingRight = new THREE.Mesh(wingGeo, birdWingMat);
      wingRightPivot.add(wingRight);
      bird.add(wingRightPivot);

      // Tail feathers
      const tail = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.35), birdWingMat);
      tail.position.set(0, 0.02, 0.45);
      tail.rotateX(Math.PI / 2);
      bird.add(tail);

      this.group.add(bird);

      this.birds.push({
        group: bird,
        wingLeft: wingLeftPivot,
        wingRight: wingRightPivot,
        orbitRadius: 28 + (i % 3) * 8,
        orbitSpeed: 0.22 + (i * 0.03),
        orbitCenter: new THREE.Vector2(0, 5),
        angle: (i / 7) * Math.PI * 2,
        baseY: 26 + (i % 4) * 2.2,
        flapPhase: i * 0.85
      });
    }
  }

  // -------------------------------------------------------------
  // 5. SUN DUST & POLLEN MOTES
  // -------------------------------------------------------------
  private createSunDustMotes() {
    const count = 65;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 50;
      positions[i * 3 + 1] = 1.0 + Math.random() * 8.0;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 50;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: 0xfef08a,
      size: 0.16,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.dustPoints = new THREE.Points(geometry, material);
    this.group.add(this.dustPoints);
  }

  // -------------------------------------------------------------
  // PER-FRAME UPDATE LOOP
  // -------------------------------------------------------------
  public update(delta: number, elapsedTime: number, camera: THREE.Camera) {
    // 1. Orient sun corona toward camera & gentle pulse
    if (this.sunCorona) {
      this.sunCorona.quaternion.copy(camera.quaternion);
      const pulse = 1.0 + Math.sin(elapsedTime * 1.5) * 0.04;
      this.sunCorona.scale.set(pulse, pulse, 1);
    }

    // 2. Smoothly drift 3D cumulus clouds with seamless wrapping
    for (const cloud of this.clouds) {
      cloud.group.position.x += cloud.speed * delta * 2.2;
      cloud.group.position.y = cloud.baseY + Math.sin(elapsedTime * cloud.bobSpeed + cloud.bobPhase) * 0.5;

      // Wrap around world boundary
      if (cloud.group.position.x > 85) {
        cloud.group.position.x = -85;
      }
    }

    // 3. Update flying birds trajectory & wing flapping
    for (const bird of this.birds) {
      bird.angle += bird.orbitSpeed * delta;
      const x = bird.orbitCenter.x + Math.cos(bird.angle) * bird.orbitRadius;
      const z = bird.orbitCenter.y + Math.sin(bird.angle) * bird.orbitRadius * 0.75;
      const y = bird.baseY + Math.sin(bird.angle * 2) * 1.2;

      // Position
      bird.group.position.set(x, y, z);

      // Tangent heading angle
      const heading = bird.angle + Math.PI / 2;
      bird.group.rotation.y = -heading;
      bird.group.rotation.z = Math.sin(bird.angle) * 0.15; // gentle bank in turn

      // Natural flapping
      const flap = Math.sin(elapsedTime * 8.5 + bird.flapPhase) * 0.45;
      bird.wingLeft.rotation.z = -flap;
      bird.wingRight.rotation.z = flap;
    }

    this.frameCount++;

    // 4. Animate floating sun dust motes (skip completely in 'ringan' mode for mobile devices)
    if (this.dustPoints && this.dustPoints.visible && this.quality !== 'ringan') {
      if (this.frameCount % 2 === 0) {
        const pos = this.dustPoints.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          let y = pos.getY(i) - delta * 0.24;
          let x = pos.getX(i) + Math.sin(elapsedTime * 0.8 + i) * 0.03;
          if (y < 0.6) y = 8.5;
          pos.setY(i, y);
          pos.setX(i, x);
        }
        pos.needsUpdate = true;
      }
    }
  }
}
