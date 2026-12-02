import * as THREE from 'three';

export interface BoundingBox2D {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface NavNode {
  x: number;
  z: number;
  neighbors: NavNode[];
}

export class NavMeshSystem {
  private static obstaclesByArea: Map<string, BoundingBox2D[]> = new Map();
  private static boundsByArea: Map<string, BoundingBox2D> = new Map();
  private static navGrids: Map<string, NavNode[]> = new Map();

  static {
    // 1. School Courtyard NavMesh
    this.boundsByArea.set('sekolah', {
      minX: -14.5,
      maxX: 14.5,
      minZ: -2.5,
      maxZ: 16.5
    });

    this.obstaclesByArea.set('sekolah', [
      // Main school building & steps
      { minX: -18, maxX: 18, minZ: -30, maxZ: -2.8 },
      // Waste bin station
      { minX: -7.5, maxX: 0.5, minZ: -3.2, maxZ: -1.0 },
      // Flagpole monument
      { minX: -1.8, maxX: 1.8, minZ: -2.2, maxZ: 1.2 },
      // Left flowerbed & trees
      { minX: -16, maxX: -13.5, minZ: 4, maxZ: 14 },
      // Right flowerbed & trees
      { minX: 13.5, maxX: 16, minZ: 4, maxZ: 14 },
      // School gate pillars
      { minX: -6.5, maxX: -4.5, minZ: 17, maxZ: 21 },
      { minX: 4.5, maxX: 6.5, minZ: 17, maxZ: 21 }
    ]);

    // 2. City Park NavMesh
    this.boundsByArea.set('taman', {
      minX: -15.5,
      maxX: 15.5,
      minZ: -15.5,
      maxZ: 15.5
    });

    this.obstaclesByArea.set('taman', [
      // Central Gazebo posts and raised deck center
      { minX: -3.2, maxX: 3.2, minZ: -3.2, maxZ: 3.2 },
      // Park benches
      { minX: -13.8, maxX: -10.2, minZ: -1.8, maxZ: 1.8 },
      { minX: 10.2, maxX: 13.8, minZ: -1.8, maxZ: 1.8 },
      // West waste bin station
      { minX: -15.5, maxX: -8.5, minZ: 4.5, maxZ: 11.5 },
      // North-West flower bed
      { minX: -11.5, maxX: -5.5, minZ: -11.5, maxZ: -5.5 },
      // South-East flower bed
      { minX: 5.5, maxX: 11.5, minZ: 5.5, maxZ: 11.5 },
      // Decorative water tap & bucket station
      { minX: 7.2, maxX: 9.8, minZ: -8.8, maxZ: -6.2 }
    ]);

    // Pre-build navigation grids
    this.buildGrid('sekolah', 1.2);
    this.buildGrid('taman', 1.2);
  }

  private static buildGrid(area: string, resolution: number) {
    const bounds = this.boundsByArea.get(area);
    if (!bounds) return;

    const nodes: NavNode[] = [];
    const gridMap: Map<string, NavNode> = new Map();

    const getKey = (gx: number, gz: number) => `${Math.round(gx * 100)},${Math.round(gz * 100)}`;

    // Generate walkable nodes
    for (let x = bounds.minX; x <= bounds.maxX; x += resolution) {
      for (let z = bounds.minZ; z <= bounds.maxZ; z += resolution) {
        if (this.isWalkable(area, x, z, 0.45)) {
          const node: NavNode = { x, z, neighbors: [] };
          nodes.push(node);
          gridMap.set(getKey(x, z), node);
        }
      }
    }

    // Connect neighboring nodes (8 directions)
    const offsets = [
      [resolution, 0], [-resolution, 0],
      [0, resolution], [0, -resolution],
      [resolution, resolution], [-resolution, resolution],
      [resolution, -resolution], [-resolution, -resolution]
    ];

    for (const node of nodes) {
      for (const [dx, dz] of offsets) {
        const nx = node.x + dx;
        const nz = node.z + dz;
        const neighbor = gridMap.get(getKey(nx, nz));
        if (neighbor && this.isLineClear(area, node.x, node.z, neighbor.x, neighbor.z, 0.4)) {
          node.neighbors.push(neighbor);
        }
      }
    }

    this.navGrids.set(area, nodes);
  }

  public static isWalkable(area: string, x: number, z: number, padding: number = 0.4): boolean {
    const bounds = this.boundsByArea.get(area);
    if (!bounds) return true;

    // Check bounds
    if (
      x < bounds.minX + padding ||
      x > bounds.maxX - padding ||
      z < bounds.minZ + padding ||
      z > bounds.maxZ - padding
    ) {
      return false;
    }

    // Check obstacles
    const obstacles = this.obstaclesByArea.get(area) || [];
    for (const obs of obstacles) {
      if (
        x >= obs.minX - padding &&
        x <= obs.maxX + padding &&
        z >= obs.minZ - padding &&
        z <= obs.maxZ + padding
      ) {
        return false;
      }
    }

    return true;
  }

  public static isLineClear(
    area: string,
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    padding: number = 0.35
  ): boolean {
    const dist = Math.hypot(x2 - x1, z2 - z1);
    const steps = Math.max(2, Math.ceil(dist / 0.5));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const curX = x1 + (x2 - x1) * t;
      const curZ = z1 + (z2 - z1) * t;
      if (!this.isWalkable(area, curX, curZ, padding)) {
        return false;
      }
    }
    return true;
  }

  public static getRandomWalkablePoint(
    area: string,
    currentPos?: THREE.Vector3,
    minDistance: number = 4.0
  ): THREE.Vector3 {
    const nodes = this.navGrids.get(area);
    if (!nodes || nodes.length === 0) {
      return new THREE.Vector3(0, 0, 0);
    }

    // Try finding a suitable node at least minDistance away
    for (let attempt = 0; attempt < 25; attempt++) {
      const candidate = nodes[Math.floor(Math.random() * nodes.length)];
      if (currentPos) {
        const d = Math.hypot(candidate.x - currentPos.x, candidate.z - currentPos.z);
        if (d < minDistance) continue;
      }
      return new THREE.Vector3(candidate.x, 0, candidate.z);
    }

    // Fallback: pick any random node
    const fallback = nodes[Math.floor(Math.random() * nodes.length)];
    return new THREE.Vector3(fallback.x, 0, fallback.z);
  }

  public static findPath(
    area: string,
    start: THREE.Vector3,
    target: THREE.Vector3
  ): THREE.Vector3[] {
    const nodes = this.navGrids.get(area);
    if (!nodes || nodes.length === 0) {
      return [target.clone()];
    }

    // Direct line check first (shortcut)
    if (this.isLineClear(area, start.x, start.z, target.x, target.z, 0.4)) {
      return [new THREE.Vector3(target.x, 0, target.z)];
    }

    // Find closest nodes to start and target
    let startNode: NavNode = nodes[0];
    let targetNode: NavNode = nodes[0];
    let startMinD = Infinity;
    let targetMinD = Infinity;

    for (const node of nodes) {
      const dStart = Math.hypot(node.x - start.x, node.z - start.z);
      if (dStart < startMinD) {
        startMinD = dStart;
        startNode = node;
      }

      const dTarget = Math.hypot(node.x - target.x, node.z - target.z);
      if (dTarget < targetMinD) {
        targetMinD = dTarget;
        targetNode = node;
      }
    }

    if (startNode === targetNode) {
      return [new THREE.Vector3(target.x, 0, target.z)];
    }

    // A* Pathfinding
    const openSet: NavNode[] = [startNode];
    const cameFrom: Map<NavNode, NavNode> = new Map();
    const gScore: Map<NavNode, number> = new Map();
    const fScore: Map<NavNode, number> = new Map();

    gScore.set(startNode, 0);
    fScore.set(startNode, Math.hypot(startNode.x - targetNode.x, startNode.z - targetNode.z));

    const closedSet: Set<NavNode> = new Set();

    while (openSet.length > 0) {
      // Find node with lowest fScore
      let current = openSet[0];
      let currentIdx = 0;
      let lowestF = fScore.get(current) ?? Infinity;

      for (let i = 1; i < openSet.length; i++) {
        const score = fScore.get(openSet[i]) ?? Infinity;
        if (score < lowestF) {
          lowestF = score;
          current = openSet[i];
          currentIdx = i;
        }
      }

      if (current === targetNode) {
        // Reconstruct path
        const rawPath: THREE.Vector3[] = [];
        let curr: NavNode | undefined = current;
        while (curr) {
          rawPath.unshift(new THREE.Vector3(curr.x, 0, curr.z));
          curr = cameFrom.get(curr);
        }
        rawPath.push(new THREE.Vector3(target.x, 0, target.z));

        // Smooth path with line-of-sight checks
        return this.smoothPath(area, rawPath);
      }

      openSet.splice(currentIdx, 1);
      closedSet.add(current);

      for (const neighbor of current.neighbors) {
        if (closedSet.has(neighbor)) continue;

        const tentativeG = (gScore.get(current) ?? Infinity) +
          Math.hypot(neighbor.x - current.x, neighbor.z - current.z);

        if (tentativeG < (gScore.get(neighbor) ?? Infinity)) {
          cameFrom.set(neighbor, current);
          gScore.set(neighbor, tentativeG);
          const f = tentativeG + Math.hypot(neighbor.x - targetNode.x, neighbor.z - targetNode.z);
          fScore.set(neighbor, f);

          if (!openSet.includes(neighbor)) {
            openSet.push(neighbor);
          }
        }
      }
    }

    // Fallback: direct line to target clamped to ground
    return [new THREE.Vector3(target.x, 0, target.z)];
  }

  private static smoothPath(area: string, path: THREE.Vector3[]): THREE.Vector3[] {
    if (path.length <= 2) return path;

    const smoothed: THREE.Vector3[] = [path[0]];
    let currentIdx = 0;

    while (currentIdx < path.length - 1) {
      let farthestVisible = currentIdx + 1;
      for (let next = path.length - 1; next > currentIdx + 1; next--) {
        if (this.isLineClear(area, path[currentIdx].x, path[currentIdx].z, path[next].x, path[next].z, 0.4)) {
          farthestVisible = next;
          break;
        }
      }
      smoothed.push(path[farthestVisible]);
      currentIdx = farthestVisible;
    }

    return smoothed;
  }
}

/**
 * NavMeshAgent - Coordinates realistic ground-planted pedestrian locomotion for NPCs.
 * Enforces:
 * 1. Absolute ground clamping (npc.position.y = 0.0) - NO hovering or floating.
 * 2. Obstacle & boundary adherence via NavMesh.
 * 3. Natural smooth turns, dynamic speed damping, and realistic stride kinematics.
 * 4. Friendly face-to-face interaction when player approaches.
 */
export class NavMeshAgent {
  public npc: THREE.Group;
  public area: string;
  public path: THREE.Vector3[] = [];
  public currentWaypointIndex: number = 0;
  public speed: number = 1.1; // m/s (natural walking speed)
  public pauseTimer: number = 1.0 + Math.random() * 2.0;
  public isPaused: boolean = false;
  public walkCycle: number = Math.random() * Math.PI * 2;
  public isFacingPlayer: boolean = false;

  // Cached limb meshes
  private leftArm: THREE.Object3D | undefined = undefined;
  private rightArm: THREE.Object3D | undefined = undefined;
  private leftLeg: THREE.Object3D | undefined = undefined;
  private rightLeg: THREE.Object3D | undefined = undefined;
  private pelvis: THREE.Object3D | undefined = undefined;
  private headGroup: THREE.Object3D | undefined = undefined;

  constructor(npc: THREE.Group, area: string, speed: number = 1.1) {
    this.npc = npc;
    this.area = area;
    this.speed = speed;

    // Cache rig references
    this.leftArm = npc.getObjectByName('leftArm');
    this.rightArm = npc.getObjectByName('rightArm');
    this.leftLeg = npc.getObjectByName('leftLeg');
    this.rightLeg = npc.getObjectByName('rightLeg');
    this.pelvis = npc.getObjectByName('pelvis');
    this.headGroup = npc.getObjectByName('headGroup');

    // Strict initial grounding
    this.npc.position.y = 0;

    // Pick first random destination
    this.requestNewDestination();
  }

  public requestNewDestination() {
    const curPos = this.npc.position;
    const targetPoint = NavMeshSystem.getRandomWalkablePoint(this.area, curPos, 5.0);
    this.path = NavMeshSystem.findPath(this.area, curPos, targetPoint);
    this.currentWaypointIndex = 0;
    this.isPaused = false;
  }

  public update(delta: number, elapsedTime: number, playerPos: THREE.Vector3) {
    // 1. STRICT NO-FLOATING GROUND RULE:
    // Root position Y must always be exactly 0.00 (the ground surface)
    this.npc.position.y = 0;

    // 2. Player Proximity Awareness
    const dxP = playerPos.x - this.npc.position.x;
    const dzP = playerPos.z - this.npc.position.z;
    const distToPlayer = Math.hypot(dxP, dzP);

    if (distToPlayer < 2.8) {
      this.isFacingPlayer = true;
      // Turn smoothly to face player
      const targetAngle = Math.atan2(dxP, dzP);
      this.smoothRotateTo(targetAngle, delta * 6.0);

      // Return limbs to grounded resting pose
      if (this.leftLeg) this.leftLeg.rotation.x = THREE.MathUtils.lerp(this.leftLeg.rotation.x, 0, delta * 8);
      if (this.rightLeg) this.rightLeg.rotation.x = THREE.MathUtils.lerp(this.rightLeg.rotation.x, 0, delta * 8);
      if (this.pelvis) this.pelvis.position.y = THREE.MathUtils.lerp(this.pelvis.position.y, 0.86, delta * 8);

      // Natural idle sway while talking
      const talkBreathe = Math.sin(elapsedTime * 2.0) * 0.05;
      if (this.leftArm) this.leftArm.rotation.x = talkBreathe;
      if (this.rightArm) this.rightArm.rotation.x = -talkBreathe;
      if (this.headGroup) this.headGroup.rotation.y = Math.sin(elapsedTime * 1.2) * 0.08;
      return;
    }

    this.isFacingPlayer = false;

    // 3. Paused / Looking Around State at Waypoint
    if (this.pauseTimer > 0) {
      this.pauseTimer -= delta;

      // Limbs return to upright grounded stance
      if (this.leftLeg) this.leftLeg.rotation.x = THREE.MathUtils.lerp(this.leftLeg.rotation.x, 0, delta * 6);
      if (this.rightLeg) this.rightLeg.rotation.x = THREE.MathUtils.lerp(this.rightLeg.rotation.x, 0, delta * 6);
      if (this.pelvis) this.pelvis.position.y = THREE.MathUtils.lerp(this.pelvis.position.y, 0.86, delta * 6);

      // Relaxed breathing and looking around
      const breathe = Math.sin(elapsedTime * 2.2) * 0.06;
      if (this.leftArm) this.leftArm.rotation.x = breathe;
      if (this.rightArm) this.rightArm.rotation.x = -breathe;
      if (this.headGroup) this.headGroup.rotation.y = Math.sin(elapsedTime * 1.5) * 0.25;

      if (this.pauseTimer <= 0) {
        // Resume walking to next waypoint or pick a new random spot
        if (this.currentWaypointIndex >= this.path.length) {
          this.requestNewDestination();
        }
      }
      return;
    }

    // 4. Follow Waypoints along NavMesh Path
    if (!this.path || this.path.length === 0 || this.currentWaypointIndex >= this.path.length) {
      // Reached destination! Pause for 2.0 to 4.5 seconds to observe surroundings
      this.pauseTimer = 2.0 + Math.random() * 2.5;
      return;
    }

    const targetWp = this.path[this.currentWaypointIndex];
    const dx = targetWp.x - this.npc.position.x;
    const dz = targetWp.z - this.npc.position.z;
    const dist = Math.hypot(dx, dz);

    if (dist < 0.4) {
      // Waypoint reached, advance to next
      this.currentWaypointIndex++;
      if (this.currentWaypointIndex >= this.path.length) {
        // Path complete: pause and look around before next stroll
        this.pauseTimer = 2.0 + Math.random() * 2.5;
      }
      return;
    }

    // Turn toward target waypoint smoothly
    const targetAngle = Math.atan2(dx, dz);
    this.smoothRotateTo(targetAngle, delta * 5.0);

    // Realistic walking translation along current orientation
    const moveStep = Math.min(dist, this.speed * delta);
    this.npc.position.x += Math.sin(this.npc.rotation.y) * moveStep;
    this.npc.position.z += Math.cos(this.npc.rotation.y) * moveStep;

    // 5. Realistic Articulated Grounded Walking Cycle
    this.walkCycle += delta * this.speed * 6.5;
    const legSwing = Math.sin(this.walkCycle) * 0.48;
    const armSwing = Math.sin(this.walkCycle) * 0.38;

    if (this.leftLeg) this.leftLeg.rotation.x = legSwing;
    if (this.rightLeg) this.rightLeg.rotation.x = -legSwing;
    if (this.leftArm) this.leftArm.rotation.x = -armSwing;
    if (this.rightArm) this.rightArm.rotation.x = armSwing;

    // Pelvis natural biological walking bob (sole stays grounded at Y = 0.0)
    if (this.pelvis) {
      this.pelvis.position.y = 0.86 + Math.abs(Math.sin(this.walkCycle)) * 0.022;
    }
    if (this.headGroup) {
      this.headGroup.rotation.y = 0;
    }
  }

  private smoothRotateTo(targetAngle: number, rate: number) {
    let diff = targetAngle - this.npc.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    this.npc.rotation.y += diff * Math.min(1.0, rate);
  }
}
