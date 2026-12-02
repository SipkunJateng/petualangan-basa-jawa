import * as THREE from 'three';
import { BoundingBox2D } from './FPSController';
import { TrashItemData, WasteBinData, PlantData, BenchRepairData } from '../types/game';
import { ProceduralTextures } from './ProceduralTextures';

export class EnvironmentBuilder {
  // Enhanced physically-based materials with procedural textures
  public static materials = {
    grass: new THREE.MeshStandardMaterial({
      color: 0x4d8b2d,
      roughness: 0.8,
      metalness: 0.05
    }),
    darkGrass: new THREE.MeshStandardMaterial({
      color: 0x3d6e24,
      roughness: 0.85
    }),
    pavement: new THREE.MeshStandardMaterial({
      color: 0xc4beb3,
      roughness: 0.75,
      metalness: 0.05
    }),
    roadAsphalt: new THREE.MeshStandardMaterial({
      color: 0x272a30,
      roughness: 0.8,
      metalness: 0.1
    }),
    roadStripe: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    sidewalk: new THREE.MeshStandardMaterial({
      color: 0xd6d3cc,
      roughness: 0.7
    }),
    curb: new THREE.MeshStandardMaterial({
      color: 0x949089,
      roughness: 0.6
    }),

    // Building materials with procedural mapping
    brickWall: new THREE.MeshStandardMaterial({
      map: ProceduralTextures.getBrickWall(),
      roughness: 0.75,
      metalness: 0.05
    }),
    roofTile: new THREE.MeshStandardMaterial({
      map: ProceduralTextures.getRoofTile(),
      roughness: 0.6,
      metalness: 0.05
    }),
    woodPlank: new THREE.MeshStandardMaterial({
      map: ProceduralTextures.getWoodPlank(),
      roughness: 0.65,
      metalness: 0.05
    }),
    woodTrim: new THREE.MeshStandardMaterial({
      color: 0x543015,
      roughness: 0.55
    }),
    smoothWallWhite: new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.5,
      metalness: 0.05
    }),
    foundationStone: new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.8
    }),
    glassWindow: new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.08,
      metalness: 0.85,
      transparent: true,
      opacity: 0.75
    }),
    windowFrame: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.4
    }),
    doorWood: new THREE.MeshStandardMaterial({
      color: 0x543015,
      roughness: 0.5
    }),
    pillarWhite: new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.35
    }),
    brassGold: new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.9,
      roughness: 0.2
    }),

    // Nature & Plants
    woodTrunk: new THREE.MeshStandardMaterial({
      color: 0x4a3525,
      roughness: 0.9
    }),
    foliage1: new THREE.MeshStandardMaterial({
      color: 0x2d6a2f,
      roughness: 0.75
    }),
    foliage2: new THREE.MeshStandardMaterial({
      color: 0x3b853e,
      roughness: 0.75
    }),
    soilDry: new THREE.MeshStandardMaterial({
      color: 0x5c4033,
      roughness: 0.95
    }),
    soilMoist: new THREE.MeshStandardMaterial({
      color: 0x2e1e12,
      roughness: 0.85
    }),

    // Trash & Waste Bins
    binOrganik: new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.35, metalness: 0.1 }),
    binPlastik: new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.35, metalness: 0.1 }),
    binKertas: new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35, metalness: 0.1 }),
    binAnorganik: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35, metalness: 0.1 }),
    metalAluminum: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 }),
    clearPlastic: new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      metalness: 0.1,
      roughness: 0.15,
      transparent: true,
      opacity: 0.78
    })
  };

  // Configure texture tiling on materials
  static {
    this.materials.brickWall.map!.repeat.set(4, 3);
    this.materials.roofTile.map!.repeat.set(6, 4);
    this.materials.woodPlank.map!.repeat.set(2, 4);
  }

  private static pottedPlantCache: {
    potGeo: THREE.LatheGeometry;
    soilGeo: THREE.CylinderGeometry;
    pebbleGeo: THREE.DodecahedronGeometry;
    leafGeo: THREE.BufferGeometry;
    stemGeo: THREE.CylinderGeometry;
    spadixGeo: THREE.CylinderGeometry;
    potMat: THREE.MeshStandardMaterial;
    pebbleMat: THREE.MeshStandardMaterial;
    leafMatInner: THREE.MeshStandardMaterial;
    leafMatMid: THREE.MeshStandardMaterial;
    leafMatOuter: THREE.MeshStandardMaterial;
    spatheMat: THREE.MeshStandardMaterial;
    spadixMat: THREE.MeshStandardMaterial;
  } | null = null;

  private static getPottedPlantAssets() {
    if (this.pottedPlantCache) return this.pottedPlantCache;

    // 1. Terracotta pot with saucer base & rolled upper collar
    const potProfile = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.26, 0),
      new THREE.Vector2(0.285, 0.045),
      new THREE.Vector2(0.255, 0.055),
      new THREE.Vector2(0.205, 0.055),
      new THREE.Vector2(0.295, 0.47),
      new THREE.Vector2(0.335, 0.475),
      new THREE.Vector2(0.335, 0.56),
      new THREE.Vector2(0.29, 0.56),
      new THREE.Vector2(0.275, 0.50),
      new THREE.Vector2(0, 0.50)
    ];
    const potGeo = new THREE.LatheGeometry(potProfile, 18);
    const soilGeo = new THREE.CylinderGeometry(0.276, 0.258, 0.04, 16);
    const pebbleGeo = new THREE.DodecahedronGeometry(0.03, 0);

    // 2. Curved botanical broad leaf blade (stem at v=0, arching gracefully outward in +Z with V-fold midrib)
    const leafGeo = new THREE.PlaneGeometry(1, 1, 2, 7);
    const pos = leafGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i); // [-0.5, 0.5]
      const v = pos.getY(i) + 0.5; // [0, 1] from petiole base to pointed tip
      const t = Math.max(0, (v - 0.18) / 0.82);
      const baseStemW = v <= 0.18 ? 0.022 : 0.022 * (1 - t);
      const bladeW = v <= 0.18 ? 0 : Math.sin(Math.pow(t, 0.68) * Math.PI) * 0.25;
      const w = baseStemW + bladeW;

      const px = u * w;
      const py = v * 0.84 - Math.pow(Math.max(0, v - 0.35), 2.0) * 0.32 - Math.abs(u) * 0.02;
      const pz = Math.pow(v, 1.75) * 0.34 + Math.abs(u) * 0.032 * Math.sin(t * Math.PI);
      pos.setXYZ(i, px, py, pz);
    }
    leafGeo.computeVertexNormals();

    const stemGeo = new THREE.CylinderGeometry(0.008, 0.011, 0.54, 5);
    const spadixGeo = new THREE.CylinderGeometry(0.013, 0.015, 0.10, 6);

    this.pottedPlantCache = {
      potGeo,
      soilGeo,
      pebbleGeo,
      leafGeo,
      stemGeo,
      spadixGeo,
      potMat: new THREE.MeshStandardMaterial({ color: 0xb4532a, roughness: 0.78, metalness: 0.02 }),
      pebbleMat: new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.85 }),
      leafMatInner: new THREE.MeshStandardMaterial({ color: 0x22a84a, roughness: 0.38, metalness: 0.04, side: THREE.DoubleSide }),
      leafMatMid: new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.42, metalness: 0.03, side: THREE.DoubleSide }),
      leafMatOuter: new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.46, metalness: 0.02, side: THREE.DoubleSide }),
      spatheMat: new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.35, side: THREE.DoubleSide }),
      spadixMat: new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 })
    };

    return this.pottedPlantCache;
  }

  public static createIndoorPottedPlant(scale: number = 1.0): THREE.Group {
    const assets = this.getPottedPlantAssets();
    const plantGroup = new THREE.Group();

    // Terracotta pot & dark soil
    const pot = new THREE.Mesh(assets.potGeo, assets.potMat);
    pot.castShadow = true;
    pot.receiveShadow = true;

    const soil = new THREE.Mesh(assets.soilGeo, this.materials.soilMoist);
    soil.position.set(0, 0.505, 0);
    soil.receiveShadow = true;
    plantGroup.add(pot, soil);

    // Decorative river pebbles on top of soil
    for (let p = 0; p < 6; p++) {
      const pAngle = (p / 6) * Math.PI * 2 + 0.3;
      const pRadius = 0.16 + (p % 2) * 0.045;
      const pebble = new THREE.Mesh(assets.pebbleGeo, assets.pebbleMat);
      pebble.position.set(Math.cos(pAngle) * pRadius, 0.525, Math.sin(pAngle) * pRadius);
      pebble.scale.set(1.2, 0.55, 0.95);
      pebble.rotation.y = pAngle;
      plantGroup.add(pebble);
    }

    // 3 Concentric tiers of outward-arching tropical leaves
    const addLeafTier = (
      count: number,
      angleOffset: number,
      tiltMin: number,
      tiltStep: number,
      scaleBase: number,
      radialOffset: number,
      mat: THREE.MeshStandardMaterial
    ) => {
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + angleOffset;
        const pivot = new THREE.Group();
        pivot.position.set(Math.cos(angle) * radialOffset, 0.51, Math.sin(angle) * radialOffset);
        pivot.rotation.y = angle;

        const leaf = new THREE.Mesh(assets.leafGeo, mat);
        const s = scaleBase + (i % 2) * 0.07;
        leaf.scale.set(s, s, s);
        // Leaf curves toward +Z; positive rotation.x cleanly tilts outward radially
        leaf.rotation.x = tiltMin + (i % 2) * tiltStep;
        leaf.castShadow = true;
        pivot.add(leaf);
        plantGroup.add(pivot);
      }
    };

    addLeafTier(4, 0.25, 0.14, 0.06, 0.94, 0.03, assets.leafMatInner);
    addLeafTier(5, 0.58, 0.36, 0.08, 1.0, 0.06, assets.leafMatMid);
    addLeafTier(5, 0.10, 0.62, 0.08, 0.84, 0.08, assets.leafMatOuter);

    // 2 Delicate Peace Lily (Spathiphyllum) blooms rising from center
    [0.9, 3.8].forEach((bAngle, idx) => {
      const bloomPivot = new THREE.Group();
      bloomPivot.position.set(Math.cos(bAngle) * 0.04, 0.51, Math.sin(bAngle) * 0.04);
      bloomPivot.rotation.y = bAngle;
      bloomPivot.rotation.x = 0.16 + idx * 0.06;

      const stem = new THREE.Mesh(assets.stemGeo, assets.leafMatInner);
      stem.position.y = 0.27;

      const spathe = new THREE.Mesh(assets.leafGeo, assets.spatheMat);
      spathe.position.set(0, 0.48, 0.01);
      spathe.scale.set(0.42, 0.34, 0.42);
      spathe.rotation.x = -0.22;

      const spadix = new THREE.Mesh(assets.spadixGeo, assets.spadixMat);
      spadix.position.set(0, 0.56, 0.04);
      spadix.rotation.x = 0.18;

      bloomPivot.add(stem, spathe, spadix);
      plantGroup.add(bloomPivot);
    });

    if (scale !== 1.0) {
      plantGroup.scale.setScalar(scale);
    }
    return plantGroup;
  }

  // =========================================================================
  // 1. REALISTIC SCHOOL BUILDING ARCHITECTURE
  // =========================================================================
  public static createSchoolBuilding(): { group: THREE.Group; obstacles: BoundingBox2D[] } {
    const group = new THREE.Group();
    const obstacles: BoundingBox2D[] = [];

    // Building dimensions
    const width = 36;
    const depth = 16;
    const height = 9.5;
    const posY = height / 2;
    const posZ = -22;

    // Foundation Base Skirting (granite concrete footing)
    const baseGeo = new THREE.BoxGeometry(width + 1.2, 0.8, depth + 1.2);
    const baseMesh = new THREE.Mesh(baseGeo, this.materials.foundationStone);
    baseMesh.position.set(0, 0.4, posZ);
    baseMesh.receiveShadow = true;
    baseMesh.castShadow = true;
    group.add(baseMesh);

    // Ground Floor: Real Brick Wall
    const groundFloorHeight = 4.8;
    const groundFloorGeo = new THREE.BoxGeometry(width, groundFloorHeight, depth);
    const groundFloor = new THREE.Mesh(groundFloorGeo, this.materials.brickWall);
    groundFloor.position.set(0, 0.8 + groundFloorHeight / 2, posZ);
    groundFloor.castShadow = true;
    groundFloor.receiveShadow = true;
    group.add(groundFloor);

    // Belt Course / Cornice molding separating Floor 1 and Floor 2
    const corniceGeo = new THREE.BoxGeometry(width + 0.8, 0.45, depth + 0.8);
    const cornice = new THREE.Mesh(corniceGeo, this.materials.smoothWallWhite);
    cornice.position.set(0, 0.8 + groundFloorHeight, posZ);
    cornice.castShadow = true;
    group.add(cornice);

    // Second Floor: Smooth White/Cream Stucco
    const secondFloorHeight = 4.2;
    const secondFloorGeo = new THREE.BoxGeometry(width, secondFloorHeight, depth);
    const secondFloor = new THREE.Mesh(secondFloorGeo, this.materials.smoothWallWhite);
    secondFloor.position.set(0, 0.8 + groundFloorHeight + secondFloorHeight / 2, posZ);
    secondFloor.castShadow = true;
    secondFloor.receiveShadow = true;
    group.add(secondFloor);

    // Roof Entablature & Gutter Frieze
    const gutterFrieze = new THREE.Mesh(
      new THREE.BoxGeometry(width + 1.4, 0.5, depth + 1.4),
      this.materials.foundationStone
    );
    gutterFrieze.position.set(0, height + 0.6, posZ);
    gutterFrieze.castShadow = true;
    group.add(gutterFrieze);

    // Realistic Terracotta Clay Hip Roof (Pitched Sloped Roof)
    const roofHeight = 4.5;
    const roofOverhang = 2.0;
    const roofGeo = new THREE.ConeGeometry(
      Math.hypot(width + roofOverhang, depth + roofOverhang) * 0.45,
      roofHeight,
      4
    );
    roofGeo.rotateY(Math.PI / 4);
    const roof = new THREE.Mesh(roofGeo, this.materials.roofTile);
    roof.position.set(0, height + 0.8 + roofHeight / 2, posZ);
    roof.scale.set(1.45, 1, 0.85);
    roof.castShadow = true;
    roof.receiveShadow = true;
    group.add(roof);

    // Roof Ridge Caps & Downspout corners
    const ridgeCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.2, width * 0.65, 8),
      this.materials.roofTile
    );
    ridgeCap.rotateZ(Math.PI / 2);
    ridgeCap.position.set(0, height + roofHeight + 0.8, posZ);
    group.add(ridgeCap);

    // Rainwater Downspouts running down the front facade
    [-width / 2 + 1.5, width / 2 - 1.5].forEach(dx => {
      const downspout = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, height, 8),
        this.materials.foundationStone
      );
      downspout.position.set(dx, height / 2, posZ + depth / 2 + 0.1);
      group.add(downspout);
    });

    // Central Entrance Portico with Classical Columns & Granite Steps
    this.buildEntrancePortico(group, posZ + depth / 2);

    // Multi-Pane Classroom Windows on both floors
    this.buildClassroomWindows(group, width, posZ + depth / 2);

    // Central Pediment & School Clock
    this.buildClockPediment(group, height + 0.6, posZ + depth / 2);

    // Air Conditioner outdoor units on facade
    [-12, 12].forEach(acX => {
      const acUnit = this.createAirConditionerUnit();
      acUnit.position.set(acX, 4.4, posZ + depth / 2 + 0.4);
      group.add(acUnit);
    });

    // School Notice Bulletin Board under glass
    const bulletinBoard = this.createBulletinBoard();
    bulletinBoard.position.set(6.5, 2.2, posZ + depth / 2 + 0.05);
    group.add(bulletinBoard);

    // Flagpole in front of ceremony podium mic (open central assembly courtyard)
    const flagpoleGroup = this.createRealisticFlagpole();
    flagpoleGroup.position.set(0, 0, -3.2);
    group.add(flagpoleGroup);

    // Obstacle bounds
    obstacles.push({
      minX: -width / 2 - 0.5,
      maxX: width / 2 + 0.5,
      minZ: posZ - depth / 2 - 0.5,
      maxZ: posZ + depth / 2 + 3.0 // includes portico
    });
    // Flagpole circular stepped pedestal obstacle in courtyard
    obstacles.push({
      minX: -1.4,
      maxX: 1.4,
      minZ: -4.6,
      maxZ: -1.8
    });

    obstacles.push({
      minX: -1.0,
      maxX: 1.0,
      minZ: -11.0,
      maxZ: -9.0
    });

    return { group, obstacles };
  }

  private static buildEntrancePortico(parent: THREE.Group, facadeZ: number) {
    const porticoZ = facadeZ + 2.0;

    // Stepped Granite Entrance Stairs (3 steps)
    for (let s = 0; s < 3; s++) {
      const stepMesh = new THREE.Mesh(
        new THREE.BoxGeometry(8 - s * 0.8, 0.25, 4.2 - s * 0.8),
        this.materials.foundationStone
      );
      stepMesh.position.set(0, 0.125 + s * 0.25, porticoZ);
      stepMesh.receiveShadow = true;
      parent.add(stepMesh);
    }

    // 4 Classical Doric Columns supporting Portico
    const columnPositions = [-3.0, -1.1, 1.1, 3.0];
    columnPositions.forEach(cx => {
      const colGroup = new THREE.Group();
      colGroup.position.set(cx, 0.75, porticoZ + 1.2);

      // Base plinth
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.3, 0.7), this.materials.pillarWhite);
      plinth.position.y = 0.15;
      colGroup.add(plinth);

      // Column shaft
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 4.2, 16), this.materials.pillarWhite);
      shaft.position.y = 2.4;
      shaft.castShadow = true;
      colGroup.add(shaft);

      // Column capital
      const capital = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.25, 0.65), this.materials.pillarWhite);
      capital.position.y = 4.6;
      colGroup.add(capital);

      parent.add(colGroup);
    });

    // Portico Roof Entablature & Balcony Railing
    const porticoRoof = new THREE.Mesh(
      new THREE.BoxGeometry(7.8, 0.5, 3.2),
      this.materials.smoothWallWhite
    );
    porticoRoof.position.set(0, 5.5, porticoZ + 0.6);
    porticoRoof.castShadow = true;
    parent.add(porticoRoof);

    // Portico Front Triangular Pediment (Clean neoclassical architectural pediment)
    const pedimentShape = new THREE.Shape();
    pedimentShape.moveTo(-3.9, 0);
    pedimentShape.lineTo(0, 1.25);
    pedimentShape.lineTo(3.9, 0);
    pedimentShape.closePath();
    const pedimentGeo = new THREE.ExtrudeGeometry(pedimentShape, {
      depth: 0.35,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 2
    });
    const pediment = new THREE.Mesh(pedimentGeo, this.materials.smoothWallWhite);
    pediment.position.set(0, 5.75, porticoZ + 2.05);
    pediment.castShadow = true;
    parent.add(pediment);

    // Realistic Entrance Double Doors
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.4, 0.15), this.materials.windowFrame);
    doorFrame.position.set(0, 2.45, facadeZ + 0.05);
    parent.add(doorFrame);

    // Left and Right wooden door panels
    [-0.72, 0.72].forEach(dx => {
      const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(1.35, 3.1, 0.1), this.materials.doorWood);
      doorPanel.position.set(dx, 2.3, facadeZ + 0.1);
      doorPanel.castShadow = true;
      parent.add(doorPanel);

      // Brass door handles
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.35, 8), this.materials.brassGold);
      handle.position.set(dx > 0 ? dx - 0.5 : dx + 0.5, 2.2, facadeZ + 0.2);
      parent.add(handle);
    });

    // Glass transom window above doors
    const transom = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.6, 0.08), this.materials.glassWindow);
    transom.position.set(0, 3.8, facadeZ + 0.1);
    parent.add(transom);

    // School Title Plaque & Adiwiyata Banner
    const bannerTex = ProceduralTextures.getSchoolBanner();
    const bannerMat = new THREE.MeshStandardMaterial({ map: bannerTex, roughness: 0.4 });
    const plaqueBg = new THREE.Mesh(new THREE.BoxGeometry(6.4, 1.2, 0.1), bannerMat);
    plaqueBg.position.set(0, 4.4, facadeZ + 0.14);
    parent.add(plaqueBg);

    // Golden embossed border
    const plaqueBorder = new THREE.Mesh(new THREE.BoxGeometry(6.5, 1.3, 0.05), this.materials.brassGold);
    plaqueBorder.position.set(0, 4.4, facadeZ + 0.1);
    parent.add(plaqueBorder);
  }

  private static buildClassroomWindows(parent: THREE.Group, buildingWidth: number, facadeZ: number) {
    const windowXPositions = [-14.5, -10.5, -6.5, 6.5, 10.5, 14.5];
    const floorYPositions = [2.6, 7.2];

    windowXPositions.forEach(wx => {
      floorYPositions.forEach(wy => {
        const winGroup = new THREE.Group();
        winGroup.position.set(wx, wy, facadeZ + 0.05);

        // Window Frame (Mullions & Sills)
        const frame = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.0, 0.12), this.materials.windowFrame);
        winGroup.add(frame);

        // Projecting Window Sill
        const sill = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.15, 0.28), this.materials.windowFrame);
        sill.position.set(0, -1.0, 0.08);
        sill.castShadow = true;
        winGroup.add(sill);

        // Tinted Glass Panes
        const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.7), this.materials.glassWindow);
        glass.position.set(0, 0, 0.07);
        winGroup.add(glass);

        // Vertical and Horizontal Window Crossbars (Mullions)
        const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.7, 0.1), this.materials.windowFrame);
        crossV.position.set(0, 0, 0.08);
        const crossH = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.06, 0.1), this.materials.windowFrame);
        crossH.position.set(0, 0, 0.08);
        winGroup.add(crossV, crossH);

        parent.add(winGroup);
      });
    });
  }

  private static buildClockPediment(parent: THREE.Group, roofLineY: number, facadeZ: number) {
    const pedimentGroup = new THREE.Group();
    pedimentGroup.position.set(0, roofLineY, facadeZ);

    // Pediment Wall Tower
    const tower = new THREE.Mesh(new THREE.BoxGeometry(5.0, 3.2, 1.2), this.materials.smoothWallWhite);
    tower.position.set(0, 1.6, 0);
    pedimentGroup.add(tower);

    // Triangular Roof Gable on Clock Tower (Clean pitched gable roof)
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-2.7, 0);
    gableShape.lineTo(0, 1.25);
    gableShape.lineTo(2.7, 0);
    gableShape.closePath();
    const gableGeo = new THREE.ExtrudeGeometry(gableShape, {
      depth: 1.4,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 2
    });
    const gable = new THREE.Mesh(gableGeo, this.materials.roofTile);
    gable.position.set(0, 3.2, -0.7);
    gable.castShadow = true;
    pedimentGroup.add(gable);

    // Realistic School Clock Face
    const clockRim = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.1, 32), this.materials.brassGold);
    clockRim.rotateX(Math.PI / 2);
    clockRim.position.set(0, 1.8, 0.65);
    pedimentGroup.add(clockRim);

    const clockTex = ProceduralTextures.getSchoolClockTexture();
    const clockMat = new THREE.MeshStandardMaterial({ map: clockTex, roughness: 0.3 });
    const clockFace = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.11, 32), clockMat);
    clockFace.rotateX(Math.PI / 2);
    clockFace.position.set(0, 1.8, 0.66);
    pedimentGroup.add(clockFace);

    parent.add(pedimentGroup);
  }

  private static createAirConditionerUnit(): THREE.Group {
    const ac = new THREE.Group();
    // Compressor body
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.8, 0.4), this.materials.smoothWallWhite);
    body.castShadow = true;
    ac.add(body);

    // Fan grille
    const grille = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.02, 16), this.materials.foundationStone);
    grille.rotateX(Math.PI / 2);
    grille.position.set(0.2, 0, 0.21);
    ac.add(grille);

    // Fan blades
    const fanBlades = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.03), this.materials.metalAluminum);
    fanBlades.position.set(0.2, 0, 0.22);
    fanBlades.rotateZ(Math.PI / 4);
    ac.add(fanBlades);

    return ac;
  }

  private static createBulletinBoard(): THREE.Group {
    const board = new THREE.Group();
    // Wood frame
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.6, 0.08), this.materials.doorWood);
    frame.castShadow = true;
    board.add(frame);

    // Cork board surface
    const cork = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.4, 0.09), this.materials.woodPlank);
    board.add(cork);

    // Pinned notices
    const notice1 = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.5), this.materials.smoothWallWhite);
    notice1.position.set(-0.6, 0.2, 0.05);
    const notice2 = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.4), this.materials.smoothWallWhite);
    notice2.position.set(0.3, -0.1, 0.05);
    board.add(notice1, notice2);

    return board;
  }

  private static createRealisticFlagpole(): THREE.Group {
    const group = new THREE.Group();

    // Stepped Granite Pedestal
    const baseP1 = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.4, 0.35, 16), this.materials.foundationStone);
    baseP1.position.y = 0.175;
    baseP1.receiveShadow = true;
    const baseP2 = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 0.3, 16), this.materials.smoothWallWhite);
    baseP2.position.y = 0.45;
    group.add(baseP1, baseP2);

    // Tall Stainless Steel Pole with Taper
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 10.0, 16), this.materials.metalAluminum);
    pole.position.y = 5.45;
    pole.castShadow = true;
    group.add(pole);

    // Gold Finial Ball at apex
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), this.materials.brassGold);
    finial.position.y = 10.5;
    group.add(finial);

    // Indonesian Merah-Putih Flag with dynamic cloth geometry
    const flagGeo = new THREE.PlaneGeometry(2.4, 1.5, 16, 8);
    flagGeo.translate(1.2, 0, 0);

    const flagCanvas = document.createElement('canvas');
    flagCanvas.width = 256;
    flagCanvas.height = 160;
    const fctx = flagCanvas.getContext('2d')!;
    fctx.fillStyle = '#dc2626';
    fctx.fillRect(0, 0, 256, 80);
    fctx.fillStyle = '#ffffff';
    fctx.fillRect(0, 80, 256, 80);
    const flagTex = new THREE.CanvasTexture(flagCanvas);

    const flagMat = new THREE.MeshStandardMaterial({
      map: flagTex,
      side: THREE.DoubleSide,
      roughness: 0.6
    });

    const flag = new THREE.Mesh(flagGeo, flagMat);
    flag.name = 'schoolFlag';
    flag.position.set(0.07, 9.4, 0);
    flag.castShadow = true;
    group.add(flag);

    return group;
  }



  // =========================================================================
  // 3. REALISTIC TRASH & RECYCLABLES WITH DECAL LABELS
  // =========================================================================
  public static createTrashMesh(item: TrashItemData): THREE.Group {
    const group = new THREE.Group();
    group.name = `trash_${item.id}`;
    group.position.set(item.position[0], 0, item.position[2]);

    const isLeaf = item.modelType === 'leaf';

    // Ground Contact Shadow Decal
    const shadowRadius = isLeaf ? 0.42 : 0.35;
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(shadowRadius, 20),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: isLeaf ? 0.28 : 0.35 })
    );
    shadow.rotateX(-Math.PI / 2);
    shadow.position.y = 0.01;
    group.add(shadow);

    let visualMesh: THREE.Object3D;

    switch (item.modelType) {
      case 'bottle':
        visualMesh = this.createRealisticPlasticBottle();
        break;
      case 'can':
        visualMesh = this.createRealisticBeverageCan();
        break;
      case 'paper':
        visualMesh = this.createRealisticCrumpledPaper();
        break;
      case 'snack_pack':
        visualMesh = this.createRealisticSnackBag();
        break;
      case 'apple_core':
        visualMesh = this.createRealisticAppleCore();
        break;
      case 'plastic_cup':
        visualMesh = this.createRealisticPlasticCup();
        break;
      case 'leaf':
      default:
        visualMesh = this.createRealisticAutumnLeaf();
        break;
    }

    group.add(visualMesh);

    // Subtle floating highlight ring to make trash easily identifiable in 3D
    const ringInner = isLeaf ? 0.36 : 0.28;
    const ringOuter = isLeaf ? 0.40 : 0.32;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(ringInner, ringOuter, 28),
      new THREE.MeshBasicMaterial({
        color: isLeaf ? 0xfbbf24 : 0xfacc15,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: isLeaf ? 0.5 : 0.6
      })
    );
    ring.rotateX(-Math.PI / 2);
    ring.position.y = 0.025;
    group.add(ring);

    // Interaction Metadata
    group.userData = {
      interactable: true,
      type: 'trash',
      id: item.id,
      title: item.name,
      itemData: item,
      prompt: `Ambil ${item.name} (${item.category.toUpperCase()})`
    };

    return group;
  }

  // Realistic Mineral Water Bottle with Fluting & Brand Label
  private static createRealisticPlasticBottle(): THREE.Group {
    const group = new THREE.Group();
    group.rotation.set(0.15, Math.random() * Math.PI, 1.52); // lying discarded on ground
    group.position.y = 0.12;

    // Clear bottle body
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.44, 20),
      this.materials.clearPlastic
    );
    body.castShadow = true;
    group.add(body);

    // Realistic Brand Label Wrap
    const labelMat = new THREE.MeshStandardMaterial({
      map: ProceduralTextures.getBottleLabel(),
      roughness: 0.4
    });
    const label = new THREE.Mesh(
      new THREE.CylinderGeometry(0.112, 0.112, 0.22, 20),
      labelMat
    );
    group.add(label);

    // Bottle shoulder & neck taper
    const shoulder = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.11, 0.14, 16),
      this.materials.clearPlastic
    );
    shoulder.position.y = 0.28;
    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 0.08, 16),
      this.materials.clearPlastic
    );
    neck.position.y = 0.38;
    group.add(shoulder, neck);

    // Blue screw cap with thread ring
    const capMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3 });
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.052, 0.06, 16),
      capMat
    );
    cap.position.y = 0.44;
    group.add(cap);

    return group;
  }

  // Realistic Aluminum Soda Can with Pull Tab
  private static createRealisticBeverageCan(): THREE.Group {
    const group = new THREE.Group();
    group.rotation.set(0.1, Math.random() * Math.PI, 1.55); // tilted on ground
    group.position.y = 0.11;

    // Body with colorful soda brand wrap
    const canMat = new THREE.MeshStandardMaterial({
      map: ProceduralTextures.getCanLabel(),
      metalness: 0.7,
      roughness: 0.3
    });
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.36, 24),
      canMat
    );
    body.castShadow = true;
    group.add(body);

    // Aluminum top and bottom beveled rims
    const topRim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.102, 0.11, 0.05, 24),
      this.materials.metalAluminum
    );
    topRim.position.y = 0.2;
    const botRim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.098, 0.05, 24),
      this.materials.metalAluminum
    );
    botRim.position.y = -0.2;
    group.add(topRim, botRim);

    // Top Lid with recessed pull-tab
    const lid = new THREE.Mesh(
      new THREE.CircleGeometry(0.096, 24),
      this.materials.metalAluminum
    );
    lid.rotateX(-Math.PI / 2);
    lid.position.y = 0.226;

    // Detailed pull tab ring
    const pullTab = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.01, 0.09),
      this.materials.metalAluminum
    );
    pullTab.position.set(0, 0.232, 0.02);
    group.add(lid, pullTab);

    return group;
  }

  // Realistic Foil Snack Bag with Heat-Seal Crimps
  private static createRealisticSnackBag(): THREE.Group {
    const group = new THREE.Group();
    group.rotation.set(0, Math.random() * Math.PI, 0);
    group.position.y = 0.06;

    const foilMat = new THREE.MeshStandardMaterial({
      map: ProceduralTextures.getSnackBag(),
      metalness: 0.65,
      roughness: 0.35,
      side: THREE.DoubleSide
    });

    // Puffed bag geometry
    const bagGeo = new THREE.BoxGeometry(0.36, 0.1, 0.44, 4, 2, 4);
    // Add realistic irregular crinkles to vertices
    const pos = bagGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      pos.setY(i, y + (Math.sin(i * 4) * 0.02));
    }
    bagGeo.computeVertexNormals();

    const bag = new THREE.Mesh(bagGeo, foilMat);
    bag.castShadow = true;
    group.add(bag);

    return group;
  }

  // Realistic Crumpled Paper with Handwritten Ruled Notebook Texture
  private static createRealisticCrumpledPaper(): THREE.Group {
    const group = new THREE.Group();
    group.position.y = 0.1;

    const paperMat = new THREE.MeshStandardMaterial({
      map: ProceduralTextures.getNotebookPaper(),
      roughness: 0.85,
      metalness: 0.0
    });

    // Irregular crumpled multifaceted icosahedron
    const paperGeo = new THREE.IcosahedronGeometry(0.16, 2);
    const pos = paperGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const p = new THREE.Vector3().fromBufferAttribute(pos, i);
      const noise = (Math.sin(p.x * 20) + Math.cos(p.y * 22) + Math.sin(p.z * 18)) * 0.035;
      p.multiplyScalar(1 + noise);
      pos.setXYZ(i, p.x, p.y, p.z);
    }
    paperGeo.computeVertexNormals();

    const paper = new THREE.Mesh(paperGeo, paperMat);
    paper.castShadow = true;
    group.add(paper);

    return group;
  }

  // Realistic Apple Core with Solid Flesh, Red Skin Caps, Seeds, Stem & Leaf
  private static createRealisticAppleCore(): THREE.Group {
    const group = new THREE.Group();
    // Rest naturally lying on ground on its side
    group.rotation.set(0.12, Math.random() * Math.PI, 1.55);
    group.position.y = 0.085;

    const redSkinMat = new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.35 });
    const innerFleshMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.75 });
    const seedMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.4 });
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x3e2723, roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.6, side: THREE.DoubleSide });

    // 1. Top Crown (Solid Lathe profile with red skin & dimple - completely closed, zero hollow holes)
    const topPts = [
      new THREE.Vector2(0.001, 0.15),
      new THREE.Vector2(0.04, 0.155),
      new THREE.Vector2(0.085, 0.145),
      new THREE.Vector2(0.095, 0.12),
      new THREE.Vector2(0.085, 0.09),
      new THREE.Vector2(0.055, 0.075),
      new THREE.Vector2(0.001, 0.075)
    ];
    const topGeo = new THREE.LatheGeometry(topPts, 16);
    const topCap = new THREE.Mesh(topGeo, redSkinMat);
    topCap.castShadow = true;
    group.add(topCap);

    // 2. Bottom Crown (Solid Lathe profile with red skin & calyx dimple)
    const botPts = [
      new THREE.Vector2(0.001, -0.075),
      new THREE.Vector2(0.055, -0.075),
      new THREE.Vector2(0.085, -0.09),
      new THREE.Vector2(0.092, -0.12),
      new THREE.Vector2(0.075, -0.145),
      new THREE.Vector2(0.03, -0.155),
      new THREE.Vector2(0.001, -0.15)
    ];
    const botGeo = new THREE.LatheGeometry(botPts, 16);
    const botCap = new THREE.Mesh(botGeo, redSkinMat);
    botCap.castShadow = true;
    group.add(botCap);

    // 3. Eaten center core flesh connecting seamlessly from y = -0.075 to +0.075
    const corePts = [
      new THREE.Vector2(0.001, 0.076),
      new THREE.Vector2(0.054, 0.076),
      new THREE.Vector2(0.042, 0.04),
      new THREE.Vector2(0.032, 0.0), // thinnest waist where apple was eaten
      new THREE.Vector2(0.042, -0.04),
      new THREE.Vector2(0.054, -0.076),
      new THREE.Vector2(0.001, -0.076)
    ];
    const coreGeo = new THREE.LatheGeometry(corePts, 16);
    const core = new THREE.Mesh(coreGeo, innerFleshMat);
    core.castShadow = true;
    group.add(core);

    // 4. Apple seeds nestled in the core cleft
    [-0.03, 0.03].forEach((sx, i) => {
      const seed = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.032, 6), seedMat);
      seed.rotation.set(0.2, 0, (i === 0 ? 0.35 : -0.35) * Math.PI);
      seed.position.set(sx, 0.005, 0.028);
      group.add(seed);
    });

    // 5. Curved stem emerging from the top dimple
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.11, 8), stemMat);
    stem.position.set(0.015, 0.20, 0);
    stem.rotation.set(0.1, 0, -0.25);
    group.add(stem);

    // 6. Cute small green apple leaf
    const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.045, 0.075), leafMat);
    leaf.position.set(0.035, 0.21, 0.01);
    leaf.rotation.set(0.4, 0.6, 0.2);
    group.add(leaf);

    return group;
  }

  // Realistic Indonesian Plastic Iced Tea Cup with Lid & Slanted Straw
  private static createRealisticPlasticCup(): THREE.Group {
    const group = new THREE.Group();
    group.rotation.set(0.1, Math.random() * Math.PI, 1.48); // resting tilted on ground
    group.position.y = 0.09;

    const clearPlasticMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.55,
      roughness: 0.15,
      metalness: 0.1
    });

    const teaLiquidMat = new THREE.MeshStandardMaterial({
      color: 0xb45309, // amber iced tea
      roughness: 0.3
    });

    const strawMat = new THREE.MeshStandardMaterial({
      color: 0xef4444, // red plastic straw
      roughness: 0.4
    });

    // Outer tapered clear cup
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.08, 0.32, 20, 1, true),
      clearPlasticMat
    );
    cup.castShadow = true;
    group.add(cup);

    // Flat bottom of cup
    const cupBottom = new THREE.Mesh(new THREE.CircleGeometry(0.08, 20), clearPlasticMat);
    cupBottom.rotateX(Math.PI / 2);
    cupBottom.position.y = -0.16;
    group.add(cupBottom);

    // Half-filled iced tea liquid
    const liquid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.078, 0.18, 16),
      teaLiquidMat
    );
    liquid.position.y = -0.06;
    group.add(liquid);

    // Translucent plastic heat-sealed cup lid
    const lid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.115, 0.115, 0.02, 20),
      clearPlasticMat
    );
    lid.position.y = 0.165;
    group.add(lid);

    // Angled drinking straw
    const straw = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, 0.01, 0.38, 8),
      strawMat
    );
    straw.position.set(0.02, 0.18, 0);
    straw.rotation.set(0.2, 0, 0.28);
    group.add(straw);

    return group;
  }

  // Helper: Curled 3D Leaf Mesh with natural organic silhouette & midrib fold
  private static createIndividualCurledLeaf(
    length: number,
    width: number,
    tintColor: number,
    curlFactor: number = 1.0,
    leafTex: THREE.CanvasTexture
  ): THREE.Mesh {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0); // petiole base
    // Left contour curving out and tapering gracefully to sharp apex
    shape.bezierCurveTo(-width * 0.65, length * 0.22, -width, length * 0.58, 0, length);
    // Right contour curving back down
    shape.bezierCurveTo(width, length * 0.58, width * 0.65, length * 0.22, 0, 0);

    const geo = new THREE.ShapeGeometry(shape, 14);

    // Natural 3D curling along midrib vein and tips
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const normY = Math.max(0, Math.min(1, y / length));

      // Deepening groove along midrib
      const midribFold = -Math.abs(x / width) * 0.035 * curlFactor;
      // Longitudinal natural arch
      const longitudinalArch = Math.sin(normY * Math.PI) * 0.04 * curlFactor;
      // Curled upward tip
      const tipCurl = Math.pow(normY, 2.5) * 0.045 * curlFactor;

      pos.setZ(i, midribFold + longitudinalArch + tipCurl);
    }
    geo.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
      map: leafTex,
      color: tintColor,
      roughness: 0.72,
      metalness: 0.04,
      side: THREE.DoubleSide
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  // Realistic Curled Autumn / Fallen Tropical Leaves Pile with Fallen Twig
  private static createRealisticAutumnLeaf(): THREE.Group {
    const group = new THREE.Group();
    group.position.y = 0.02;

    const leafTex = ProceduralTextures.getDryLeafTexture();
    const twigMat = this.materials.woodTrunk;

    // 1. Leaf 1: Large Main Golden Amber Leaf
    const leaf1 = this.createIndividualCurledLeaf(0.38, 0.16, 0xffd166, 1.1, leafTex);
    leaf1.rotateX(-Math.PI / 2);
    leaf1.rotation.z = 0.35;
    leaf1.position.set(-0.05, 0.015, 0.03);
    group.add(leaf1);

    // Leaf 1 Tiny Woody Stem (tangkai daun)
    const stem1 = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.007, 0.08, 6), twigMat);
    stem1.position.set(-0.06, 0.014, 0.08);
    stem1.rotation.set(0.12, 0, -0.42);
    group.add(stem1);

    // 2. Leaf 2: Secondary Broad Russet / Chestnut Leaf (overlapping diagonally)
    const leaf2 = this.createIndividualCurledLeaf(0.34, 0.14, 0xef4444, 0.95, leafTex);
    leaf2.rotateX(-Math.PI / 2);
    leaf2.rotation.z = -1.25;
    leaf2.position.set(0.08, 0.022, -0.04);
    group.add(leaf2);

    // Leaf 2 Stem
    const stem2 = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.006, 0.07, 6), twigMat);
    stem2.position.set(0.14, 0.02, -0.06);
    stem2.rotation.set(0.1, 0, 1.1);
    group.add(stem2);

    // 3. Leaf 3: Curled Golden Orange / Terracotta Leaf resting across
    const leaf3 = this.createIndividualCurledLeaf(0.30, 0.13, 0xf59e0b, 1.3, leafTex);
    leaf3.rotateX(-Math.PI / 2);
    leaf3.rotation.z = 2.15;
    leaf3.position.set(0.02, 0.035, 0.06);
    group.add(leaf3);

    // 4. Leaf 4: Smaller Crisp Dry Leaf Fragment
    const leaf4 = this.createIndividualCurledLeaf(0.24, 0.10, 0xd97706, 1.2, leafTex);
    leaf4.rotateX(-Math.PI / 2);
    leaf4.rotation.z = -2.6;
    leaf4.position.set(-0.11, 0.018, -0.05);
    group.add(leaf4);

    // 5. Realistic Fallen Twig / Small Branch (Ranting Kering)
    const twig = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.012, 0.36, 6),
      twigMat
    );
    twig.rotateZ(Math.PI / 3);
    twig.rotation.y = 0.55;
    twig.position.set(0.01, 0.028, 0.02);
    twig.castShadow = true;
    group.add(twig);

    // Small twig side branchlet
    const twigSide = new THREE.Mesh(
      new THREE.CylinderGeometry(0.005, 0.007, 0.11, 5),
      twigMat
    );
    twigSide.rotateZ(-Math.PI / 4);
    twigSide.position.set(0.06, 0.032, -0.02);
    group.add(twigSide);

    return group;
  }

  // =========================================================================
  // 4. REALISTIC PARK GAZEBO & BENCHES
  // =========================================================================
  public static createGazebo(x: number, z: number): { group: THREE.Group; obstacles: BoundingBox2D[] } {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    // Octagonal Raised Stone Deck
    const deck = new THREE.Mesh(
      new THREE.CylinderGeometry(4.2, 4.4, 0.4, 8),
      this.materials.foundationStone
    );
    deck.position.y = 0.2;
    deck.receiveShadow = true;
    group.add(deck);

    // Polished Wood Floor Planks inside Gazebo
    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(3.9, 3.9, 0.05, 8),
      this.materials.woodPlank
    );
    floor.position.y = 0.42;
    floor.receiveShadow = true;
    group.add(floor);

    // 8 Turned Timber Support Posts
    const radius = 3.6;
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const px = Math.cos(angle) * radius;
      const pz = Math.sin(angle) * radius;

      // Post
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 3.2, 0.28),
        this.materials.woodPlank
      );
      post.position.set(px, 1.8, pz);
      post.castShadow = true;
      group.add(post);

      // Decorative Cross Railings (skip entrance gap)
      if (i !== 0) {
        const nextAngle = ((i + 1) / 8) * Math.PI * 2;
        const nx = Math.cos(nextAngle) * radius;
        const nz = Math.sin(nextAngle) * radius;

        const mx = (px + nx) / 2;
        const mz = (pz + nz) / 2;
        const dist = Math.hypot(nx - px, nz - pz);
        const rot = Math.atan2(nx - px, nz - pz);

        const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, dist), this.materials.woodPlank);
        railTop.position.set(mx, 1.2, mz);
        railTop.rotateY(rot);
        const railBot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, dist), this.materials.woodPlank);
        railBot.position.set(mx, 0.55, mz);
        railBot.rotateY(rot);
        group.add(railTop, railBot);
      }
    }

    // 2-Tiered Shingle Hip Roof with Cupola & Spire
    const roof1 = new THREE.Mesh(
      new THREE.ConeGeometry(4.8, 2.4, 8),
      this.materials.roofTile
    );
    roof1.position.y = 4.4;
    roof1.castShadow = true;

    const roof2 = new THREE.Mesh(
      new THREE.ConeGeometry(2.4, 1.4, 8),
      this.materials.roofTile
    );
    roof2.position.y = 5.8;
    roof2.castShadow = true;

    // Golden Finial Spire
    const spire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.12, 0.8, 8),
      this.materials.brassGold
    );
    spire.position.y = 6.8;

    group.add(roof1, roof2, spire);

    const obstacles: BoundingBox2D[] = [{
      minX: x - 3.8,
      maxX: x + 3.8,
      minZ: z - 3.8,
      maxZ: z + 3.8
    }];

    return { group, obstacles };
  }

  // Realistic Park Bench with Contoured Cast-Iron Legs & Wood Planks
  public static createParkBench(data: BenchRepairData): { group: THREE.Group; obstacle: BoundingBox2D } {
    const group = new THREE.Group();
    group.name = `bench_${data.id}`;
    group.position.set(data.position[0], 0, data.position[2]);

    const model = new THREE.Group();
    model.name = 'benchModel';

    // Cast-iron side frames
    [-0.9, 0.9].forEach(bx => {
      const legFrame = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.85, 0.65),
        this.materials.foundationStone
      );
      legFrame.position.set(bx, 0.42, 0);
      legFrame.castShadow = true;
      model.add(legFrame);

      // Armrest curve
      const armrest = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.04, 0.55, 8),
        this.materials.foundationStone
      );
      armrest.rotateX(Math.PI / 2);
      armrest.position.set(bx, 0.68, 0.05);
      model.add(armrest);
    });

    // Teak Wood Slats (Seat & Backrest)
    for (let s = 0; s < 4; s++) {
      const seatSlat = new THREE.Mesh(
        new THREE.BoxGeometry(2.0, 0.05, 0.12),
        this.materials.woodPlank
      );
      seatSlat.position.set(0, 0.46, -0.18 + s * 0.14);
      seatSlat.castShadow = true;
      model.add(seatSlat);
    }

    for (let b = 0; b < 3; b++) {
      const backSlat = new THREE.Mesh(
        new THREE.BoxGeometry(2.0, 0.11, 0.04),
        this.materials.woodPlank
      );
      backSlat.position.set(0, 0.62 + b * 0.13, -0.26);
      backSlat.castShadow = true;
      model.add(backSlat);
    }

    // If broken/tilted bench needing repair
    if (!data.repaired) {
      model.rotation.z = -0.32;
      model.position.y = -0.05;
    }

    group.add(model);

    // Interaction Metadata
    group.userData = {
      interactable: !data.repaired,
      type: 'bench',
      id: data.id,
      title: data.name,
      prompt: 'Rapikan Bangku Taman Roboh'
    };

    model.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.userData = group.userData;
      }
    });

    const obstacle: BoundingBox2D = {
      minX: data.position[0] - 1.2,
      maxX: data.position[0] + 1.2,
      minZ: data.position[2] - 0.5,
      maxZ: data.position[2] + 0.5
    };

    return { group, obstacle };
  }

  // =========================================================================
  // 5. WASTE BINS, FLOWERBEDS & TREES
  // =========================================================================
  public static createWasteBin(data: WasteBinData): THREE.Group {
    const group = new THREE.Group();
    group.name = `bin_${data.id}`;
    group.position.set(data.position[0], 0, data.position[2]);
    group.rotation.y = data.rotation;

    let binMat = this.materials.binOrganik;
    let hexColor = '#22c55e';
    if (data.category === 'plastik') {
      binMat = this.materials.binPlastik;
      hexColor = '#eab308';
    } else if (data.category === 'kertas') {
      binMat = this.materials.binKertas;
      hexColor = '#3b82f6';
    } else if (data.category === 'anorganik') {
      binMat = this.materials.binAnorganik;
      hexColor = '#64748b';
    }

    // Bin Body (tapered modern design)
    const binBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.32, 0.95, 16),
      binMat
    );
    binBody.position.y = 0.48;
    binBody.castShadow = true;
    group.add(binBody);

    // Movable Bin Lid (Animates on deposit)
    const lidGroup = new THREE.Group();
    lidGroup.name = 'binLid';
    lidGroup.position.y = 0.98;

    const lidTop = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.12, 16), binMat);
    const lidHole = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 16), this.materials.foundationStone);
    const lidRim = new THREE.Mesh(new THREE.TorusGeometry(0.405, 0.02, 8, 20), this.materials.metalAluminum);
    lidRim.rotateX(Math.PI / 2);
    lidRim.position.y = 0.04;
    lidGroup.add(lidTop, lidHole, lidRim);
    group.add(lidGroup);

    // Foot pedal mechanism at bottom front
    const pedal = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.12), this.materials.metalAluminum);
    pedal.position.set(0, 0.04, 0.36);
    group.add(pedal);

    // Bin Label Signboard with crisp texture
    const signTex = ProceduralTextures.getBinSign(data.name, data.category, hexColor);
    const signMat = new THREE.MeshStandardMaterial({
      map: signTex,
      roughness: 0.4
    });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.02), signMat);
    sign.position.set(0, 0.58, 0.35);
    group.add(sign);

    // Contact shadow decal on ground
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.42, 16),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35 })
    );
    shadow.rotateX(-Math.PI / 2);
    shadow.position.y = 0.005;
    group.add(shadow);

    group.userData = {
      interactable: true,
      type: 'bin',
      id: data.id,
      category: data.category,
      title: `Tong Sampah ${data.name}`,
      details: { category: data.category },
      prompt: `Masukkan Sampah ke Tong ${data.name}`
    };

    // Propagate interactable metadata to child meshes for immediate raycasting
    [binBody, lidTop, sign].forEach(child => {
      child.userData = group.userData;
    });

    return group;
  }

  // Botanical Flower Model Generator (Real petals, leaves, stems, discs - No meatballs!)
  public static createBotanicalFlower(
    flowerType: 'sunflower' | 'rose' | 'jasmine' | 'orchid',
    watered: boolean,
    scale: number = 1.0
  ): THREE.Group {
    const group = new THREE.Group();
    group.scale.set(scale, scale, scale);

    const foliageMat = this.materials.foliage1;
    const stemHeight = watered ? 0.46 : 0.26;

    // 1. Natural green stem
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.02, stemHeight, 8),
      foliageMat
    );
    stem.position.y = stemHeight / 2;
    if (!watered) {
      stem.rotation.z = 0.22;
      stem.rotation.x = 0.12;
    }
    group.add(stem);

    // 2. Broad botanical leaves along stem
    const leafMat = this.materials.foliage2;
    [-1, 1].forEach((side, idx) => {
      const leafGeo = new THREE.ConeGeometry(0.065, 0.18, 5);
      leafGeo.rotateX(Math.PI / 2);
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.scale.set(1.4, 0.18, 1.0);
      leaf.position.set(side * 0.05, stemHeight * (0.32 + idx * 0.28), 0);
      leaf.rotation.z = side * (watered ? 0.65 : 1.15); // droops downward if dry
      group.add(leaf);
    });

    // 3. Blossom Head Group
    const headGroup = new THREE.Group();
    if (!watered) {
      headGroup.position.set(0.04, stemHeight - 0.02, 0.03);
      headGroup.rotation.x = 0.62; // drooping head when withered
      headGroup.rotation.z = 0.25;
    } else {
      headGroup.position.set(0, stemHeight, 0);
      headGroup.rotation.x = -0.18; // faces upward towards the sun
    }

    if (flowerType === 'sunflower') {
      // 🌻 SUNFLOWER (Bunga Matahari)
      // Dark textured center seed disc
      const discMat = new THREE.MeshStandardMaterial({
        color: watered ? 0x3d1a04 : 0x713f12,
        roughness: 0.85
      });
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.022, 16), discMat);
      disc.rotateX(Math.PI / 2);
      headGroup.add(disc);

      // Ring of 12 radiating golden petals
      const petalColor = watered ? 0xfacc15 : 0xb45309;
      const petalMat = new THREE.MeshStandardMaterial({
        color: petalColor,
        roughness: 0.4
      });

      for (let p = 0; p < 12; p++) {
        const pAngle = (p / 12) * Math.PI * 2;
        const petal = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.006, 0.12), petalMat);
        petal.position.set(Math.cos(pAngle) * 0.11, Math.sin(pAngle) * 0.11, 0);
        petal.rotation.z = pAngle - Math.PI / 2;
        if (!watered) {
          petal.rotation.x = 0.52; // drooping backward
        }
        headGroup.add(petal);
      }
    } else if (flowerType === 'rose') {
      // 🌹 RED ROSE (Bunga Mawar Merah)
      const petalColor = watered ? 0xdc2626 : 0x7f1d1d;
      const roseMat = new THREE.MeshStandardMaterial({
        color: petalColor,
        roughness: 0.4
      });

      // Outer cup petals (6 petals)
      for (let p = 0; p < 6; p++) {
        const pAngle = (p / 6) * Math.PI * 2;
        const petal = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.12, 5, 1, true), roseMat);
        petal.position.set(Math.cos(pAngle) * 0.05, Math.sin(pAngle) * 0.05, 0.02);
        petal.rotation.z = pAngle;
        petal.rotation.x = watered ? 0.35 : 0.85;
        headGroup.add(petal);
      }

      // Inner spiral bud center
      const bud = new THREE.Mesh(new THREE.SphereGeometry(watered ? 0.065 : 0.045, 8, 8), roseMat);
      bud.scale.set(1, 1, 1.4);
      headGroup.add(bud);

      // Green star calyx
      const calyx = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.04, 5), foliageMat);
      calyx.position.z = -0.04;
      headGroup.add(calyx);
    } else if (flowerType === 'jasmine') {
      // 🤍 JASMINE (Bunga Melati Putih)
      const jasMat = new THREE.MeshStandardMaterial({
        color: watered ? 0xffffff : 0xd6d3d1,
        roughness: 0.3
      });

      // 5 delicate white star petals
      for (let p = 0; p < 5; p++) {
        const pAngle = (p / 5) * Math.PI * 2;
        const petal = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.005, 0.095), jasMat);
        petal.position.set(Math.cos(pAngle) * 0.07, Math.sin(pAngle) * 0.07, 0);
        petal.rotation.z = pAngle - Math.PI / 2;
        if (!watered) petal.rotation.x = 0.58;
        headGroup.add(petal);
      }

      // Yellow center stamen
      const stamen = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015, 0.015, 0.03, 8),
        new THREE.MeshStandardMaterial({ color: 0xfde047 })
      );
      stamen.rotateX(Math.PI / 2);
      headGroup.add(stamen);
    } else {
      // 🪻 PURPLE ORCHID (Bunga Anggrek Ungu)
      const orchMat = new THREE.MeshStandardMaterial({
        color: watered ? 0xa855f7 : 0x6b21a8,
        roughness: 0.35
      });
      const lipMat = new THREE.MeshStandardMaterial({
        color: watered ? 0x7e22ce : 0x581c87,
        roughness: 0.3
      });

      // 3 outer sepals
      for (let p = 0; p < 3; p++) {
        const pAngle = (p / 3) * Math.PI * 2 - Math.PI / 2;
        const sepal = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.004, 0.09), orchMat);
        sepal.position.set(Math.cos(pAngle) * 0.07, Math.sin(pAngle) * 0.07, 0);
        sepal.rotation.z = pAngle - Math.PI / 2;
        headGroup.add(sepal);
      }

      // 2 broad side petals
      [-1, 1].forEach(side => {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.005, 0.082), orchMat);
        wing.position.set(side * 0.07, 0.02, 0.01);
        wing.rotation.z = side * 0.5;
        headGroup.add(wing);
      });

      // Labellum lip
      const lip = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.08, 5), lipMat);
      lip.position.set(0, -0.06, 0.02);
      lip.rotation.x = 0.4;
      headGroup.add(lip);
    }

    group.add(headGroup);
    return group;
  }

  // Enhanced Botanical Flowerbed with faceted stone wall, botanical sign, and realistic petal flowers
  public static createFlowerBed(data: PlantData): THREE.Group {
    const group = new THREE.Group();
    group.name = `plant_${data.id}`;
    group.position.set(data.position[0], 0, data.position[2]);

    const stoneMat = this.materials.foundationStone;
    const rimMat = this.materials.curb;

    // 1. Faceted Stone Retaining Wall
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.48, 0.36, 16, 1, false), stoneMat);
    wall.position.y = 0.18;
    wall.castShadow = true;
    wall.receiveShadow = true;
    group.add(wall);

    // Beveled stone rim coping
    const coping = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.08, 16, 1, false), rimMat);
    coping.position.y = 0.38;
    coping.castShadow = true;
    group.add(coping);

    // 2. Planting Soil Bed
    const soilMat = data.watered ? this.materials.soilMoist : this.materials.soilDry;
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.36, 0.05, 16), soilMat);
    soil.name = 'plantSoil';
    soil.position.y = 0.35;
    soil.receiveShadow = true;
    group.add(soil);

    // 3. Wooden Botanical Garden Stake Sign
    const signStake = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.55, 6), this.materials.woodTrim);
    signStake.position.set(0, 0.48, 1.15);
    const signPlate = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.22, 0.04), this.materials.woodPlank);
    signPlate.position.set(0, 0.72, 1.15);
    signPlate.rotation.x = -0.3; // angled for visitor readability
    group.add(signStake, signPlate);

    // 4. Identify botanical flower type
    let flowerType: 'sunflower' | 'rose' | 'jasmine' | 'orchid' = 'sunflower';
    const nameLower = data.name.toLowerCase();
    if (data.id.includes('1') || nameLower.includes('melati')) {
      flowerType = 'jasmine';
    } else if (data.id.includes('2') || nameLower.includes('mawar')) {
      flowerType = 'rose';
    } else if (data.id.includes('3') || nameLower.includes('matahari')) {
      flowerType = 'sunflower';
    } else if (data.id.includes('4') || nameLower.includes('anggrek')) {
      flowerType = 'orchid';
    }

    // 5. Populate Organic Botanical Flowers
    const flowersGroup = new THREE.Group();
    flowersGroup.name = 'flowersGroup';

    const flowerOffsets = [
      [0, 0, 1.1],
      [-0.45, -0.4, 0.95],
      [0.45, -0.35, 1.0],
      [-0.55, 0.3, 0.9],
      [0.55, 0.35, 0.95],
      [-0.15, 0.65, 0.85],
      [0.2, -0.65, 0.9],
      [-0.7, -0.1, 0.85]
    ];

    flowerOffsets.forEach(([fx, fz, sc]) => {
      const flower = this.createBotanicalFlower(flowerType, data.watered, sc);
      flower.position.set(fx, 0.36, fz);
      flower.rotation.y = Math.random() * Math.PI * 2;
      flowersGroup.add(flower);
    });

    group.add(flowersGroup);

    group.userData = {
      interactable: !data.watered,
      type: 'plant',
      id: data.id,
      title: data.name,
      details: { plantData: data, flowerType },
      prompt: `Siram ${data.name}`
    };

    [wall, coping, soil, signPlate].forEach((mesh) => {
      mesh.userData = group.userData;
    });

    return group;
  }

  // Smoothly transform flower bed to radiant full bloom
  public static bloomFlowerBed(plantGroup: THREE.Group, data?: PlantData) {
    // 1. Update soil to rich moist loam
    const soil = plantGroup.getObjectByName('plantSoil') as THREE.Mesh;
    if (soil) {
      soil.material = this.materials.soilMoist;
    }

    // 2. Determine flower type
    let flowerType: 'sunflower' | 'rose' | 'jasmine' | 'orchid' = 'sunflower';
    const id = data?.id || '';
    const name = data?.name?.toLowerCase() || '';
    if (id.includes('1') || name.includes('melati')) flowerType = 'jasmine';
    else if (id.includes('2') || name.includes('mawar')) flowerType = 'rose';
    else if (id.includes('3') || name.includes('matahari')) flowerType = 'sunflower';
    else if (id.includes('4') || name.includes('anggrek')) flowerType = 'orchid';

    // 3. Replace flowers with fully blooming fresh flowers
    const oldFlowers = plantGroup.getObjectByName('flowersGroup');
    if (oldFlowers) {
      plantGroup.remove(oldFlowers);
    }

    const flowersGroup = new THREE.Group();
    flowersGroup.name = 'flowersGroup';

    const flowerOffsets = [
      [0, 0, 1.15],
      [-0.45, -0.4, 1.05],
      [0.45, -0.35, 1.1],
      [-0.55, 0.3, 1.0],
      [0.55, 0.35, 1.05],
      [-0.15, 0.65, 0.95],
      [0.2, -0.65, 1.0],
      [-0.7, -0.1, 0.95]
    ];

    flowerOffsets.forEach(([fx, fz, sc]) => {
      const flower = this.createBotanicalFlower(flowerType, true, sc);
      flower.position.set(fx, 0.36, fz);
      flower.rotation.y = Math.random() * Math.PI * 2;
      flowersGroup.add(flower);
    });

    plantGroup.add(flowersGroup);

    if (plantGroup.userData) {
      plantGroup.userData.interactable = false;
    }
  }

  public static createWateringCan(x: number, y: number, z: number): THREE.Group {
    const can = new THREE.Group();
    can.name = 'watering_can_prop';
    can.position.set(x, y + 0.2, z);

    const mat = new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.6, roughness: 0.3 });

    // Can body
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.38, 16), mat);
    body.castShadow = true;
    can.add(body);

    // Spout
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.42, 12), mat);
    spout.rotateZ(Math.PI / 3);
    spout.position.set(0.24, 0.1, 0);
    can.add(spout);

    // Rose head (sprinkler)
    const sprinkler = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.06, 12), this.materials.brassGold);
    sprinkler.rotateZ(Math.PI / 3);
    sprinkler.position.set(0.42, 0.2, 0);
    can.add(sprinkler);

    // Handle
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.025, 8, 16, Math.PI), mat);
    handle.position.set(-0.08, 0.18, 0);
    can.add(handle);

    can.userData = {
      interactable: true,
      type: 'watering_can',
      title: 'Penyiram Tanaman (Watering Can)',
      prompt: 'Ambil Penyiram Tanaman'
    };

    [body, spout, sprinkler, handle].forEach((mesh) => {
      mesh.userData = can.userData;
    });

    return can;
  }

  public static createTree(x: number, z: number, scale: number = 1): THREE.Group {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    // Realistic tapered trunk with root flares
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24 * scale, 0.48 * scale, 3.4 * scale, 12),
      this.materials.woodTrunk
    );
    trunk.position.y = (3.4 * scale) / 2;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    group.add(trunk);

    // 4 Organic root flares anchoring the base
    for (let r = 0; r < 4; r++) {
      const angle = (r * Math.PI) / 2 + 0.3;
      const root = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08 * scale, 0.22 * scale, 0.8 * scale, 6),
        this.materials.woodTrunk
      );
      root.position.set(
        Math.cos(angle) * 0.42 * scale,
        0.28 * scale,
        Math.sin(angle) * 0.42 * scale
      );
      root.rotation.x = Math.sin(angle) * 0.45;
      root.rotation.z = -Math.cos(angle) * 0.45;
      root.castShadow = true;
      group.add(root);
    }

    // Branch forks
    const branch1 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12 * scale, 0.18 * scale, 1.4 * scale, 6),
      this.materials.woodTrunk
    );
    branch1.position.set(0.35 * scale, 2.7 * scale, 0.2 * scale);
    branch1.rotation.z = -0.55;
    branch1.castShadow = true;

    const branch2 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11 * scale, 0.17 * scale, 1.3 * scale, 6),
      this.materials.woodTrunk
    );
    branch2.position.set(-0.32 * scale, 2.8 * scale, -0.2 * scale);
    branch2.rotation.z = 0.52;
    branch2.castShadow = true;
    group.add(branch1, branch2);

    // 4 Staggered multi-shaded lush foliage clusters
    const folMat1 = this.materials.foliage1;
    const folMat2 = this.materials.foliage2;

    const clusters = [
      { x: 0, y: 3.4, z: 0, r: 1.7, mat: folMat1 },
      { x: 0.55, y: 4.3, z: 0.3, r: 1.45, mat: folMat2 },
      { x: -0.5, y: 4.5, z: -0.3, r: 1.35, mat: folMat1 },
      { x: 0, y: 5.6, z: 0, r: 1.15, mat: folMat2 }
    ];

    clusters.forEach(c => {
      const foliage = new THREE.Mesh(
        new THREE.DodecahedronGeometry(c.r * scale, 1),
        c.mat
      );
      foliage.position.set(c.x * scale, c.y * scale, c.z * scale);
      foliage.rotation.set(c.x * 0.5, c.y * 0.4, c.z * 0.3);
      foliage.castShadow = true;
      group.add(foliage);
    });

    return group;
  }

  public static createBush(x: number, z: number, scale: number = 1): THREE.Mesh {
    const bush = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.85 * scale, 1),
      this.materials.foliage2
    );
    bush.position.set(x, 0.65 * scale, z);
    bush.castShadow = true;
    return bush;
  }

  // Classical Heritage Lamp Post with warm glowing lantern
  public static createClassicLampPost(x: number, z: number): THREE.Group {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    // Cast-iron base pedestal
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.38, 0.6, 8),
      this.materials.foundationStone
    );
    base.position.y = 0.3;
    base.castShadow = true;
    group.add(base);

    // Fluted post column
    const column = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.12, 3.2, 10),
      this.materials.foundationStone
    );
    column.position.y = 2.2;
    column.castShadow = true;
    group.add(column);

    // Capital & decorative lantern bracket
    const capital = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.1, 0.2, 8),
      this.materials.foundationStone
    );
    capital.position.y = 3.9;
    group.add(capital);

    // Glass vintage hexagonal lantern
    const lanternFrame = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.18, 0.48, 6),
      this.materials.foundationStone
    );
    lanternFrame.position.y = 4.24;
    group.add(lanternFrame);

    // Warm luminous core bulb
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), bulbMat);
    bulb.position.y = 4.22;
    group.add(bulb);

    // Lantern roof cap
    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(0.32, 0.24, 6),
      this.materials.brassGold
    );
    cap.position.y = 4.6;
    group.add(cap);

    return group;
  }

  // Grand Entrance Gateway to Taman Kota Ceria
  public static createParkArchGate(x: number, z: number): THREE.Group {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const pillarMat = this.materials.foundationStone;
    const trimMat = this.materials.pillarWhite;
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, metalness: 0.8 });
    const goldMat = this.materials.brassGold;

    // Two monumental entrance pillars at X = -5.8 and X = 5.8
    [-5.8, 5.8].forEach(px => {
      const pillarGroup = new THREE.Group();
      pillarGroup.position.set(px, 0, 0);

      // Granite Plinth Base
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.6, 1.6), pillarMat);
      base.position.y = 0.3;
      base.castShadow = true;
      pillarGroup.add(base);

      // Main Pillar Column
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(1.2, 4.4, 1.2), pillarMat);
      shaft.position.y = 2.8;
      shaft.castShadow = true;
      pillarGroup.add(shaft);

      // Capital Crown
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.4, 1.5), trimMat);
      cap.position.y = 5.2;
      cap.castShadow = true;
      pillarGroup.add(cap);

      // Sphere Finial with warm lantern
      const globe = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.4, roughness: 0.2 })
      );
      globe.position.y = 5.75;
      pillarGroup.add(globe);

      // Base Flower Planter
      const planter = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.4, 1.4), trimMat);
      planter.position.y = 0.2;
      pillarGroup.add(planter);

      const bush = this.createBush(0, 0, 0.7);
      bush.position.y = 0.5;
      pillarGroup.add(bush);

      group.add(pillarGroup);
    });

    // Grand Archway Overhead Truss
    const archBeam = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.35, 0.6), ironMat);
    archBeam.position.set(0, 5.2, 0);
    archBeam.castShadow = true;
    group.add(archBeam);

    const archBeamTop = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.25, 0.5), ironMat);
    archBeamTop.position.set(0, 6.9, 0);
    group.add(archBeamTop);

    // Decorative wrought iron scrolls
    for (let bx = -4.5; bx <= 4.5; bx += 1.5) {
      const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.5, 8), ironMat);
      brace.position.set(bx, 6.05, 0);
      group.add(brace);
    }

    // Grand Banner "🌿 TAMAN KOTA CERIA 🌺"
    const bannerTex = ProceduralTextures.getParkArchBanner();
    const bannerMat = new THREE.MeshStandardMaterial({
      map: bannerTex,
      roughness: 0.4,
      metalness: 0.1
    });
    const banner = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.9, 0.12), bannerMat);
    banner.position.set(0, 6.05, 0);
    banner.castShadow = true;
    group.add(banner);

    // Welcoming Wrought-Iron Open Gate Doors (swung open towards park +Z)
    [-4.8, 4.8].forEach(gx => {
      const isLeft = gx < 0;
      const doorGroup = new THREE.Group();
      doorGroup.position.set(gx, 0, 0);
      doorGroup.rotation.y = isLeft ? 1.1 : -1.1; // swung open into park

      // Outer gate frame
      const frame = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.2, 0.08), ironMat);
      frame.position.set(isLeft ? 1.8 : -1.8, 1.6, 0);
      frame.castShadow = true;
      doorGroup.add(frame);

      // Gold spearhead finials
      for (let sx = 0.4; sx <= 3.2; sx += 0.5) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 6), goldMat);
        spike.position.set(isLeft ? sx : -sx, 3.35, 0);
        doorGroup.add(spike);
      }

      group.add(doorGroup);
    });

    return group;
  }

  // Tiered Park Water Fountain with shimmering water pool
  public static createTieredParkFountain(x: number, z: number): THREE.Group {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const stoneMat = this.materials.foundationStone;
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.1,
      metalness: 0.2,
      transparent: true,
      opacity: 0.82
    });

    // 1. Outer Pool Basin Rim
    const outerRim = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.3, 0.55, 24), stoneMat);
    outerRim.position.y = 0.275;
    outerRim.castShadow = true;
    group.add(outerRim);

    // 2. Pool Water Surface
    const water = new THREE.Mesh(new THREE.CylinderGeometry(2.95, 2.95, 0.05, 24), waterMat);
    water.position.y = 0.45;
    group.add(water);

    // 3. Central Tier 1 Pedestal & Bowl
    const ped1 = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.7, 1.1, 16), stoneMat);
    ped1.position.y = 0.85;
    ped1.castShadow = true;
    group.add(ped1);

    const bowl1 = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 0.9, 0.35, 20), stoneMat);
    bowl1.position.y = 1.45;
    bowl1.castShadow = true;
    group.add(bowl1);

    const waterBowl1 = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.04, 20), waterMat);
    waterBowl1.position.y = 1.55;
    group.add(waterBowl1);

    // 4. Central Tier 2 Pedestal & Spout
    const ped2 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 0.9, 12), stoneMat);
    ped2.position.y = 1.95;
    ped2.castShadow = true;
    group.add(ped2);

    const bowl2 = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.45, 0.25, 16), stoneMat);
    bowl2.position.y = 2.45;
    group.add(bowl2);

    // 5. Water Spray Dome (crystalline spray)
    const sprayGeo = new THREE.ConeGeometry(0.5, 0.9, 12);
    const sprayMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      roughness: 0.1,
      metalness: 0.1,
      transparent: true,
      opacity: 0.75
    });
    const spray = new THREE.Mesh(sprayGeo, sprayMat);
    spray.position.y = 2.95;
    group.add(spray);

    return group;
  }

  // Directional Street Signpost
  public static createStreetSignpost(x: number, z: number, rotationY: number = 0): THREE.Group {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rotationY;

    const metalMat = this.materials.metalAluminum;
    // Pole
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.4, 12), metalMat);
    pole.position.y = 1.7;
    pole.castShadow = true;
    group.add(pole);

    // Base collar
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.3, 12), metalMat);
    base.position.y = 0.15;
    group.add(base);

    // Street Sign Board
    const signTex = ProceduralTextures.getStreetSign();
    const signMat = new THREE.MeshStandardMaterial({
      map: signTex,
      roughness: 0.35,
      metalness: 0.1
    });
    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.8, 0.04), signMat);
    signBoard.position.set(0, 2.7, 0.04);
    signBoard.castShadow = true;
    group.add(signBoard);

    return group;
  }

  // City Automobile parked on street curb
  public static createParkedCar(x: number, z: number, rotationY: number = 0, colorHex: number = 0xef4444): THREE.Group {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rotationY;

    const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.3, metalness: 0.5 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1, metalness: 0.8 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
    const rimMat = this.materials.metalAluminum;

    // Lower Chassis
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.65, 4.0), bodyMat);
    chassis.position.y = 0.55;
    chassis.castShadow = true;
    group.add(chassis);

    // Cabin / Roof
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.6, 2.2), glassMat);
    cabin.position.set(0, 1.15, -0.2);
    cabin.castShadow = true;
    group.add(cabin);

    // Roof panel
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.06, 2.1), bodyMat);
    roof.position.set(0, 1.48, -0.2);
    group.add(roof);

    // Headlights (front +Z)
    const headMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    [-0.65, 0.65].forEach(hx => {
      const hLight = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.15, 0.05), headMat);
      hLight.position.set(hx, 0.58, 2.01);
      group.add(hLight);
    });

    // Taillights (rear -Z)
    const tailMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
    [-0.65, 0.65].forEach(tx => {
      const tLight = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.15, 0.05), tailMat);
      tLight.position.set(tx, 0.58, -2.01);
      group.add(tLight);
    });

    // 4 Wheels
    [[-0.95, 1.1], [0.95, 1.1], [-0.95, -1.1], [0.95, -1.1]].forEach(([wx, wz]) => {
      const wheelGroup = new THREE.Group();
      wheelGroup.position.set(wx, 0.32, wz);

      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 14), tireMat);
      tire.rotateZ(Math.PI / 2);
      tire.castShadow = true;
      wheelGroup.add(tire);

      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.24, 10), rimMat);
      rim.rotateZ(Math.PI / 2);
      wheelGroup.add(rim);

      group.add(wheelGroup);
    });

    return group;
  }

  // Modern Urban Bus Stop Shelter
  public static createBusStopShelter(x: number, z: number, rotationY: number = 0): THREE.Group {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rotationY;

    const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.3 });
    const glassMat = this.materials.clearPlastic;
    const woodMat = this.materials.woodPlank;

    // 4 Vertical Steel Columns
    [[-1.8, -0.6], [1.8, -0.6], [-1.8, 0.6], [1.8, 0.6]].forEach(([cx, cz]) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.8, 8), frameMat);
      col.position.set(cx, 1.4, cz);
      col.castShadow = true;
      group.add(col);
    });

    // Canopy Roof
    const roof = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.1, 1.8), glassMat);
    roof.position.set(0, 2.82, 0);
    group.add(roof);

    // Glass Back Panel
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.2, 0.05), glassMat);
    backWall.position.set(0, 1.4, -0.6);
    group.add(backWall);

    // Wooden Bench inside shelter
    const bench = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.45), woodMat);
    bench.position.set(0, 0.5, -0.3);
    bench.castShadow = true;
    group.add(bench);

    const leg1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.4), frameMat);
    leg1.position.set(-1.0, 0.25, -0.3);
    const leg2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.4), frameMat);
    leg2.position.set(1.0, 0.25, -0.3);
    group.add(leg1, leg2);

    return group;
  }

  // Sidewalk Flower Planter Box
  public static createSidewalkPlanterBox(x: number, z: number): THREE.Group {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const stoneMat = this.materials.foundationStone;
    const box = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.45, 0.7), stoneMat);
    box.position.y = 0.225;
    box.castShadow = true;
    group.add(box);

    const soil = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.05, 0.55), this.materials.soilMoist);
    soil.position.y = 0.43;
    group.add(soil);

    // Colorful blooming flowers inside planter
    const flowerColors = [0xef4444, 0xf59e0b, 0xa855f7, 0xec4899, 0x3b82f6];
    for (let i = 0; i < 6; i++) {
      const fx = -0.8 + i * 0.32;
      const fMat = new THREE.MeshStandardMaterial({ color: flowerColors[i % flowerColors.length], roughness: 0.5 });
      const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 6), fMat);
      bloom.position.set(fx, 0.62, (i % 2 === 0 ? 0.08 : -0.08));
      bloom.castShadow = true;
      group.add(bloom);

      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), this.materials.foliage1);
      leaf.scale.set(1, 0.6, 1);
      leaf.position.set(fx, 0.52, 0);
      group.add(leaf);
    }

    return group;
  }

  // Pedestrian Guard Railing along road curb
  public static createPedestrianGuardRail(x: number, z: number, length: number = 4.0): THREE.Group {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const railMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.4, metalness: 0.6 });
    const numPosts = Math.max(2, Math.round(length / 1.5) + 1);
    const spacing = length / (numPosts - 1);

    for (let i = 0; i < numPosts; i++) {
      const pz = -length / 2 + i * spacing;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.95, 8), railMat);
      post.position.set(0, 0.475, pz);
      post.castShadow = true;
      group.add(post);
    }

    // Top and mid rails
    const topRail = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, length, 8), railMat);
    topRail.rotateX(Math.PI / 2);
    topRail.position.y = 0.92;
    group.add(topRail);

    const midRail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, length, 8), railMat);
    midRail.rotateX(Math.PI / 2);
    midRail.position.y = 0.52;
    group.add(midRail);

    return group;
  }

  // =========================================================================
  // SCHOOL YARD & SURROUNDING SCENERY BUILDERS
  // =========================================================================

  // 1. School Multi-Sport & Ceremony Court (Lapangan Upacara & Olahraga)
  public static createSchoolSportsCourt(x: number, z: number): THREE.Group {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const courtWidth = 20;
    const courtLength = 13;

    // Green Court Floor (Turquoise/Emerald sports coating)
    const courtMat = new THREE.MeshStandardMaterial({
      color: 0x0d9488,
      roughness: 0.65,
      metalness: 0.05
    });
    const courtFloor = new THREE.Mesh(new THREE.PlaneGeometry(courtWidth, courtLength), courtMat);
    courtFloor.rotateX(-Math.PI / 2);
    courtFloor.position.y = 0.012;
    courtFloor.receiveShadow = true;
    group.add(courtFloor);

    // White Crisp Court Markings
    const lineMat = this.materials.roadStripe;
    const lineWidth = 0.12;

    // Perimeter boundary lines
    const topBorder = new THREE.Mesh(new THREE.PlaneGeometry(courtWidth, lineWidth), lineMat);
    topBorder.rotateX(-Math.PI / 2);
    topBorder.position.set(0, 0.015, -courtLength / 2);
    const btmBorder = new THREE.Mesh(new THREE.PlaneGeometry(courtWidth, lineWidth), lineMat);
    btmBorder.rotateX(-Math.PI / 2);
    btmBorder.position.set(0, 0.015, courtLength / 2);
    const leftBorder = new THREE.Mesh(new THREE.PlaneGeometry(lineWidth, courtLength), lineMat);
    leftBorder.rotateX(-Math.PI / 2);
    leftBorder.position.set(-courtWidth / 2, 0.015, 0);
    const rightBorder = new THREE.Mesh(new THREE.PlaneGeometry(lineWidth, courtLength), lineMat);
    rightBorder.rotateX(-Math.PI / 2);
    rightBorder.position.set(courtWidth / 2, 0.015, 0);

    // Center dividing line
    const centerLine = new THREE.Mesh(new THREE.PlaneGeometry(lineWidth, courtLength), lineMat);
    centerLine.rotateX(-Math.PI / 2);
    centerLine.position.set(0, 0.015, 0);

    // Center circle
    const circleGeo = new THREE.RingGeometry(2.1, 2.22, 32);
    circleGeo.rotateX(-Math.PI / 2);
    const centerCircle = new THREE.Mesh(circleGeo, lineMat);
    centerCircle.position.set(0, 0.015, 0);

    group.add(topBorder, btmBorder, leftBorder, rightBorder, centerLine, centerCircle);

    // Key areas (Three-second lanes) & Free Throw semi-circles
    const keyWidth = 4.2;
    const keyDepth = 3.6;

    // East Key & Free Throw Circle
    const eastKeyLineT = new THREE.Mesh(new THREE.PlaneGeometry(keyWidth, lineWidth), lineMat);
    eastKeyLineT.rotateX(-Math.PI / 2);
    eastKeyLineT.position.set(courtWidth / 2 - keyWidth / 2, 0.015, -keyDepth / 2);
    const eastKeyLineB = new THREE.Mesh(new THREE.PlaneGeometry(keyWidth, lineWidth), lineMat);
    eastKeyLineB.rotateX(-Math.PI / 2);
    eastKeyLineB.position.set(courtWidth / 2 - keyWidth / 2, 0.015, keyDepth / 2);
    const eastFtLine = new THREE.Mesh(new THREE.PlaneGeometry(lineWidth, keyDepth), lineMat);
    eastFtLine.rotateX(-Math.PI / 2);
    eastFtLine.position.set(courtWidth / 2 - keyWidth, 0.015, 0);

    const ftSemiGeoE = new THREE.RingGeometry(1.74, 1.86, 24, 1, 0.5 * Math.PI, Math.PI);
    ftSemiGeoE.rotateX(-Math.PI / 2);
    const eastFtSemi = new THREE.Mesh(ftSemiGeoE, lineMat);
    eastFtSemi.position.set(courtWidth / 2 - keyWidth, 0.015, 0);

    // West Key & Free Throw Circle
    const westKeyLineT = new THREE.Mesh(new THREE.PlaneGeometry(keyWidth, lineWidth), lineMat);
    westKeyLineT.rotateX(-Math.PI / 2);
    westKeyLineT.position.set(-courtWidth / 2 + keyWidth / 2, 0.015, -keyDepth / 2);
    const westKeyLineB = new THREE.Mesh(new THREE.PlaneGeometry(keyWidth, lineWidth), lineMat);
    westKeyLineB.rotateX(-Math.PI / 2);
    westKeyLineB.position.set(-courtWidth / 2 + keyWidth / 2, 0.015, keyDepth / 2);
    const westFtLine = new THREE.Mesh(new THREE.PlaneGeometry(lineWidth, keyDepth), lineMat);
    westFtLine.rotateX(-Math.PI / 2);
    westFtLine.position.set(-courtWidth / 2 + keyWidth, 0.015, 0);

    const ftSemiGeoW = new THREE.RingGeometry(1.74, 1.86, 24, 1, -0.5 * Math.PI, Math.PI);
    ftSemiGeoW.rotateX(-Math.PI / 2);
    const westFtSemi = new THREE.Mesh(ftSemiGeoW, lineMat);
    westFtSemi.position.set(-courtWidth / 2 + keyWidth, 0.015, 0);

    group.add(
      eastKeyLineT, eastKeyLineB, eastFtLine, eastFtSemi,
      westKeyLineT, westKeyLineB, westFtLine, westFtSemi
    );

    // High-Fidelity Basketball Goal Systems at East & West ends of court
    const eastHoop = this.createBasketballGoal('west');
    eastHoop.position.set(courtWidth / 2 - 0.2, 0, 0);
    const westHoop = this.createBasketballGoal('east');
    westHoop.position.set(-courtWidth / 2 + 0.2, 0, 0);
    group.add(eastHoop, westHoop);

    // Regulation Basketball resting on court near East Key
    const basketball = this.createBasketball(6.5, 1.4);
    group.add(basketball);

    return group;
  }

  // High-fidelity Professional Basketball Goal System (Tiang & Ring Basket Resmi)
  public static createBasketballGoal(facingDirection: 'west' | 'east'): THREE.Group {
    const hoopGroup = new THREE.Group();
    hoopGroup.rotation.y = facingDirection === 'west' ? -Math.PI / 2 : Math.PI / 2;

    // 1. Heavy Padded Ballast Base
    const padMat = new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      roughness: 0.45,
      metalness: 0.1
    });
    const padBase = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.75, 0.95), padMat);
    padBase.position.set(0, 0.375, -0.55);
    padBase.castShadow = true;
    padBase.receiveShadow = true;
    hoopGroup.add(padBase);

    // Yellow safety hazard corner stripes on base
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 });
    const stripeL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.76, 0.96), stripeMat);
    stripeL.position.set(-0.56, 0.375, -0.55);
    const stripeR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.76, 0.96), stripeMat);
    stripeR.position.set(0.56, 0.375, -0.55);
    hoopGroup.add(stripeL, stripeR);

    // 2. Heavy Powder-Coated Steel Mast
    const steelMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.75,
      roughness: 0.28
    });
    const postVertical = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.1, 0.18), steelMat);
    postVertical.position.set(0, 1.8, -0.55);
    postVertical.castShadow = true;
    hoopGroup.add(postVertical);

    // Cylindrical safety impact padding around lower post to protect players
    const postPadMat = new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.5 });
    const postPad = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.6, 16), postPadMat);
    postPad.position.set(0, 1.45, -0.55);
    postPad.castShadow = true;
    hoopGroup.add(postPad);

    // 3. Cantilever Overhang Boom Arm extending forward into court
    const boomArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 1.05), steelMat);
    boomArm.position.set(0, 3.15, -0.05);
    boomArm.rotation.x = -0.12;
    hoopGroup.add(boomArm);

    // Diagonal truss support struts connecting to backboard rear frame
    const strutGeo = new THREE.CylinderGeometry(0.025, 0.025, 1.1, 8);
    const strutL = new THREE.Mesh(strutGeo, steelMat);
    strutL.position.set(-0.35, 3.25, 0.0);
    strutL.rotation.set(-0.25, 0.32, -0.2);
    const strutR = new THREE.Mesh(strutGeo, steelMat);
    strutR.position.set(0.35, 3.25, 0.0);
    strutR.rotation.set(-0.25, -0.32, 0.2);
    hoopGroup.add(strutL, strutR);

    // Backboard Rear Mounting Frame
    const mountPlate = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.05), steelMat);
    mountPlate.position.set(0, 3.2, 0.42);
    hoopGroup.add(mountPlate);

    // 4. Professional Tempered Glass Backboard
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.65,
      roughness: 0.1,
      metalness: 0.05
    });
    const backboardGlass = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.05, 0.035), glassMat);
    backboardGlass.position.set(0, 3.4, 0.45);
    backboardGlass.castShadow = true;
    hoopGroup.add(backboardGlass);

    // White Outer Perimeter Frame around Backboard
    const frameMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.045, 0.045), frameMat);
    frameTop.position.set(0, 3.925, 0.45);
    const frameBtmPad = new THREE.Mesh(
      new THREE.BoxGeometry(1.82, 0.075, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 })
    ); // Regulation bottom safety edge padding
    frameBtmPad.position.set(0, 2.875, 0.45);
    const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.05, 0.045), frameMat);
    frameL.position.set(-0.89, 3.4, 0.45);
    const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.05, 0.045), frameMat);
    frameR.position.set(0.89, 3.4, 0.45);
    hoopGroup.add(frameTop, frameBtmPad, frameL, frameR);

    // Target Shooter's Square (0.59m x 0.45m outline)
    const targetBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.59, 0.45, 0.005),
      new THREE.MeshStandardMaterial({
        color: 0xe11d48,
        roughness: 0.3
      })
    );
    targetBox.position.set(0, 3.25, 0.472);
    // Inner cutout to make it a hollow frame
    const innerBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.49, 0.35, 0.006),
      glassMat
    );
    innerBox.position.set(0, 3.25, 0.472);
    hoopGroup.add(targetBox, innerBox);

    // 5. Heavy-Duty Regulation Breakaway Rim (Official 3.05m height)
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0xea580c,
      metalness: 0.7,
      roughness: 0.25
    });
    // Mounting bracket box connecting rim to backboard
    const rimBracket = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.12), rimMat);
    rimBracket.position.set(0, 3.05, 0.53);
    hoopGroup.add(rimBracket);

    // Rim ring
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.225, 0.018, 16, 24), rimMat);
    rim.rotateX(Math.PI / 2);
    rim.position.set(0, 3.05, 0.73);
    rim.castShadow = true;
    hoopGroup.add(rim);

    // Small net attachment loops under rim
    const loopGeo = new THREE.TorusGeometry(0.018, 0.004, 6, 8);
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
      const loop = new THREE.Mesh(loopGeo, rimMat);
      loop.position.set(Math.cos(a) * 0.225, 3.03, 0.73 + Math.sin(a) * 0.225);
      hoopGroup.add(loop);
    }

    // 6. Realistic Braided Nylon Basketball Net (Tapered sleeve with alpha transparency)
    const netMat = new THREE.MeshStandardMaterial({
      map: ProceduralTextures.getBasketballNetTexture(),
      transparent: true,
      alphaTest: 0.32,
      side: THREE.DoubleSide,
      roughness: 0.9
    });
    const netGeo = new THREE.CylinderGeometry(0.225, 0.14, 0.44, 24, 4, true);
    const net = new THREE.Mesh(netGeo, netMat);
    net.position.set(0, 2.83, 0.73);
    hoopGroup.add(net);

    return hoopGroup;
  }

  // Regulation Basketball resting on court
  public static createBasketball(x: number, z: number): THREE.Mesh {
    const ballGeo = new THREE.SphereGeometry(0.12, 28, 20);
    const ballMat = new THREE.MeshStandardMaterial({
      map: ProceduralTextures.getBasketballTexture(),
      roughness: 0.65,
      metalness: 0.05
    });
    const ball = new THREE.Mesh(ballGeo, ballMat);
    ball.position.set(x, 0.12, z);
    ball.rotation.set(0.3, 0.8, -0.4);
    ball.castShadow = true;
    return ball;
  }

  // 2. Ceremonial Dais / Podium for Flag Ceremony (Upacara Bendera)
  public static createCeremonyPodium(x: number, z: number): THREE.Group {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const stoneMat = this.materials.pillarWhite;
    // Base step
    const step1 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.15, 1.8), stoneMat);
    step1.position.y = 0.075;
    step1.castShadow = true;
    group.add(step1);

    // Top tier
    const step2 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.15, 1.2), stoneMat);
    step2.position.y = 0.225;
    step2.castShadow = true;
    group.add(step2);

    // Chrome microphone stand
    const standMat = this.materials.metalAluminum;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 12), standMat);
    base.position.set(0, 0.32, 0.35);
    group.add(base);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.15, 8), standMat);
    pole.position.set(0, 0.9, 0.35);
    group.add(pole);

    const mic = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.12, 8), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
    mic.position.set(0, 1.5, 0.35);
    mic.rotateX(0.4);
    group.add(mic);

    return group;
  }

  // 3. School Herbal Garden (Taman TOGA & Apotek Hidup)
  public static createTogaGarden(x: number, z: number): THREE.Group {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const woodMat = this.materials.woodTrim;
    const soilMat = this.materials.soilMoist;

    // Raised Timber Garden Bed (5m x 2.6m)
    const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.35, 2.6), woodMat);
    bedFrame.position.y = 0.175;
    bedFrame.castShadow = true;
    group.add(bedFrame);

    const soil = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.08, 2.3), soilMat);
    soil.position.y = 0.32;
    group.add(soil);

    // Stone Border Path stepping stones around garden
    [-2.8, 0, 2.8].forEach(sx => {
      const stepStone = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.04, 0.5), this.materials.foundationStone);
      stepStone.position.set(sx, 0.02, 1.6);
      group.add(stepStone);
    });

    // Medicinal Herbal Plants
    // A. Aloe Vera / Lidah Buaya
    const aloeMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.4 });
    [-1.6, -0.6].forEach(ax => {
      const aloeGroup = new THREE.Group();
      aloeGroup.position.set(ax, 0.36, 0.4);
      for (let i = 0; i < 8; i++) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.45, 4), aloeMat);
        spike.rotation.z = (Math.PI / 4) * Math.cos(i);
        spike.rotation.y = (Math.PI * 2 * i) / 8;
        aloeGroup.add(spike);
      }
      group.add(aloeGroup);
    });

    // B. Turmeric & Ginger Plants (Kunyit & Jahe) with broad lush leaves
    const broadMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.6 });
    [0.6, 1.6].forEach(gx => {
      const gingerGroup = new THREE.Group();
      gingerGroup.position.set(gx, 0.36, 0.3);
      for (let j = 0; j < 5; j++) {
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.5, 0.02), broadMat);
        leaf.rotation.x = 0.3 * Math.sin(j * 1.5);
        leaf.rotation.y = (j * Math.PI) / 2.5;
        leaf.position.y = 0.22;
        gingerGroup.add(leaf);
      }
      group.add(gingerGroup);
    });

    // C. Lemongrass Tuft (Serai Wangi)
    [-1.2, 0.2, 1.4].forEach(lx => {
      const serai = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.6, 6), this.materials.foliage1);
      serai.position.set(lx, 0.55, -0.5);
      group.add(serai);
    });

    // D. Kumis Kucing (Orthosiphon) & Marigold Medicinal Flowering Plants
    const whitePetalMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
    const purplePetalMat = new THREE.MeshStandardMaterial({ color: 0xc084fc, roughness: 0.4 });
    const yellowOrangeMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 });

    // White/Purple Flower Spikes
    [-0.1, 1.0].forEach(fx => {
      const flowerGroup = new THREE.Group();
      flowerGroup.position.set(fx, 0.35, 0.45);

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.36, 6), this.materials.foliage1);
      stem.position.y = 0.18;
      flowerGroup.add(stem);

      // Whisker flowers
      for (let f = 0; f < 6; f++) {
        const whisker = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), (f % 2 === 0 ? whitePetalMat : purplePetalMat));
        whisker.position.set(Math.sin(f) * 0.04, 0.22 + f * 0.03, Math.cos(f) * 0.04);
        whisker.castShadow = true;
        flowerGroup.add(whisker);
      }
      group.add(flowerGroup);
    });

    // Marigold Companion Flowers
    [-0.7, 0.0].forEach(mx => {
      const marigold = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), yellowOrangeMat);
      marigold.position.set(mx, 0.46, -0.2);
      marigold.castShadow = true;
      group.add(marigold);
    });

    // Wooden Adiwiyata Signboard
    const signGroup = new THREE.Group();
    signGroup.position.set(-1.8, 0, 1.4);
    signGroup.rotation.y = 0.15;

    const post1 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.4, 8), woodMat);
    post1.position.set(-0.4, 0.7, 0);
    post1.castShadow = true;
    const post2 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.4, 8), woodMat);
    post2.position.set(0.4, 0.7, 0);
    post2.castShadow = true;
    signGroup.add(post1, post2);

    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.6, 0.04),
      new THREE.MeshStandardMaterial({ map: ProceduralTextures.getTogaSign(), roughness: 0.4 })
    );
    signBoard.position.set(0, 1.05, 0.02);
    signBoard.castShadow = true;
    signGroup.add(signBoard);

    group.add(signGroup);

    return group;
  }

  // 4. Traditional Reading Gazebo / Saung Literasi Siswa
  public static createReadingGazebo(x: number, z: number): THREE.Group {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const woodMat = this.materials.woodPlank;
    const trimMat = this.materials.woodTrim;
    const roofMat = this.materials.roofTile;

    // Raised Deck Platform
    const deck = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.35, 3.6), woodMat);
    deck.position.y = 0.25;
    deck.castShadow = true;
    group.add(deck);

    // Front Entrance Steps
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.18, 0.6), woodMat);
    step.position.set(0, 0.09, 2.0);
    group.add(step);

    // 4 Corner Wooden Pillars
    [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]].forEach(([cx, cz]) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.6, 8), trimMat);
      col.position.set(cx, 1.45, cz);
      col.castShadow = true;
      group.add(col);
    });

    // Perimeter Railing / Low Benches (except front entrance)
    // Back rail
    const backRail = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.45, 0.1), woodMat);
    backRail.position.set(0, 0.65, -1.5);
    // Left rail
    const leftRail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.45, 3.2), woodMat);
    leftRail.position.set(-1.5, 0.65, 0);
    // Right rail
    const rightRail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.45, 3.2), woodMat);
    rightRail.position.set(1.5, 0.65, 0);
    group.add(backRail, leftRail, rightRail);

    // Pyramidal Terracotta Tile Gazebo Roof
    const roofGeo = new THREE.ConeGeometry(3.2, 1.6, 4);
    roofGeo.rotateY(Math.PI / 4);
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.set(0, 3.35, 0);
    roof.castShadow = true;
    group.add(roof);

    // Miniature Bookshelf inside gazebo
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.9, 1.2), trimMat);
    shelf.position.set(-1.2, 0.75, -0.9);
    group.add(shelf);

    // Colorful Reading Books
    const bookColors = [0xef4444, 0x3b82f6, 0x10b981, 0xf59e0b, 0x8b5cf6];
    for (let b = 0; b < 6; b++) {
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.16, 0.04),
        new THREE.MeshStandardMaterial({ color: bookColors[b % bookColors.length] })
      );
      book.position.set(-1.2, 0.55 + b * 0.05, -1.2 + b * 0.1);
      group.add(book);
    }

    // Traditional Low Wooden Reading Table (Meja Lesehan Kayu)
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.05, 0.55), trimMat);
    tableTop.position.set(0.5, 0.52, -0.6);
    tableTop.castShadow = true;
    group.add(tableTop);

    // 4 short table legs
    [[-0.35, -0.2], [0.35, -0.2], [-0.35, 0.2], [0.35, 0.2]].forEach(([tx, tz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.22, 6), trimMat);
      leg.position.set(0.5 + tx, 0.38, -0.6 + tz);
      leg.castShadow = true;
      group.add(leg);
    });

    // Open book on table
    const openBook = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.025, 0.2),
      new THREE.MeshStandardMaterial({ map: ProceduralTextures.getNotebookPaper(), roughness: 0.6 })
    );
    openBook.position.set(0.5, 0.55, -0.6);
    group.add(openBook);

    // Woven Reading Mat (Tikar Lesehan Bambu/Karpet Hijau Adiwiyata)
    const readingMat = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 0.02, 1.4),
      new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.85 })
    );
    readingMat.position.set(0.5, 0.43, -0.5);
    readingMat.receiveShadow = true;
    group.add(readingMat);

    // Overhead Signboard "GAZEBO LITERASI HIJAU"
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 0.45, 0.06),
      new THREE.MeshStandardMaterial({ map: ProceduralTextures.getGazeboSign(), roughness: 0.4 })
    );
    signBoard.position.set(0, 2.55, 1.55);
    signBoard.castShadow = true;
    group.add(signBoard);

    return group;
  }

  // 5. Hygienic Handwashing Sink Station (Wastafel Cuci Tangan Siswa)
  public static createHandwashingStation(x: number, z: number, rotationY: number = 0): THREE.Group {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rotationY;

    const stoneMat = this.materials.foundationStone;
    const sinkMat = this.materials.pillarWhite;
    const faucetMat = this.materials.metalAluminum;

    // Concrete Pedestal Frame
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.75, 0.65), stoneMat);
    base.position.y = 0.375;
    base.castShadow = true;
    group.add(base);

    // White Porcelain Trough Basin
    const basin = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.2, 0.55), sinkMat);
    basin.position.y = 0.8;
    basin.castShadow = true;
    group.add(basin);

    // Water Surface inside trough
    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(1.35, 0.4),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.1, transparent: true, opacity: 0.8 })
    );
    water.rotateX(-Math.PI / 2);
    water.position.set(0, 0.86, 0);
    group.add(water);

    // Splash guard back wall
    const splashGuard = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.5, 0.08), sinkMat);
    splashGuard.position.set(0, 1.05, -0.25);
    group.add(splashGuard);

    // 2 Chrome Gooseneck Faucets
    [-0.4, 0.4].forEach(fx => {
      const faucetGroup = new THREE.Group();
      faucetGroup.position.set(fx, 0.9, -0.15);

      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.28, 8), faucetMat);
      post.position.y = 0.14;
      const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 8), faucetMat);
      spout.rotateX(Math.PI / 3);
      spout.position.set(0, 0.26, 0.06);
      faucetGroup.add(post, spout);

      // Liquid soap pump dispenser bottle
      const soap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.04, 0.12, 8),
        new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.3 })
      );
      soap.position.set(fx + 0.18, 0.96, -0.15);
      group.add(soap);

      group.add(faucetGroup);
    });

    return group;
  }

  // 6. Student Bicycle Parking Stand (Tempat Parkir Sepeda Siswa)
  public static createBicycleParking(x: number, z: number, rotationY: number = 0): THREE.Group {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rotationY;

    const metalMat = this.materials.metalAluminum;
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 });

    // Concrete Base Slab for Bike Station
    const slabMat = this.materials.sidewalk;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.08, 1.8), slabMat);
    slab.position.set(0, 0.04, 0);
    slab.receiveShadow = true;
    group.add(slab);

    // Tubular Bike Rack Frame (Main horizontal bar & 2 vertical support posts)
    const length = 3.6;
    const mainBar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, length, 12), metalMat);
    mainBar.rotateZ(Math.PI / 2);
    mainBar.position.set(0, 0.65, 0);
    mainBar.castShadow = true;
    group.add(mainBar);

    // Vertical Support Legs at both ends
    [-1.6, 1.6].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.65, 12), metalMat);
      leg.position.set(lx, 0.325, 0);
      leg.castShadow = true;
      group.add(leg);
    });

    // 4 Curved Tire Loop Slots (aligned parallel to wheels)
    [-1.2, -0.4, 0.4, 1.2].forEach(lx => {
      const loop = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.022, 10, 20), metalMat);
      loop.rotateY(Math.PI / 2);
      loop.position.set(lx, 0.36, 0);
      loop.castShadow = true;
      group.add(loop);
    });

    // 2 Parked Bicycles (Realistic Japanese/Indonesian city bikes)
    const bikeColors = [0xdc2626, 0x2563eb];
    [-0.4, 1.2].forEach((bx, idx) => {
      const bike = new THREE.Group();
      bike.position.set(bx, 0.08, 0);

      const frameMat = new THREE.MeshStandardMaterial({ color: bikeColors[idx], roughness: 0.35, metalness: 0.1 });
      const tireMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
      const rimMat = new THREE.MeshStandardMaterial({ color: 0xcfd8dc, metalness: 0.8, roughness: 0.25 });

      // Front & Rear Wheels (Tire + Rim + Axle Hub)
      [-0.55, 0.55].forEach(wz => {
        const wheelGroup = new THREE.Group();
        wheelGroup.position.set(0, 0.3, wz);

        const tire = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.035, 10, 24), tireMat);
        tire.rotateY(Math.PI / 2);
        tire.castShadow = true;

        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.015, 8, 20), rimMat);
        rim.rotateY(Math.PI / 2);

        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.08, 8), chromeMat);
        hub.rotateZ(Math.PI / 2);

        wheelGroup.add(tire, rim, hub);
        bike.add(wheelGroup);
      });

      // Diamond Frame Geometry
      // Bottom bracket
      const bb = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.08, 8), chromeMat);
      bb.position.set(0, 0.3, -0.05);
      bb.rotateZ(Math.PI / 2);
      bike.add(bb);

      // Down tube (BB to Head tube)
      const downTube = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.65, 8), frameMat);
      downTube.position.set(0, 0.48, 0.22);
      downTube.rotation.x = -0.75;
      downTube.castShadow = true;
      bike.add(downTube);

      // Top tube (Seat to Head tube)
      const topTube = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.58, 8), frameMat);
      topTube.position.set(0, 0.65, 0.18);
      topTube.rotation.x = -0.15;
      topTube.castShadow = true;
      bike.add(topTube);

      // Seat tube (BB to Seat)
      const seatTube = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.52, 8), frameMat);
      seatTube.position.set(0, 0.52, -0.12);
      seatTube.rotation.x = 0.35;
      seatTube.castShadow = true;
      bike.add(seatTube);

      // Chain stays (BB to Rear Axle)
      const chainStay = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.52, 6), frameMat);
      chainStay.position.set(0, 0.3, -0.32);
      chainStay.rotation.x = 0.0;
      bike.add(chainStay);

      // Seat stays (Seat to Rear Axle)
      const seatStay = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.54, 6), frameMat);
      seatStay.position.set(0, 0.52, -0.36);
      seatStay.rotation.x = -0.8;
      bike.add(seatStay);

      // Front Fork (Head tube to Front Axle)
      const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.48, 8), chromeMat);
      fork.position.set(0, 0.52, 0.52);
      fork.rotation.x = 0.3;
      fork.castShadow = true;
      bike.add(fork);

      // Handlebar stem & curved handlebar
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.16, 8), chromeMat);
      stem.position.set(0, 0.74, 0.46);
      bike.add(stem);

      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.46, 8), chromeMat);
      handle.rotateZ(Math.PI / 2);
      handle.position.set(0, 0.81, 0.44);
      bike.add(handle);

      // Handlebar Grips
      [-0.2, 0.2].forEach(hx => {
        const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.09, 8), tireMat);
        grip.rotateZ(Math.PI / 2);
        grip.position.set(hx, 0.81, 0.44);
        bike.add(grip);
      });

      // Front Reflector / Light
      const light = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, 0.03, 8),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfef08a, emissiveIntensity: 0.3 })
      );
      light.rotateX(Math.PI / 2);
      light.position.set(0, 0.72, 0.53);
      bike.add(light);

      // Front Wire Basket
      const basketMat = new THREE.MeshStandardMaterial({ color: 0x64748b, wireframe: true });
      const basket = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.22), basketMat);
      basket.position.set(0, 0.73, 0.62);
      bike.add(basket);

      // Ergonomic Saddle Seat
      const seat = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.045, 0.22),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 })
      );
      seat.position.set(0, 0.76, -0.16);
      seat.castShadow = true;
      bike.add(seat);

      // Rear Red Reflector
      const rearReflector = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.018, 0.02, 8),
        new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.4 })
      );
      rearReflector.rotateX(Math.PI / 2);
      rearReflector.position.set(0, 0.58, -0.42);
      bike.add(rearReflector);

      // Pedals & Cranks
      const pedalL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.02, 0.09), tireMat);
      pedalL.position.set(-0.09, 0.24, -0.05);
      const pedalR = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.02, 0.09), tireMat);
      pedalR.position.set(0.09, 0.36, -0.05);
      bike.add(pedalL, pedalR);

      group.add(bike);
    });

    return group;
  }

  // 7. Realistic School Security Guardhouse (Pos Satpam Sekolah)
  public static createSecurityGuardhouse(x: number, z: number): { group: THREE.Group; obstacle: BoundingBox2D } {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const wallMat = this.materials.smoothWallWhite;
    const baseMat = this.materials.foundationStone;
    const roofMat = this.materials.roofTile;

    // Foundation Base
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.4, 3.2), baseMat);
    base.position.y = 0.2;
    base.castShadow = true;
    group.add(base);

    // Main Room Body
    const room = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.6, 2.8), wallMat);
    room.position.y = 1.7;
    room.castShadow = true;
    group.add(room);

    // Overhanging Tiled Roof
    const roof = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.35, 3.6), roofMat);
    roof.position.y = 3.15;
    roof.castShadow = true;
    group.add(roof);

    // Front Sliding Glass Service Window
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.0, 0.06), this.materials.glassWindow);
    win.position.set(0, 1.8, 1.42);
    group.add(win);

    const winCounter = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.1, 0.35), this.materials.woodTrim);
    winCounter.position.set(0, 1.25, 1.5);
    group.add(winCounter);

    // Security Post Overhead Sign
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 0.45, 0.05),
      new THREE.MeshStandardMaterial({ map: ProceduralTextures.getSecurityPostSign(), roughness: 0.4 })
    );
    sign.position.set(0, 2.6, 1.44);
    group.add(sign);

    // Exterior Wall Lantern
    const lantern = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.5 })
    );
    lantern.position.set(1.2, 2.2, 1.45);
    group.add(lantern);

    const obstacle: BoundingBox2D = {
      minX: x - 1.9,
      maxX: x + 1.9,
      minZ: z - 1.7,
      maxZ: z + 1.7
    };

    return { group, obstacle };
  }

  // 8. Raised Flowerbeds along School Classroom Terrace
  public static createSchoolTerraceFlowerbeds(parentGroup: THREE.Group) {
    const stoneMat = this.materials.foundationStone;
    const soilMat = this.materials.soilMoist;
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.8 });
    const leafMat = this.materials.foliage1;
    const flowerColors = [0xef4444, 0xf59e0b, 0xec4899, 0xa855f7, 0x3b82f6, 0xfbbf24];

    // Flowerbeds along the front of the school building (Left and Right wings)
    [[-11.5, -13.5], [11.5, -13.5]].forEach(([bx, bz]) => {
      const bedGroup = new THREE.Group();
      bedGroup.position.set(bx, 0, bz);

      // Stone border with bevel
      const border = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.35, 1.2), stoneMat);
      border.position.y = 0.175;
      border.castShadow = true;
      border.receiveShadow = true;
      bedGroup.add(border);

      // Moist rich soil
      const soil = new THREE.Mesh(new THREE.BoxGeometry(10.1, 0.06, 0.95), soilMat);
      soil.position.y = 0.32;
      soil.receiveShadow = true;
      bedGroup.add(soil);

      // Lush green foliage shrubs
      for (let s = 0; s < 10; s++) {
        const sx = -4.5 + s * 1.0;
        const bush = new THREE.Mesh(new THREE.SphereGeometry(0.24, 7, 6), leafMat);
        bush.scale.set(1.4, 0.75, 1.2);
        bush.position.set(sx, 0.44, (s % 2 === 0 ? 0.08 : -0.08));
        bush.castShadow = true;
        bedGroup.add(bush);
      }

      // Detailed blossoming flowers (Stems + Petals + Center Disc)
      for (let i = 0; i < 18; i++) {
        const fx = -4.6 + i * 0.54;
        const fz = (i % 3 === 0 ? 0.18 : i % 3 === 1 ? -0.16 : 0.02);
        const flowerGroup = new THREE.Group();
        flowerGroup.position.set(fx, 0.32, fz);

        // Thin green flower stem rooted in soil
        const stemHeight = 0.22 + (i % 4) * 0.04;
        const stem = new THREE.Mesh(
          new THREE.CylinderGeometry(0.012, 0.014, stemHeight, 6),
          stemMat
        );
        stem.position.y = stemHeight / 2;
        flowerGroup.add(stem);

        // Tiny green leaves along stem
        const fLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.01, 0.04), leafMat);
        fLeaf.rotation.z = 0.4;
        fLeaf.position.set(0.03, stemHeight * 0.45, 0);
        flowerGroup.add(fLeaf);

        // Flower Petals (Cluster of 5 mini petals)
        const petalColor = flowerColors[i % flowerColors.length];
        const petalMat = new THREE.MeshStandardMaterial({ color: petalColor, roughness: 0.4 });
        const centerMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.3 });

        const flowerHead = new THREE.Group();
        flowerHead.position.y = stemHeight;

        // Center disk (yellow pistil)
        const centerDisk = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), centerMat);
        flowerHead.add(centerDisk);

        // Radiating petals
        for (let p = 0; p < 5; p++) {
          const angle = (p * Math.PI * 2) / 5;
          const petal = new THREE.Mesh(new THREE.SphereGeometry(0.048, 6, 5), petalMat);
          petal.scale.set(1.4, 0.3, 0.8);
          petal.position.set(Math.cos(angle) * 0.065, 0, Math.sin(angle) * 0.065);
          petal.rotation.y = -angle;
          flowerHead.add(petal);
        }

        flowerGroup.add(flowerHead);
        bedGroup.add(flowerGroup);
      }

      parentGroup.add(bedGroup);
    });
  }

  // 9. Rich Surrounding Neighborhood & Vista (Beyond School Perimeter)
  public static createSurroundingNeighborhood(parentGroup: THREE.Group) {
    const roofMat = this.materials.roofTile;
    const bldgMat = this.materials.brickWall;
    const stuccoMat = this.materials.smoothWallWhite;
    const treeTrunkMat = this.materials.woodTrunk;
    const foliageMat = this.materials.foliage1;

    // =========================================================================
    // A. SOUTH VISTA: City Street & Shophouses in front of School Gate (Z > 24)
    // =========================================================================
    // 1. Outside Main Street (Z = 28 to 38)
    const streetAsphalt = new THREE.Mesh(new THREE.PlaneGeometry(100, 10), this.materials.roadAsphalt);
    streetAsphalt.rotateX(-Math.PI / 2);
    streetAsphalt.position.set(0, 0.02, 33);
    streetAsphalt.receiveShadow = true;
    parentGroup.add(streetAsphalt);

    // Street center dashes
    for (let x = -44; x <= 44; x += 6) {
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.25), this.materials.roadStripe);
      stripe.rotateX(-Math.PI / 2);
      stripe.position.set(x, 0.03, 33);
      parentGroup.add(stripe);
    }

    // Sidewalk opposite side of the street (Z = 38 to 44)
    const oppSidewalk = new THREE.Mesh(new THREE.PlaneGeometry(100, 5), this.materials.sidewalk);
    oppSidewalk.rotateX(-Math.PI / 2);
    oppSidewalk.position.set(0, 0.1, 40);
    oppSidewalk.receiveShadow = true;
    parentGroup.add(oppSidewalk);

    // Street Trees lining opposite sidewalk
    [-32, -18, -4, 10, 24, 38].forEach(tx => {
      parentGroup.add(this.createTree(tx, 41, 1.15));
      parentGroup.add(this.createClassicLampPost(tx + 6, 38.5));
    });

    // Parked Car on opposite curb
    parentGroup.add(this.createParkedCar(-12, 35.5, Math.PI / 2, 0x2563eb)); // blue car
    parentGroup.add(this.createParkedCar(16, 35.5, Math.PI / 2, 0xdc2626)); // red car

    // Directional Street Sign outside gate
    parentGroup.add(this.createStreetSignpost(5.5, 24.5, 0));

    // Pedestrian Guard Railings opposite gate
    parentGroup.add(this.createPedestrianGuardRail(-6, 37.8, 8));
    parentGroup.add(this.createPedestrianGuardRail(8, 37.8, 8));

    // Row of Neighborhood Houses & Shophouses across the street (Z = 48)
    const houseColors = [0xfef08a, 0xbae6fd, 0xd9f99d, 0xfbcfe8, 0xfde047];
    [-36, -20, -4, 12, 28].forEach((hx, idx) => {
      const house = new THREE.Group();
      house.position.set(hx, 0, 48);

      // Main house body
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(12, 5.5, 9),
        new THREE.MeshStandardMaterial({ color: houseColors[idx % houseColors.length], roughness: 0.6 })
      );
      body.position.y = 2.75;
      body.castShadow = true;
      house.add(body);

      // Pitched Terracotta Roof
      const roof = new THREE.Mesh(new THREE.ConeGeometry(9.5, 3.2, 4), roofMat);
      roof.rotateY(Math.PI / 4);
      roof.position.y = 7.0;
      roof.scale.set(1.4, 1, 1.1);
      roof.castShadow = true;
      house.add(roof);

      // Front Window & Door
      const win = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.4, 0.08), this.materials.glassWindow);
      win.position.set(-2.5, 3.2, -4.55);
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.6, 0.08), this.materials.doorWood);
      door.position.set(2.0, 1.3, -4.55);
      house.add(win, door);

      // Storefront Awning Canopy
      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(6, 0.1, 1.8),
        new THREE.MeshStandardMaterial({ color: idx % 2 === 0 ? 0x059669 : 0xe11d48 })
      );
      awning.rotateX(0.2);
      awning.position.set(0, 3.2, -5.2);
      house.add(awning);

      parentGroup.add(house);
    });

    // =========================================================================
    // B. NORTH VISTA: Rolling Green Hills & Tropical Forest behind School (Z <= -36)
    // =========================================================================
    // Distant Rolling Gentle Green Hills (Placed far behind at Z <= -80 so they never touch the building)
    const hillMat = new THREE.MeshStandardMaterial({
      color: 0x2e7d32,
      roughness: 0.9,
      metalness: 0.05
    });

    [
      [-55, -95, 28, 22],
      [0, -110, 38, 28],
      [55, -95, 28, 22],
      [-28, -85, 18, 16],
      [28, -85, 18, 16]
    ].forEach(([hx, hz, radius, height]) => {
      const hill = new THREE.Mesh(new THREE.ConeGeometry(radius, height, 24), hillMat);
      hill.position.set(hx, height / 2 - 2, hz);
      parentGroup.add(hill);
    });

    // Deep Forest Canopy Layer of Trees cleanly behind the school building (Z = -36)
    for (let x = -36; x <= 36; x += 6) {
      parentGroup.add(this.createTree(x + (Math.sin(x) * 1.5), -36, 1.25));
    }

    // =========================================================================
    // C. EAST & WEST VISTA: Neighborhood Trees & Compounds beyond Side Walls
    // =========================================================================
    // West Neighborhood (X < -22)
    [-14, -6, 2, 10, 18].forEach(wz => {
      // Tall tropical trees peering over the wall
      parentGroup.add(this.createTree(-26, wz, 1.35));
      parentGroup.add(this.createTree(-33, wz + 3, 1.45));
    });

    // West houses
    const westHouse1 = new THREE.Mesh(new THREE.BoxGeometry(10, 6, 12), stuccoMat);
    westHouse1.position.set(-34, 3, -4);
    const westRoof1 = new THREE.Mesh(new THREE.ConeGeometry(9, 3.5, 4), roofMat);
    westRoof1.rotateY(Math.PI / 4);
    westRoof1.position.set(-34, 7.5, -4);
    westRoof1.scale.set(1.3, 1, 1.3);
    parentGroup.add(westHouse1, westRoof1);

    // East Neighborhood (X > 22)
    [-14, -6, 2, 10, 18].forEach(ez => {
      parentGroup.add(this.createTree(26, ez, 1.35));
      parentGroup.add(this.createTree(33, ez + 3, 1.45));
    });

    // East houses
    const eastHouse1 = new THREE.Mesh(new THREE.BoxGeometry(10, 6, 12), stuccoMat);
    eastHouse1.position.set(34, 3, 4);
    const eastRoof1 = new THREE.Mesh(new THREE.ConeGeometry(9, 3.5, 4), roofMat);
    eastRoof1.rotateY(Math.PI / 4);
    eastRoof1.position.set(34, 7.5, 4);
    eastRoof1.scale.set(1.3, 1, 1.3);
    parentGroup.add(eastHouse1, eastRoof1);
  }

  // =========================================================================
  // 10. TAMAN KOTA: SURROUNDING PERIMETER FENCE, RING ROAD & METROPOLIS VISTA
  // =========================================================================

  // Mathematical ring road trajectory for traffic loop around park
  public static getRingRoadCarTransform(
    distance: number,
    R: number,
    clockwise: boolean,
    rc: number = 4.5
  ): { x: number; z: number; heading: number } {
    const L_s = 2 * (R - rc);
    const L_c = 0.5 * Math.PI * rc;
    const L_quad = L_s + L_c;
    const P = 4 * L_quad;

    let d = ((distance % P) + P) % P;
    if (clockwise) {
      d = (P - d) % P;
    }

    const quad = Math.floor(d / L_quad);
    const rem = d - quad * L_quad;
    const baseAngle = quad * (Math.PI / 2);

    let lx = 0;
    let lz = 0;
    let lh = 0;

    if (rem <= L_s) {
      lx = -(R - rc) + rem;
      lz = R;
      lh = Math.PI / 2;
    } else {
      const t = (rem - L_s) / L_c;
      const theta = Math.PI / 2 - t * (Math.PI / 2);
      const cx = R - rc;
      const cz = R - rc;
      lx = cx + rc * Math.cos(theta);
      lz = cz + rc * Math.sin(theta);
      lh = Math.PI / 2 + t * (Math.PI / 2);
    }

    const cosA = Math.cos(-baseAngle);
    const sinA = Math.sin(-baseAngle);
    const gx = lx * cosA - lz * sinA;
    const gz = lx * sinA + lz * cosA;
    let gHeading = lh + baseAngle;

    if (clockwise) {
      gHeading += Math.PI;
    }

    return { x: gx, z: gz, heading: gHeading };
  }

  // Wrought Iron Park Fence Line with horizontal rails, upright pickets, golden spearheads, and lantern pillars
  public static createDecorativeFenceLine(
    startX: number,
    startZ: number,
    endX: number,
    endZ: number,
    parentGroup: THREE.Group,
    obstacles: BoundingBox2D[]
  ) {
    const dx = endX - startX;
    const dz = endZ - startZ;
    const length = Math.hypot(dx, dz);
    if (length < 0.5) return;

    const angle = Math.atan2(dx, dz);
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.8 });
    const goldMat = this.materials.brassGold;
    const stoneMat = this.materials.foundationStone;

    const fenceGroup = new THREE.Group();
    fenceGroup.position.set(startX, 0, startZ);
    fenceGroup.rotation.y = angle;

    // 1. Solid Stone Plinth Base Curb
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.35, length), stoneMat);
    plinth.position.set(0, 0.175, length / 2);
    plinth.receiveShadow = true;
    plinth.castShadow = true;
    fenceGroup.add(plinth);

    // 2. Continuous Horizontal Wrought Iron Rails (Bottom, Mid, Top) running along Z axis
    [0.42, 1.15, 1.85].forEach(ry => {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, length, 8), ironMat);
      rail.rotateX(Math.PI / 2); // Rotated to lay horizontally along Z axis!
      rail.position.set(0, ry, length / 2);
      fenceGroup.add(rail);
    });

    // 3. Upright Vertical Pickets with Golden Spearhead Finials
    const picketSpacing = 0.28;
    const numPickets = Math.floor(length / picketSpacing);
    for (let i = 1; i < numPickets; i++) {
      const pz = i * picketSpacing;
      // Skip if too close to pillars
      if (pz % 4.2 < 0.45 || (4.2 - (pz % 4.2)) < 0.45) continue;

      // Vertical steel picket standing upright along Y axis (NO rotateX!)
      const picket = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.5, 8), ironMat);
      picket.position.set(0, 1.15, pz);
      fenceGroup.add(picket);

      // Golden spearhead pointing UPWARDS along Y axis (NO rotateX!)
      const spear = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.22, 6), goldMat);
      spear.position.set(0, 1.98, pz);
      fenceGroup.add(spear);

      // Cast-iron ornamental ring medallion between top and mid rail
      if (i % 2 === 0) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.014, 6, 12), ironMat);
        ring.rotateY(Math.PI / 2);
        ring.position.set(0, 1.5, pz);
        fenceGroup.add(ring);
      }
    }

    // 4. Stately Brick & Stone Pillars every ~4.2m with carriage lanterns
    const pillarInterval = 4.2;
    const numPillars = Math.max(1, Math.round(length / pillarInterval));
    const step = length / numPillars;

    for (let i = 0; i <= numPillars; i++) {
      const pz = i * step;
      const pil = new THREE.Group();
      pil.position.set(0, 0, pz);

      // Granite Plinth Base
      const bPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.48, 0.68), stoneMat);
      bPlinth.position.y = 0.24;
      bPlinth.castShadow = true;
      pil.add(bPlinth);

      // Red brick column shaft
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.54, 1.65, 0.54), this.materials.brickWall);
      shaft.position.y = 1.3;
      shaft.castShadow = true;
      pil.add(shaft);

      // Stone collar
      const collar = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.1, 0.58), stoneMat);
      collar.position.y = 2.15;
      pil.add(collar);

      // Stepped stone capstone
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.18, 0.72), stoneMat);
      cap.position.y = 2.28;
      cap.castShadow = true;
      pil.add(cap);

      // Bronze carriage lantern housing with warm glowing light
      const lanternBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.12, 8), ironMat);
      lanternBase.position.y = 2.42;
      const lanternGlass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.12, 0.32, 6),
        new THREE.MeshStandardMaterial({
          color: 0xfef08a,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.55,
          roughness: 0.2,
          transparent: true,
          opacity: 0.85
        })
      );
      lanternGlass.position.y = 2.62;
      const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.15, 6), ironMat);
      lanternCap.position.y = 2.84;
      const goldBall = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), goldMat);
      goldBall.position.y = 2.94;
      pil.add(lanternBase, lanternGlass, lanternCap, goldBall);

      fenceGroup.add(pil);
    }

    // 5. Lush green boxwood hedge line on the park interior side
    for (let pz = 1.5; pz < length - 1.0; pz += 2.2) {
      const hedge = this.createBush(0, 0, 0.75);
      hedge.position.set(-0.35, 0.25, pz);
      fenceGroup.add(hedge);
    }

    parentGroup.add(fenceGroup);

    // Register collision obstacle
    const minX = Math.min(startX, endX) - 0.5;
    const maxX = Math.max(startX, endX) + 0.5;
    const minZ = Math.min(startZ, endZ) - 0.5;
    const maxZ = Math.max(startZ, endZ) + 0.5;
    obstacles.push({ minX, maxX, minZ, maxZ });
  }

  // Cantilever Traffic Signal Pole for road corners
  public static createTrafficSignalPole(x: number, z: number, rotationY: number = 0): THREE.Group {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rotationY;

    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.7 });
    const housingMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });

    // Vertical Mast
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 6.2, 12), poleMat);
    mast.position.y = 3.1;
    mast.castShadow = true;
    group.add(mast);

    // Cantilever Arm extending over road
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 5.2, 10), poleMat);
    arm.rotateZ(Math.PI / 2);
    arm.position.set(2.6, 5.8, 0);
    arm.castShadow = true;
    group.add(arm);

    // Signal Housing (Overhead)
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.05, 0.3), housingMat);
    box.position.set(4.2, 5.3, 0);
    group.add(box);

    // Red, Yellow, Green Lights
    const redLight = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    redLight.position.set(4.2, 5.65, 0.16);
    const yellowLight = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
    yellowLight.position.set(4.2, 5.3, 0.16);
    const greenLight = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
    greenLight.position.set(4.2, 4.95, 0.16);
    group.add(redLight, yellowLight, greenLight);

    return group;
  }

  // 2-Story Cafe Building "Kopi Senja" with striped awning, outdoor patio, and rooftop terrace
  public static createCafeBuilding(x: number, z: number, rotationY: number = 0): THREE.Group {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rotationY;

    const brickMat = this.materials.brickWall;
    const woodMat = this.materials.woodPlank;
    const windowMat = this.materials.glassWindow;
    const trimMat = this.materials.woodTrim;

    // Main 2-story building body
    const body = new THREE.Mesh(new THREE.BoxGeometry(11, 7.5, 9), brickMat);
    body.position.y = 3.75;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // Flat roof with parapet
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.6, 9.4), this.materials.foundationStone);
    parapet.position.y = 7.8;
    group.add(parapet);

    // Ground Floor Glass Showcase Windows
    const win1 = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.4, 0.1), windowMat);
    win1.position.set(-2.6, 1.8, -4.55);
    const win2 = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.4, 0.1), windowMat);
    win2.position.set(2.6, 1.8, -4.55);
    group.add(win1, win2);

    // Front Wooden Double Entrance Door
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.6, 0.1), this.materials.doorWood);
    door.position.set(0, 1.3, -4.55);
    group.add(door);

    // Second Floor Windows
    [-3.2, 0, 3.2].forEach(wx => {
      const uWin = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.8, 0.1), windowMat);
      uWin.position.set(wx, 5.2, -4.55);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.0, 0.06), trimMat);
      frame.position.set(wx, 5.2, -4.53);
      group.add(uWin, frame);
    });

    // Striped Canvas Fabric Awning
    const awningTex = ProceduralTextures.getCafeAwning();
    const awningMat = new THREE.MeshStandardMaterial({ map: awningTex, roughness: 0.6 });
    const awning = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.1, 2.4), awningMat);
    awning.rotateX(0.24);
    awning.position.set(0, 3.4, -5.6);
    awning.castShadow = true;
    group.add(awning);

    // Signboard "☕ KOPI SENJA & ROTI BAKAR"
    const cafeSignTex = ProceduralTextures.getCafeSign();
    const signMat = new THREE.MeshStandardMaterial({ map: cafeSignTex, roughness: 0.4 });
    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.4, 0.1), signMat);
    signBoard.position.set(0, 4.3, -4.62);
    group.add(signBoard);

    // Outdoor Sidewalk Patio with Wooden Bistro Tables and Umbrella Parasols
    [-2.8, 2.8].forEach(tx => {
      // Table
      const table = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.05, 12), woodMat);
      table.position.set(tx, 0.75, -7.2);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.75, 8), trimMat);
      leg.position.set(tx, 0.375, -7.2);
      group.add(table, leg);

      // Umbrella Parasol
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.5, 8), this.materials.metalAluminum);
      pole.position.set(tx, 1.25, -7.2);
      const canopy = new THREE.Mesh(
        new THREE.ConeGeometry(1.4, 0.5, 8),
        new THREE.MeshStandardMaterial({ color: tx < 0 ? 0xb91c1c : 0x059669, roughness: 0.5 })
      );
      canopy.position.set(tx, 2.4, -7.2);
      group.add(pole, canopy);

      // 2 Chairs per table
      [-0.8, 0.8].forEach(cz => {
        const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.04, 0.4), woodMat);
        chairSeat.position.set(tx, 0.45, -7.2 + cz);
        const chairLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 6), trimMat);
        chairLeg.position.set(tx, 0.225, -7.2 + cz);
        group.add(chairSeat, chairLeg);
      });
    });

    return group;
  }

  // Modern 2-Story Minimarket "Mart 24 Jam" Storefront
  public static createMinimarketBuilding(x: number, z: number, rotationY: number = 0): THREE.Group {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rotationY;

    const stuccoMat = this.materials.smoothWallWhite;
    const windowMat = this.materials.glassWindow;

    // Building body
    const body = new THREE.Mesh(new THREE.BoxGeometry(12, 7.0, 9), stuccoMat);
    body.position.y = 3.5;
    body.castShadow = true;
    group.add(body);

    // Parapet roof
    const roof = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.5, 9.4), this.materials.foundationStone);
    roof.position.y = 7.25;
    group.add(roof);

    // Large glass automated storefront
    const glassFront = new THREE.Mesh(new THREE.BoxGeometry(9.6, 2.8, 0.1), windowMat);
    glassFront.position.set(0, 1.6, -4.55);
    group.add(glassFront);

    // Illuminated Fascia Signboard "🏪 MART 24 JAM"
    const signTex = ProceduralTextures.getMinimarketSign();
    const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.3 });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(9.8, 1.6, 0.15), signMat);
    sign.position.set(0, 3.8, -4.6);
    group.add(sign);

    // Second floor modern tinted ribbon window
    const ribbonWin = new THREE.Mesh(new THREE.BoxGeometry(10.2, 1.6, 0.1), windowMat);
    ribbonWin.position.set(0, 5.6, -4.55);
    group.add(ribbonWin);

    // Rooftop AC condenser units
    [-2.5, 2.5].forEach(ax => {
      const ac = this.createAirConditionerUnit();
      ac.position.set(ax, 7.3, 0);
      group.add(ac);
    });

    return group;
  }

  // 4-Story Contemporary Apartment Complex
  public static createModernApartment(x: number, z: number, rotationY: number = 0): THREE.Group {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rotationY;

    const stuccoMat = this.materials.smoothWallWhite;
    const woodMat = this.materials.woodPlank;
    const windowMat = this.materials.glassWindow;
    const glassBalconyMat = this.materials.clearPlastic;

    // Tall 4-story main block (14m tall)
    const body = new THREE.Mesh(new THREE.BoxGeometry(14, 14, 11), stuccoMat);
    body.position.y = 7.0;
    body.castShadow = true;
    group.add(body);

    // Vertical cedar wood cladding center accent
    const woodAccent = new THREE.Mesh(new THREE.BoxGeometry(4.2, 14.1, 0.2), woodMat);
    woodAccent.position.set(0, 7.0, -5.55);
    group.add(woodAccent);

    // Balconies and windows on floors 2, 3, 4
    [4.2, 7.6, 11.0].forEach(fy => {
      [-4.2, 4.2].forEach(bx => {
        // Recessed Balcony Slab
        const slab = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.25, 1.4), this.materials.foundationStone);
        slab.position.set(bx, fy - 0.12, -6.1);
        slab.castShadow = true;
        group.add(slab);

        // Glass Balcony Railing
        const rail = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.0, 0.06), glassBalconyMat);
        rail.position.set(bx, fy + 0.5, -6.75);
        group.add(rail);

        // Balcony Sliding Glass Door
        const win = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, 0.1), windowMat);
        win.position.set(bx, fy + 1.2, -5.55);
        group.add(win);
      });
    });

    // Rooftop elevator penthouse & antenna
    const penthouse = new THREE.Mesh(new THREE.BoxGeometry(5, 2.5, 5), this.materials.foundationStone);
    penthouse.position.set(0, 15.25, 0);
    group.add(penthouse);

    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 4.5, 8), this.materials.metalAluminum);
    mast.position.set(0, 18.5, 0);
    group.add(mast);

    return group;
  }

  // Stately Neoclassical City Public Library
  public static createCivicLibrary(x: number, z: number, rotationY: number = 0): THREE.Group {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rotationY;

    const stoneMat = this.materials.foundationStone;
    const pillarMat = this.materials.pillarWhite;
    const windowMat = this.materials.glassWindow;

    // Wide Entrance Plinth & Steps
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(22, 1.2, 14), stoneMat);
    plinth.position.y = 0.6;
    plinth.receiveShadow = true;
    group.add(plinth);

    // Front Steps
    for (let i = 0; i < 4; i++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(10, 0.25, 1.2), stoneMat);
      step.position.set(0, 0.125 + i * 0.25, 7.6 + (3 - i) * 0.5);
      group.add(step);
    }

    // Main Civic Hall Block
    const hall = new THREE.Mesh(new THREE.BoxGeometry(20, 9.5, 11), pillarMat);
    hall.position.set(0, 5.95, -0.5);
    hall.castShadow = true;
    group.add(hall);

    // Grand Classical Portico Columns (6 columns)
    for (let i = -7.5; i <= 7.5; i += 3.0) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 8.2, 16), pillarMat);
      col.position.set(i, 5.3, 5.6);
      col.castShadow = true;
      group.add(col);
    }

    // Triangular Pediment Crown
    const pediment = new THREE.Mesh(new THREE.ConeGeometry(10.5, 3.2, 4), stoneMat);
    pediment.rotateY(Math.PI / 4);
    pediment.position.set(0, 11.0, 5.6);
    pediment.scale.set(1.4, 1, 0.35);
    pediment.castShadow = true;
    group.add(pediment);

    // Tall Classical Library Windows
    [-6.5, -2.5, 2.5, 6.5].forEach(wx => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.8, 4.2, 0.1), windowMat);
      win.position.set(wx, 5.5, 4.95);
      group.add(win);
    });

    return group;
  }

  // 16-Meter City Clock Tower with illuminated faces and bronze cupola
  public static createClockTower(x: number, z: number): THREE.Group {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const stoneMat = this.materials.foundationStone;
    const brickMat = this.materials.brickWall;
    const goldMat = this.materials.brassGold;

    // Base
    const base = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.5, 4.2), stoneMat);
    base.position.y = 1.25;
    base.castShadow = true;
    group.add(base);

    // Tower Shaft (11m tall)
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(3.4, 9.5, 3.4), brickMat);
    shaft.position.y = 7.25;
    shaft.castShadow = true;
    group.add(shaft);

    // Clock Face Chamber
    const clockRoom = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.0, 3.8), stoneMat);
    clockRoom.position.y = 13.5;
    clockRoom.castShadow = true;
    group.add(clockRoom);

    // 4 Clock Dials (on all 4 sides)
    const clockTex = ProceduralTextures.getSchoolClockTexture();
    const dialMat = new THREE.MeshStandardMaterial({ map: clockTex, roughness: 0.3 });
    [
      [0, 0, 1.92, 0],
      [0, 0, -1.92, Math.PI],
      [1.92, 0, 0, Math.PI / 2],
      [-1.92, 0, 0, -Math.PI / 2]
    ].forEach(([dx, dy, dz, ry]) => {
      const dial = new THREE.Mesh(new THREE.CircleGeometry(0.9, 20), dialMat);
      dial.position.set(dx, 13.5 + dy, dz);
      dial.rotation.y = ry;
      group.add(dial);
    });

    // Bronze Spire & Cupola
    const cupola = new THREE.Mesh(new THREE.ConeGeometry(2.2, 3.8, 8), goldMat);
    cupola.position.y = 16.9;
    cupola.castShadow = true;
    group.add(cupola);

    return group;
  }

  // Skyline High-Rise Tower Silhouette for distant city backdrop
  public static createSkylineTower(x: number, z: number, width: number, depth: number, height: number, colorHex: number): THREE.Group {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const bldgMat = new THREE.MeshStandardMaterial({
      color: colorHex,
      roughness: 0.5,
      metalness: 0.4
    });

    const tower = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), bldgMat);
    tower.position.y = height / 2;
    group.add(tower);

    // Rooftop mechanical penthouse & antenna
    const top = new THREE.Mesh(new THREE.BoxGeometry(width * 0.6, 2.5, depth * 0.6), this.materials.foundationStone);
    top.position.y = height + 1.25;
    group.add(top);

    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.2, 5.0, 8), this.materials.metalAluminum);
    spire.position.y = height + 5.0;
    group.add(spire);

    // Red beacon light on spire tip
    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    beacon.position.y = height + 7.6;
    group.add(beacon);

    return group;
  }

  // -------------------------------------------------------------------------
  // MAIN METHOD: BUILD COMPLETE PARK PERIMETER, SURROUNDING ROADS & METROPOLIS
  // -------------------------------------------------------------------------
  public static createParkPerimeterAndCityVista(
    parentGroup: THREE.Group,
    obstacles: BoundingBox2D[]
  ): AnimatedParkVehicle[] {
    const stoneMat = this.materials.foundationStone;
    const pillarTrimMat = this.materials.pillarWhite;
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.8 });
    const goldMat = this.materials.brassGold;

    // =========================================================================
    // 1. DECORATIVE WROUGHT IRON PERIMETER FENCE AROUND THE PARK (±26.5m)
    // =========================================================================
    const F_BOUND = 26.5;

    // South Fence: opening for Main Park Arch Gate (X in -4.8 to 4.8)
    this.createDecorativeFenceLine(-F_BOUND, F_BOUND, -4.8, F_BOUND, parentGroup, obstacles);
    this.createDecorativeFenceLine(4.8, F_BOUND, F_BOUND, F_BOUND, parentGroup, obstacles);

    // Grand Monumental Park Entrance Arch Gate at South Gate
    const archGate = this.createParkArchGate(0, F_BOUND);
    parentGroup.add(archGate);
    obstacles.push(
      { minX: -6.5, maxX: -5.0, minZ: F_BOUND - 0.9, maxZ: F_BOUND + 0.9 },
      { minX: 5.0, maxX: 6.5, minZ: F_BOUND - 0.9, maxZ: F_BOUND + 0.9 }
    );

    // North Fence: opening at center (X in -3.6 to 3.6)
    this.createDecorativeFenceLine(-F_BOUND, -F_BOUND, -3.6, -F_BOUND, parentGroup, obstacles);
    this.createDecorativeFenceLine(3.6, -F_BOUND, F_BOUND, -F_BOUND, parentGroup, obstacles);

    // Helper to create an authentic architectural gate pillar with bronze lantern and open wrought-iron gate leaf
    const createOrnateGateLeaf = (width: number, height: number): THREE.Group => {
      const gGroup = new THREE.Group();
      // Outer frame
      const botRail = new THREE.Mesh(new THREE.BoxGeometry(width, 0.04, 0.04), ironMat);
      botRail.position.set(width / 2, 0.35, 0);
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(width, 0.04, 0.04), ironMat);
      topRail.position.set(width / 2, height - 0.25, 0);
      gGroup.add(botRail, topRail);

      // Vertical pickets with golden spearheads
      const numPick = Math.floor(width / 0.24);
      for (let p = 1; p < numPick; p++) {
        const px = p * 0.24;
        const pick = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, height - 0.5, 6), ironMat);
        pick.position.set(px, (height - 0.5) / 2 + 0.35, 0);
        const spear = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.18, 6), goldMat);
        spear.position.set(px, height - 0.16, 0);
        gGroup.add(pick, spear);
      }
      return gGroup;
    };

    const createGatePillar = (px: number, pz: number): THREE.Group => {
      const pilGroup = new THREE.Group();
      pilGroup.position.set(px, 0, pz);

      const bPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.48, 0.85), stoneMat);
      bPlinth.position.y = 0.24;
      bPlinth.castShadow = true;
      pilGroup.add(bPlinth);

      const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.68, 2.1, 0.68), this.materials.brickWall);
      shaft.position.y = 1.53;
      shaft.castShadow = true;
      pilGroup.add(shaft);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.2, 0.88), stoneMat);
      cap.position.y = 2.68;
      cap.castShadow = true;
      pilGroup.add(cap);

      // Carriage lantern
      const lanternBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.15, 0.12, 8), ironMat);
      lanternBase.position.y = 2.84;
      const lanternGlass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.12, 0.35, 6),
        new THREE.MeshStandardMaterial({
          color: 0xfef08a,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.55,
          roughness: 0.2,
          transparent: true,
          opacity: 0.85
        })
      );
      lanternGlass.position.y = 3.06;
      const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.16, 6), ironMat);
      lanternCap.position.y = 3.3;
      const goldBall = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), goldMat);
      goldBall.position.y = 3.42;
      pilGroup.add(lanternBase, lanternGlass, lanternCap, goldBall);

      return pilGroup;
    };

    // North Gate Stately Pillars & Open Wrought-Iron Gates
    [-3.6, 3.6].forEach(gx => {
      const pil = createGatePillar(gx, -F_BOUND);
      const isLeft = gx < 0;
      const gateLeaf = createOrnateGateLeaf(2.2, 2.3);
      gateLeaf.position.set(0, 0, 0);
      gateLeaf.rotation.y = isLeft ? -0.85 : 0.85 + Math.PI;
      pil.add(gateLeaf);
      parentGroup.add(pil);
    });

    // East Fence: opening at center (Z in -3.6 to 3.6)
    this.createDecorativeFenceLine(F_BOUND, -F_BOUND, F_BOUND, -3.6, parentGroup, obstacles);
    this.createDecorativeFenceLine(F_BOUND, 3.6, F_BOUND, F_BOUND, parentGroup, obstacles);

    // East Gate Stately Pillars & Open Gates
    [-3.6, 3.6].forEach(gz => {
      const pil = createGatePillar(F_BOUND, gz);
      const isTop = gz < 0;
      const gateLeaf = createOrnateGateLeaf(2.2, 2.3);
      gateLeaf.position.set(0, 0, 0);
      gateLeaf.rotation.y = isTop ? 0.7 + Math.PI / 2 : -0.7 - Math.PI / 2;
      pil.add(gateLeaf);
      parentGroup.add(pil);
    });

    // West Fence: opening at center (Z in -3.6 to 3.6)
    this.createDecorativeFenceLine(-F_BOUND, -F_BOUND, -F_BOUND, -3.6, parentGroup, obstacles);
    this.createDecorativeFenceLine(-F_BOUND, 3.6, -F_BOUND, F_BOUND, parentGroup, obstacles);

    // West Gate Stately Pillars & Open Gates
    [-3.6, 3.6].forEach(gz => {
      const pil = createGatePillar(-F_BOUND, gz);
      const isTop = gz < 0;
      const gateLeaf = createOrnateGateLeaf(2.2, 2.3);
      gateLeaf.position.set(0, 0, 0);
      gateLeaf.rotation.y = isTop ? -0.7 - Math.PI / 2 : 0.7 + Math.PI / 2;
      pil.add(gateLeaf);
      parentGroup.add(pil);
    });

    // 4 Grand Monumental Corner Pillars at (±F_BOUND, ±F_BOUND)
    [
      [-F_BOUND, -F_BOUND],
      [F_BOUND, -F_BOUND],
      [-F_BOUND, F_BOUND],
      [F_BOUND, F_BOUND]
    ].forEach(([cx, cz]) => {
      const cornerPillar = new THREE.Group();
      cornerPillar.position.set(cx, 0, cz);

      const base = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.6, 1.2), stoneMat);
      base.position.y = 0.3;
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.4, 0.95), pillarTrimMat);
      shaft.position.y = 1.8;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.35, 1.3), stoneMat);
      cap.position.y = 3.15;
      const globe = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.4 })
      );
      globe.position.y = 3.65;
      cornerPillar.add(base, shaft, cap, globe);
      parentGroup.add(cornerPillar);
    });

    // =========================================================================
    // 2. INNER SIDEWALK BETWEEN FENCE & ROAD (26.5m to 29.5m)
    // =========================================================================
    const innerWalkMat = this.materials.sidewalk;
    const curbMat = this.materials.curb;

    // 4 Inner sidewalk strips
    const southInnerWalk = new THREE.Mesh(new THREE.PlaneGeometry(62, 3.0), innerWalkMat);
    southInnerWalk.rotateX(-Math.PI / 2);
    southInnerWalk.position.set(0, 0.04, 28.0);
    southInnerWalk.receiveShadow = true;

    const northInnerWalk = new THREE.Mesh(new THREE.PlaneGeometry(62, 3.0), innerWalkMat);
    northInnerWalk.rotateX(-Math.PI / 2);
    northInnerWalk.position.set(0, 0.04, -28.0);
    northInnerWalk.receiveShadow = true;

    const eastInnerWalk = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 62), innerWalkMat);
    eastInnerWalk.rotateX(-Math.PI / 2);
    eastInnerWalk.position.set(28.0, 0.04, 0);
    eastInnerWalk.receiveShadow = true;

    const westInnerWalk = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 62), innerWalkMat);
    westInnerWalk.rotateX(-Math.PI / 2);
    westInnerWalk.position.set(-28.0, 0.04, 0);
    westInnerWalk.receiveShadow = true;

    parentGroup.add(southInnerWalk, northInnerWalk, eastInnerWalk, westInnerWalk);

    // Inner Curbs at ±29.5
    const southInnerCurb = new THREE.Mesh(new THREE.BoxGeometry(62, 0.16, 0.25), curbMat);
    southInnerCurb.position.set(0, 0.08, 29.5);
    const northInnerCurb = new THREE.Mesh(new THREE.BoxGeometry(62, 0.16, 0.25), curbMat);
    northInnerCurb.position.set(0, 0.08, -29.5);
    const eastInnerCurb = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.16, 62), curbMat);
    eastInnerCurb.position.set(29.5, 0.08, 0);
    const westInnerCurb = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.16, 62), curbMat);
    westInnerCurb.position.set(-29.5, 0.08, 0);
    parentGroup.add(southInnerCurb, northInnerCurb, eastInnerCurb, westInnerCurb);

    // Classic Street Lamps lining inner sidewalk
    [
      [-16, 28.2], [16, 28.2],
      [-16, -28.2], [16, -28.2],
      [28.2, -16], [28.2, 16],
      [-28.2, -16], [-28.2, 16]
    ].forEach(([lx, lz]) => {
      parentGroup.add(this.createClassicLampPost(lx, lz));
    });

    // Sidewalk Planter Boxes along inner sidewalk
    [
      [-11, 28.2], [11, 28.2],
      [-11, -28.2], [11, -28.2]
    ].forEach(([px, pz]) => {
      parentGroup.add(this.createSidewalkPlanterBox(px, pz));
    });

    // =========================================================================
    // 3. SURROUNDING 4-AVENUE RING ROADWAY (Width: 12.0m, Center at ±35.5m)
    // =========================================================================
    const roadMat = this.materials.roadAsphalt;
    const stripeMat = this.materials.roadStripe;
    const ROAD_C = 35.5; // centerline
    const ROAD_W = 12.0;

    // 4 Road Segments
    const southRoad = new THREE.Mesh(new THREE.PlaneGeometry(105, ROAD_W), roadMat);
    southRoad.rotateX(-Math.PI / 2);
    southRoad.position.set(0, 0.02, ROAD_C);
    southRoad.receiveShadow = true;

    const northRoad = new THREE.Mesh(new THREE.PlaneGeometry(105, ROAD_W), roadMat);
    northRoad.rotateX(-Math.PI / 2);
    northRoad.position.set(0, 0.02, -ROAD_C);
    northRoad.receiveShadow = true;

    const eastRoad = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_W, 105), roadMat);
    eastRoad.rotateX(-Math.PI / 2);
    eastRoad.position.set(ROAD_C, 0.02, 0);
    eastRoad.receiveShadow = true;

    const westRoad = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_W, 105), roadMat);
    westRoad.rotateX(-Math.PI / 2);
    westRoad.position.set(-ROAD_C, 0.02, 0);
    westRoad.receiveShadow = true;

    parentGroup.add(southRoad, northRoad, eastRoad, westRoad);

    // Double Center Dashed Divider Lines on South & North Roads
    for (let x = -48; x <= 48; x += 5.5) {
      if (Math.abs(x) < 4) continue; // gap for zebra crossing
      const stripeS = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.22), stripeMat);
      stripeS.rotateX(-Math.PI / 2);
      stripeS.position.set(x, 0.03, ROAD_C);

      const stripeN = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.22), stripeMat);
      stripeN.rotateX(-Math.PI / 2);
      stripeN.position.set(x, 0.03, -ROAD_C);

      parentGroup.add(stripeS, stripeN);
    }

    // Double Center Dashed Divider Lines on East & West Roads
    for (let z = -48; z <= 48; z += 5.5) {
      if (Math.abs(z) < 4) continue;
      const stripeE = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 2.8), stripeMat);
      stripeE.rotateX(-Math.PI / 2);
      stripeE.position.set(ROAD_C, 0.03, z);

      const stripeW = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 2.8), stripeMat);
      stripeW.rotateX(-Math.PI / 2);
      stripeW.position.set(-ROAD_C, 0.03, z);

      parentGroup.add(stripeE, stripeW);
    }

    // High-Contrast Zebra Crossings (Pedestrian Crosswalks) at the 4 Gates
    const zebraTex = ProceduralTextures.getZebraCrossing();
    const zebraMat = new THREE.MeshStandardMaterial({ map: zebraTex, roughness: 0.8 });

    // South Gate Zebra Crossing (across South Road)
    const southZebra = new THREE.Mesh(new THREE.PlaneGeometry(6.4, ROAD_W - 0.4), zebraMat);
    southZebra.rotateX(-Math.PI / 2);
    southZebra.position.set(0, 0.035, ROAD_C);
    southZebra.receiveShadow = true;

    // North Gate Zebra Crossing
    const northZebra = new THREE.Mesh(new THREE.PlaneGeometry(5.2, ROAD_W - 0.4), zebraMat);
    northZebra.rotateX(-Math.PI / 2);
    northZebra.position.set(0, 0.035, -ROAD_C);
    northZebra.receiveShadow = true;

    // East Gate Zebra Crossing
    const eastZebra = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_W - 0.4, 5.2), zebraMat);
    eastZebra.rotateX(-Math.PI / 2);
    eastZebra.position.set(ROAD_C, 0.035, 0);
    eastZebra.receiveShadow = true;

    // West Gate Zebra Crossing
    const westZebra = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_W - 0.4, 5.2), zebraMat);
    westZebra.rotateX(-Math.PI / 2);
    westZebra.position.set(-ROAD_C, 0.035, 0);
    westZebra.receiveShadow = true;

    parentGroup.add(southZebra, northZebra, eastZebra, westZebra);

    // 4 Corner Traffic Signal Poles at outer corners
    parentGroup.add(this.createTrafficSignalPole(-38, 38, -Math.PI / 4));
    parentGroup.add(this.createTrafficSignalPole(38, 38, Math.PI / 4));
    parentGroup.add(this.createTrafficSignalPole(38, -38, 3 * Math.PI / 4));
    parentGroup.add(this.createTrafficSignalPole(-38, -38, -3 * Math.PI / 4));

    // =========================================================================
    // 4. OUTER SIDEWALK & CITY ESPLANADE (41.5m to 48.0m)
    // =========================================================================
    const outerWalkMat = this.materials.sidewalk;
    const OUT_C = 44.75;
    const OUT_W = 6.5;

    const southOuterWalk = new THREE.Mesh(new THREE.PlaneGeometry(105, OUT_W), outerWalkMat);
    southOuterWalk.rotateX(-Math.PI / 2);
    southOuterWalk.position.set(0, 0.06, OUT_C);
    southOuterWalk.receiveShadow = true;

    const northOuterWalk = new THREE.Mesh(new THREE.PlaneGeometry(105, OUT_W), outerWalkMat);
    northOuterWalk.rotateX(-Math.PI / 2);
    northOuterWalk.position.set(0, 0.06, -OUT_C);
    northOuterWalk.receiveShadow = true;

    const eastOuterWalk = new THREE.Mesh(new THREE.PlaneGeometry(OUT_W, 105), outerWalkMat);
    eastOuterWalk.rotateX(-Math.PI / 2);
    eastOuterWalk.position.set(OUT_C, 0.06, 0);
    eastOuterWalk.receiveShadow = true;

    const westOuterWalk = new THREE.Mesh(new THREE.PlaneGeometry(OUT_W, 105), outerWalkMat);
    westOuterWalk.rotateX(-Math.PI / 2);
    westOuterWalk.position.set(-OUT_C, 0.06, 0);
    westOuterWalk.receiveShadow = true;

    parentGroup.add(southOuterWalk, northOuterWalk, eastOuterWalk, westOuterWalk);

    // Outer Curbs at ±41.5
    const southOuterCurb = new THREE.Mesh(new THREE.BoxGeometry(105, 0.16, 0.25), curbMat);
    southOuterCurb.position.set(0, 0.08, 41.5);
    const northOuterCurb = new THREE.Mesh(new THREE.BoxGeometry(105, 0.16, 0.25), curbMat);
    northOuterCurb.position.set(0, 0.08, -41.5);
    const eastOuterCurb = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.16, 105), curbMat);
    eastOuterCurb.position.set(41.5, 0.08, 0);
    const westOuterCurb = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.16, 105), curbMat);
    westOuterCurb.position.set(-41.5, 0.08, 0);
    parentGroup.add(southOuterCurb, northOuterCurb, eastOuterCurb, westOuterCurb);

    // Street Trees lining outer sidewalks
    [-38, -24, 24, 38].forEach(tx => {
      parentGroup.add(this.createTree(tx, 45.2, 1.25));
      parentGroup.add(this.createTree(tx, -45.2, 1.25));
    });
    [-38, -24, 24, 38].forEach(tz => {
      parentGroup.add(this.createTree(45.2, tz, 1.25));
      parentGroup.add(this.createTree(-45.2, tz, 1.25));
    });

    // Street Lamps along outer sidewalks
    [-30, -10, 10, 30].forEach(lx => {
      parentGroup.add(this.createClassicLampPost(lx, 42.5));
      parentGroup.add(this.createClassicLampPost(lx, -42.5));
    });

    // Bus Stop Shelters
    parentGroup.add(this.createBusStopShelter(18, 44.5, 0));
    parentGroup.add(this.createBusStopShelter(44.5, -14, Math.PI / 2));

    // Directional Street Signs
    parentGroup.add(this.createStreetSignpost(7.5, 42.2, 0));
    parentGroup.add(this.createStreetSignpost(42.2, 7.5, Math.PI / 2));

    // Bicycle Parking Racks
    parentGroup.add(this.createBicycleParking(-18, 44.5, 0));
    parentGroup.add(this.createBicycleParking(44.5, 18, Math.PI / 2));

    // Pedestrian Guardrails along outer curbs
    parentGroup.add(this.createPedestrianGuardRail(-6, 41.8, 6.0));
    parentGroup.add(this.createPedestrianGuardRail(6, 41.8, 6.0));

    // Parked Cars in marked curb bays
    parentGroup.add(this.createParkedCar(-14, 39.8, 0, 0xdc2626)); // Red sedan
    parentGroup.add(this.createParkedCar(26, 39.8, 0, 0x2563eb)); // Blue car
    parentGroup.add(this.createParkedCar(39.8, 14, Math.PI / 2, 0xfacc15)); // Yellow city taxi
    parentGroup.add(this.createParkedCar(-39.8, -12, Math.PI / 2, 0x059669)); // Green wagon
    parentGroup.add(this.createParkedCar(14, -39.8, 0, 0xf8fafc)); // White SUV

    // =========================================================================
    // 5. SURROUNDING CITY BLOCKS & ARCHITECTURE (Z > 48, X > 48, etc.)
    // =========================================================================

    // A. SOUTH COMMERCIAL BOULEVARD: Cafe, Minimarket, Apartments
    parentGroup.add(this.createCafeBuilding(-13, 54, 0));
    parentGroup.add(this.createMinimarketBuilding(9, 54, 0));
    parentGroup.add(this.createModernApartment(28, 56, 0));

    // Environmental Billboard facing South Gate
    const billboardTex = ProceduralTextures.getCityBillboard();
    const bbMat = new THREE.MeshStandardMaterial({ map: billboardTex, roughness: 0.35 });
    const bbMesh = new THREE.Mesh(new THREE.BoxGeometry(6.2, 3.2, 0.15), bbMat);
    bbMesh.position.set(-2, 3.8, 53.5);
    bbMesh.castShadow = true;

    // Billboard Steel Legs
    [-2.2, 2.2].forEach(bx => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.5, 8), this.materials.metalAluminum);
      leg.position.set(bx, 1.25, 53.5);
      parentGroup.add(leg);
    });
    parentGroup.add(bbMesh);

    // B. EAST COMMERCIAL QUARTER: 6-Story Office Tower & Transit Plaza
    const officeTower = this.createSkylineTower(60, 0, 16, 16, 26, 0x0284c7);
    parentGroup.add(officeTower);

    const deptStore = new THREE.Mesh(
      new THREE.BoxGeometry(15, 10, 14),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.6 })
    );
    deptStore.position.set(58, 5, -24);
    deptStore.castShadow = true;
    parentGroup.add(deptStore);

    // C. NORTH CIVIC & CULTURAL QUARTER: Public Library & Clock Tower
    parentGroup.add(this.createCivicLibrary(0, -56, Math.PI));
    parentGroup.add(this.createClockTower(20, -54));

    // D. WEST RESIDENTIAL ROW: Modern Indonesian Townhouses
    const houseColors = [0xfde047, 0xbae6fd, 0xfbcfe8, 0xd9f99d];
    [-24, -8, 8, 24].forEach((hz, idx) => {
      const house = new THREE.Group();
      house.position.set(-56, 0, hz);

      const hBody = new THREE.Mesh(
        new THREE.BoxGeometry(11, 5.5, 10),
        new THREE.MeshStandardMaterial({ color: houseColors[idx], roughness: 0.65 })
      );
      hBody.position.y = 2.75;
      hBody.castShadow = true;
      house.add(hBody);

      const hRoof = new THREE.Mesh(new THREE.ConeGeometry(8.5, 3.2, 4), this.materials.roofTile);
      hRoof.rotateY(Math.PI / 4);
      hRoof.position.y = 7.0;
      hRoof.scale.set(1.3, 1, 1.2);
      hRoof.castShadow = true;
      house.add(hRoof);

      // Veranda & front garden tree
      const tree = this.createTree(7.5, 0, 1.15);
      house.add(tree);

      parentGroup.add(house);
    });

    // E. DISTANT SKYLINE & HORIZON SKYSCRAPERS (beyond 80m)
    const skylineData: [number, number, number, number, number, number][] = [
      [-65, 75, 14, 14, 38, 0x334155],
      [0, 85, 18, 18, 44, 0x1e293b],
      [65, 75, 16, 16, 40, 0x475569],
      [80, 40, 15, 15, 36, 0x0f172a],
      [85, -35, 18, 18, 46, 0x1e3a8a],
      [75, -75, 16, 16, 38, 0x334155],
      [-35, -85, 20, 20, 48, 0x1e293b],
      [-75, -75, 16, 16, 42, 0x0f172a],
      [-85, 0, 15, 15, 36, 0x334155],
      [-75, 45, 14, 14, 32, 0x475569]
    ];

    skylineData.forEach(([sx, sz, w, d, h, col]) => {
      parentGroup.add(this.createSkylineTower(sx, sz, w, d, h, col));
    });

    // Distant Rolling Emerald Hills in the backdrop
    const hillMat = new THREE.MeshStandardMaterial({
      color: 0x166534,
      roughness: 0.95
    });
    [
      [-95, -110, 45, 26],
      [0, -125, 60, 32],
      [95, -110, 45, 26]
    ].forEach(([hx, hz, rad, ht]) => {
      const hill = new THREE.Mesh(new THREE.ConeGeometry(rad, ht, 24), hillMat);
      hill.position.set(hx, ht / 2 - 2, hz);
      parentGroup.add(hill);
    });

    // =========================================================================
    // 6. ANIMATED TRAFFIC SIMULATION VEHICLES ON RING ROAD
    // =========================================================================
    const animatedVehicles: AnimatedParkVehicle[] = [];

    const carConfigs = [
      { color: 0xfacc15, speed: 10.5, clockwise: true, radius: 38.2, dist: 25 }, // Yellow Taxi (outer lane)
      { color: 0xdc2626, speed: 12.0, clockwise: true, radius: 38.2, dist: 165 }, // Crimson Sedan (outer lane)
      { color: 0x2563eb, speed: 10.0, clockwise: false, radius: 32.8, dist: 45 }, // Blue Sedan (inner lane)
      { color: 0x059669, speed: 9.0, clockwise: false, radius: 32.8, dist: 185 }, // Green Delivery Van (inner lane)
      { color: 0xf8fafc, speed: 11.0, clockwise: false, radius: 32.8, dist: 110 } // Pearl White SUV (inner lane)
    ];

    carConfigs.forEach(cfg => {
      const carGroup = this.createParkedCar(0, 0, 0, cfg.color);
      const tf = this.getRingRoadCarTransform(cfg.dist, cfg.radius, cfg.clockwise);
      carGroup.position.set(tf.x, 0, tf.z);
      carGroup.rotation.y = tf.heading;
      parentGroup.add(carGroup);

      animatedVehicles.push({
        mesh: carGroup,
        speed: cfg.speed,
        clockwise: cfg.clockwise,
        distance: cfg.dist,
        laneRadius: cfg.radius,
        wheelMeshes: []
      });
    });

    return animatedVehicles;
  }

  // =========================================================================
  // 7. ENVIRONMENT 1: RUANG KELAS BAHASA JAWA (SEKOLAH)
  // =========================================================================
  public static buildClassroomEnvironment(parentGroup: THREE.Group): {
    obstacles: BoundingBox2D[];
    interactables: THREE.Object3D[];
    blackboardGroup: THREE.Group;
    teacherDeskPos: THREE.Vector3;
    playerDeskPos: THREE.Vector3;
  } {
    const obstacles: BoundingBox2D[] = [];
    const interactables: THREE.Object3D[] = [];
    const classroomGroup = new THREE.Group();

    // 1. Classroom Floor (polished tiles)
    const floorGeo = new THREE.PlaneGeometry(20, 16);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xeadcc9,
      roughness: 0.35,
      metalness: 0.05
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    classroomGroup.add(floor);

    // 2. Classroom Walls (Textured Masonry Plaster & Teak Wainscoting)
    const schoolWallTex = ProceduralTextures.getSchoolWallTexture();
    schoolWallTex.repeat.set(5, 2);

    const schoolWainscotTex = ProceduralTextures.getSchoolWainscotTexture();
    schoolWainscotTex.repeat.set(6, 1);

    const wallMat = new THREE.MeshStandardMaterial({
      map: schoolWallTex,
      roughness: 0.68,
      metalness: 0.04
    });
    const wainscotMat = new THREE.MeshStandardMaterial({
      map: schoolWainscotTex,
      roughness: 0.45,
      metalness: 0.08
    });
    const woodMoldingMat = new THREE.MeshStandardMaterial({ color: 0x3d1a04, roughness: 0.45 });

    // Front Wall (Z = -7.5) with blackboard
    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(20, 4.5, 0.4), wallMat);
    frontWall.position.set(0, 2.25, -7.7);
    const frontWainscot = new THREE.Mesh(new THREE.BoxGeometry(20, 1.2, 0.45), wainscotMat);
    frontWainscot.position.set(0, 0.6, -7.68);
    const frontRail = new THREE.Mesh(new THREE.BoxGeometry(20, 0.08, 0.06), woodMoldingMat);
    frontRail.position.set(0, 1.22, -7.42);
    classroomGroup.add(frontWall, frontWainscot, frontRail);
    obstacles.push({ minX: -10, maxX: 10, minZ: -8.0, maxZ: -7.4 });

    // Back Wall (Z = 7.7) - Seamless masonry with exact rough opening for the door (X: 4.75 to 6.25)
    // Left segment: X from -10 to 4.75 (width 14.75m, center X = -2.625)
    const backWallL = new THREE.Mesh(new THREE.BoxGeometry(14.75, 4.5, 0.4), wallMat);
    backWallL.position.set(-2.625, 2.25, 7.7);

    // Right segment: X from 6.25 to 10 (width 3.75m, center X = 8.125)
    const backWallR = new THREE.Mesh(new THREE.BoxGeometry(3.75, 4.5, 0.4), wallMat);
    backWallR.position.set(8.125, 2.25, 7.7);

    // Lintel wall directly above the door opening: X from 4.75 to 6.25, Y from 2.80 to 4.50 (height 1.70m, center Y = 3.65)
    const doorLintel = new THREE.Mesh(new THREE.BoxGeometry(1.50, 1.70, 0.4), wallMat);
    doorLintel.position.set(5.5, 3.65, 7.7);

    // Teak wainscoting on back walls matching the classroom interior
    const backWainscotL = new THREE.Mesh(new THREE.BoxGeometry(14.75, 1.2, 0.45), wainscotMat);
    backWainscotL.position.set(-2.625, 0.6, 7.68);
    const backRailL = new THREE.Mesh(new THREE.BoxGeometry(14.75, 0.08, 0.06), woodMoldingMat);
    backRailL.position.set(-2.625, 1.22, 7.42);

    const backWainscotR = new THREE.Mesh(new THREE.BoxGeometry(3.75, 1.2, 0.45), wainscotMat);
    backWainscotR.position.set(8.125, 0.6, 7.68);
    const backRailR = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.08, 0.06), woodMoldingMat);
    backRailR.position.set(8.125, 1.22, 7.42);

    classroomGroup.add(
      backWallL, backWallR, doorLintel,
      backWainscotL, backWainscotR, backRailL, backRailR
    );

    // =========================================================================
    // PINTU DI BELAKANG KELAS (SEAMLESS INDONESIAN SCHOOL WOODEN DOOR & KUSEN)
    // =========================================================================
    const doorFrameMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.5 });
    const doorHandleMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.85, roughness: 0.2 });
    const brassFinialMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.9, roughness: 0.2 });

    // 1. Timber Door Frame (Kusen Pintu Kayu Jati - Fits tightly into 1.50m x 2.80m opening)
    // Left jamb: X = 4.80, thickness 0.10m
    const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.10, 2.80, 0.44), doorFrameMat);
    frameL.position.set(4.80, 1.40, 7.70);
    // Right jamb: X = 6.20, thickness 0.10m
    const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.10, 2.80, 0.44), doorFrameMat);
    frameR.position.set(6.20, 1.40, 7.70);
    // Top frame header: Y = 2.75, thickness 0.10m
    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.10, 0.44), doorFrameMat);
    frameTop.position.set(5.50, 2.75, 7.70);
    // Transom mid-rail: Y = 2.30, separating door leaf and ventilation louver
    const frameTransom = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.08, 0.42), doorFrameMat);
    frameTransom.position.set(5.50, 2.30, 7.70);
    // Threshold sill at floor level
    const sill = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.04, 0.44), doorFrameMat);
    sill.position.set(5.50, 0.02, 7.70);

    // Decorative architrave / casing trim on the classroom interior face (seals any seam)
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x3d1a04, roughness: 0.45 });
    const trimL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.84, 0.04), trimMat);
    trimL.position.set(4.71, 1.40, 7.46);
    const trimR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.84, 0.04), trimMat);
    trimR.position.set(6.29, 1.40, 7.46);
    const trimTop = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.08, 0.04), trimMat);
    trimTop.position.set(5.50, 2.82, 7.46);

    // 2. Transom Ventilation Louvers above Door (Ventilasi Kisi-kisi Kayu Khas Sekolah)
    const ventBacking = new THREE.Mesh(
      new THREE.BoxGeometry(1.30, 0.36, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.9 })
    );
    ventBacking.position.set(5.50, 2.52, 7.70);
    classroomGroup.add(ventBacking);

    [2.39, 2.47, 2.55, 2.63].forEach((vy) => {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.02, 0.16), doorFrameMat);
      slat.position.set(5.50, vy, 7.68);
      slat.rotation.x = 0.35;
      classroomGroup.add(slat);
    });

    // 3. Door Leaf with Authentic School Door Texture (Sign, frosted glass, beveled panels)
    const doorTex = ProceduralTextures.getPintuKelasTexture();
    const doorLeafMat = new THREE.MeshStandardMaterial({
      map: doorTex,
      roughness: 0.42,
      metalness: 0.05
    });
    const doorBackMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.55 });
    const doorMaterials = [
      doorFrameMat, // +X
      doorFrameMat, // -X
      doorFrameMat, // +Y
      doorFrameMat, // -Y
      doorBackMat,  // +Z (Corridor facing)
      doorLeafMat   // -Z (Classroom facing)
    ];
    // Exact inner dimension: width 1.30m, height 2.24m (from Y=0.04 to Y=2.26)
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.30, 2.22, 0.06), doorMaterials);
    doorLeaf.position.set(5.50, 1.15, 7.65);
    doorLeaf.castShadow = true;

    // 4. Brushed Silver Lever Handle & Escutcheon Plate
    const handlePlate = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.22, 0.015), doorHandleMat);
    handlePlate.position.set(4.96, 1.05, 7.60);
    const handleLever = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.035), doorHandleMat);
    handleLever.position.set(5.03, 1.08, 7.57);
    const keyHole = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.02, 8), new THREE.MeshBasicMaterial({ color: 0x09090b }));
    keyHole.rotation.x = Math.PI / 2;
    keyHole.position.set(4.96, 0.99, 7.60);

    classroomGroup.add(frameL, frameR, frameTop, frameTransom, sill, trimL, trimR, trimTop, doorLeaf, handlePlate, handleLever, keyHole);

    // 5. Exterior School Corridor Backdrop behind Back Wall (Selasar Sekolah)
    // Ensures looking outside or through windows sees a real school corridor instead of a void
    const corridorFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 4),
      new THREE.MeshStandardMaterial({ color: 0xd6d3cc, roughness: 0.7 })
    );
    corridorFloor.rotation.x = -Math.PI / 2;
    corridorFloor.position.set(0, 0.01, 9.7);
    const corridorCeiling = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 4),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 })
    );
    corridorCeiling.rotation.x = Math.PI / 2;
    corridorCeiling.position.set(0, 4.5, 9.7);
    const corridorRailing = new THREE.Mesh(
      new THREE.BoxGeometry(24, 1.0, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x543015, roughness: 0.6 })
    );
    corridorRailing.position.set(0, 0.5, 11.6);
    classroomGroup.add(corridorFloor, corridorCeiling, corridorRailing);

    // Solid collision boundary across the entire back wall
    obstacles.push({ minX: -10, maxX: 10, minZ: 7.4, maxZ: 8.0 });

    // Left Wall (X = -9.5) with Windows overlooking school trees
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.5, 16), wallMat);
    leftWall.position.set(-9.7, 2.25, 0);
    const leftWainscot = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.2, 16), wainscotMat);
    leftWainscot.position.set(-9.68, 0.6, 0);
    const leftRail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 16), woodMoldingMat);
    leftRail.position.set(-9.42, 1.22, 0);
    classroomGroup.add(leftWall, leftWainscot, leftRail);
    obstacles.push({ minX: -10, maxX: -9.4, minZ: -8, maxZ: 8 });

    // Classroom Windows along Left Wall with Fabric Curtains (Tirai Jendela Kelas)
    const curtainMat = new THREE.MeshStandardMaterial({
      color: 0x93c5fd, // Soft pastel sky blue classroom curtains
      roughness: 0.8,
      side: THREE.DoubleSide
    });
    const rodMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.8, roughness: 0.3 });

    for (let wz = -4.5; wz <= 4.5; wz += 4.5) {
      const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.5, 2.0, 3.2), this.materials.windowFrame);
      winFrame.position.set(-9.6, 2.3, wz);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.8, 3.0), this.materials.glassWindow);
      glass.position.set(-9.6, 2.3, wz);
      classroomGroup.add(winFrame, glass);

      // Curtain Rod across top of window
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 3.4, 8), rodMat);
      rod.position.set(-9.44, 3.35, wz);
      rod.rotation.x = Math.PI / 2;

      // Curtain Left Panel (gathered drapery)
      const curtainL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.1, 0.38), curtainMat);
      curtainL.position.set(-9.44, 2.25, wz - 1.55);
      // Curtain Right Panel (gathered drapery)
      const curtainR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.1, 0.38), curtainMat);
      curtainR.position.set(-9.44, 2.25, wz + 1.55);

      // Curtain tie-back sash bands
      const tieL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.40), rodMat);
      tieL.position.set(-9.44, 2.0, wz - 1.55);
      const tieR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.40), rodMat);
      tieR.position.set(-9.44, 2.0, wz + 1.55);

      classroomGroup.add(rod, curtainL, curtainR, tieL, tieR);
    }

    // =========================================================================
    // POSTER DI DINDING KIRI (POSTER AKSARA JAWA & PARIBASAN BUDAYA)
    // =========================================================================
    // Poster 1: Pasinaon Aksara Jawa (Nglegena 20 Carakan & Unggah-Ungguh)
    const posterAksaraFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 1.95, 1.35),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.5 })
    );
    posterAksaraFrame.position.set(-9.48, 2.45, -2.25);
    const posterAksaraSurface = new THREE.Mesh(
      new THREE.PlaneGeometry(1.25, 1.85),
      new THREE.MeshStandardMaterial({
        map: ProceduralTextures.getPosterAksaraJawaTexture(),
        roughness: 0.4,
        side: THREE.DoubleSide
      })
    );
    posterAksaraSurface.position.set(-9.45, 2.45, -2.25);
    posterAksaraSurface.rotation.y = Math.PI / 2;
    classroomGroup.add(posterAksaraFrame, posterAksaraSurface);

    // Poster 2: Paribasan, Wewaler & Tembang Macapat Basa Jawa
    const posterBudayaFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 1.95, 1.35),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.5 })
    );
    posterBudayaFrame.position.set(-9.48, 2.45, 2.25);
    const posterBudayaSurface = new THREE.Mesh(
      new THREE.PlaneGeometry(1.25, 1.85),
      new THREE.MeshStandardMaterial({
        map: ProceduralTextures.getPosterBudayaJawaTexture(),
        roughness: 0.4,
        side: THREE.DoubleSide
      })
    );
    posterBudayaSurface.position.set(-9.45, 2.45, 2.25);
    posterBudayaSurface.rotation.y = Math.PI / 2;
    classroomGroup.add(posterBudayaFrame, posterBudayaSurface);

    // Right Wall (X = 9.5)
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.5, 16), wallMat);
    rightWall.position.set(9.7, 2.25, 0);
    const rightWainscot = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.2, 16), wainscotMat);
    rightWainscot.position.set(9.68, 0.6, 0);
    const rightRail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 16), woodMoldingMat);
    rightRail.position.set(9.42, 1.22, 0);
    classroomGroup.add(rightWall, rightWainscot, rightRail);
    obstacles.push({ minX: 9.4, maxX: 10, minZ: -8, maxZ: 8 });

    // =========================================================================
    // PAJANGAN DINDING KANAN KELAS (PETA INDONESIA, PAPAN INFORMASI, POSTER PANCASILA)
    // =========================================================================
    // 1. Papan Informasi Kelas V (Jadwal Pelajaran & Jadwal Piket Kebersihan)
    const infoBoardFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 1.65, 3.1),
      new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.4, roughness: 0.4 })
    );
    infoBoardFrame.position.set(9.48, 2.45, -4.2);
    const infoBoardSurface = new THREE.Mesh(
      new THREE.PlaneGeometry(3.0, 1.55),
      new THREE.MeshStandardMaterial({
        map: ProceduralTextures.getPapanInformasiKelasTexture(),
        roughness: 0.35,
        side: THREE.DoubleSide
      })
    );
    infoBoardSurface.position.set(9.45, 2.45, -4.2);
    infoBoardSurface.rotation.y = -Math.PI / 2;
    classroomGroup.add(infoBoardFrame, infoBoardSurface);

    // 2. Peta Indonesia Sabang-Merauke (Official Wall Map of Indonesia)
    const mapFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 2.15, 3.9),
      new THREE.MeshStandardMaterial({ color: 0x543015, roughness: 0.5 })
    );
    mapFrame.position.set(9.48, 2.45, 0.2);
    const mapSurface = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 2.05),
      new THREE.MeshStandardMaterial({
        map: ProceduralTextures.getPetaIndonesiaTexture(),
        roughness: 0.35,
        side: THREE.DoubleSide
      })
    );
    mapSurface.position.set(9.45, 2.45, 0.2);
    mapSurface.rotation.y = -Math.PI / 2;
    classroomGroup.add(mapFrame, mapSurface);

    // 3. Poster 5 Sila Pancasila
    const posterPancasilaFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 2.05, 1.4),
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.4 })
    );
    posterPancasilaFrame.position.set(9.48, 2.45, 4.4);
    const posterPancasilaSurface = new THREE.Mesh(
      new THREE.PlaneGeometry(1.3, 1.95),
      new THREE.MeshStandardMaterial({
        map: ProceduralTextures.getPosterPancasilaTexture(),
        roughness: 0.35,
        side: THREE.DoubleSide
      })
    );
    posterPancasilaSurface.position.set(9.45, 2.45, 4.4);
    posterPancasilaSurface.rotation.y = -Math.PI / 2;
    classroomGroup.add(posterPancasilaFrame, posterPancasilaSurface);

    // Ceiling with recessed lights
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(20, 16), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }));
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = 4.5;
    classroomGroup.add(ceiling);

    // 3. FRONT BLACKBOARD (Papan Tulis Aksara Jawa) - INTERACTABLE
    const blackboardGroup = new THREE.Group();
    const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(8.2, 2.4, 0.12), new THREE.MeshStandardMaterial({ color: 0x3d2714, roughness: 0.4 }));
    boardFrame.position.set(0, 2.3, -7.4);

    const boardMat = new THREE.MeshStandardMaterial({
      map: ProceduralTextures.getAksaraBlackboard(),
      roughness: 0.45,
      side: THREE.DoubleSide
    });
    const boardSurface = new THREE.Mesh(new THREE.PlaneGeometry(8.0, 2.2), boardMat);
    boardSurface.position.set(0, 2.3, -7.33);

    // Chalk tray & erasers
    const chalkTray = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.08, 0.2), new THREE.MeshStandardMaterial({ color: 0x543015 }));
    chalkTray.position.set(0, 1.15, -7.25);
    const eraser = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.12), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
    eraser.position.set(1.5, 1.22, -7.25);

    blackboardGroup.add(boardFrame, boardSurface, chalkTray, eraser);

    // Large invisible trigger box for easy proximity & raycast targeting in front of board
    const boardTrigger = new THREE.Mesh(
      new THREE.BoxGeometry(8.4, 2.6, 2.4),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    boardTrigger.position.set(0, 2.2, -6.8);

    const blackboardUserData = {
      interactable: true,
      type: 'blackboard',
      id: 'aksara_board',
      title: 'Papan Tulis Aksara Jawa',
      prompt: 'Pencet [E] Kanggo Njangkepi Aksara Jawa'
    };
    boardSurface.userData = blackboardUserData;
    boardTrigger.userData = blackboardUserData;

    interactables.push(boardSurface, boardTrigger);
    classroomGroup.add(blackboardGroup, boardTrigger);

    // =========================================================================
    // DEKORASI DINDING DEPAN KELAS (JAM DINDING, GARUDA, PRESIDEN, WAPRES & SEMBOYAN)
    // =========================================================================
    // 1. Jam Dinding Kelas (Round School Wall Clock at 08:15)
    const clockGroup = new THREE.Group();
    const clockRim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.38, 0.06, 32),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3 })
    );
    clockRim.rotation.x = Math.PI / 2;
    const clockFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.35, 32),
      new THREE.MeshStandardMaterial({
        map: ProceduralTextures.getSchoolClockTexture(),
        roughness: 0.25,
        side: THREE.DoubleSide
      })
    );
    clockFace.position.set(0, 0, 0.032);
    clockGroup.add(clockRim, clockFace);
    clockGroup.position.set(0, 4.22, -7.44);
    classroomGroup.add(clockGroup);

    // 2. Lambang Garuda Pancasila Emas & Pita Bhinneka Tunggal Ika
    const garudaGroup = new THREE.Group();
    const garudaShield = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 0.85, 0.06),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.2 })
    );
    // 3D Eagle wings & head accents
    const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 0.05), new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.8 }));
    wingL.position.set(-0.48, 0.1, 0);
    wingL.rotation.z = 0.35;
    const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 0.05), new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.8 }));
    wingR.position.set(0.48, 0.1, 0);
    wingR.rotation.z = -0.35;
    // Bhinneka Tunggal Ika Banner ribbon
    const ribbon = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.12, 0.04), new THREE.MeshStandardMaterial({ color: 0xffffff }));
    ribbon.position.set(0, -0.42, 0.02);
    garudaGroup.add(garudaShield, wingL, wingR, ribbon);
    garudaGroup.position.set(0, 3.65, -7.42);
    classroomGroup.add(garudaGroup);

    // 3. Foto Resmi Presiden RI (Sebelah Kiri Garuda)
    const presGroup = new THREE.Group();
    const presFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.74, 0.96, 0.05),
      new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.75, roughness: 0.3 })
    );
    const presPhotoSurface = new THREE.Mesh(
      new THREE.PlaneGeometry(0.66, 0.88),
      new THREE.MeshStandardMaterial({
        map: ProceduralTextures.getPresidenPortraitTexture(true),
        roughness: 0.35,
        side: THREE.DoubleSide
      })
    );
    presPhotoSurface.position.set(0, 0, 0.028);
    presGroup.add(presFrame, presPhotoSurface);
    presGroup.position.set(-2.2, 3.65, -7.42);
    classroomGroup.add(presGroup);

    // 4. Foto Resmi Wakil Presiden RI (Sebelah Kanan Garuda)
    const vpGroup = new THREE.Group();
    const vpFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.74, 0.96, 0.05),
      new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.75, roughness: 0.3 })
    );
    const vpPhotoSurface = new THREE.Mesh(
      new THREE.PlaneGeometry(0.66, 0.88),
      new THREE.MeshStandardMaterial({
        map: ProceduralTextures.getPresidenPortraitTexture(false),
        roughness: 0.35,
        side: THREE.DoubleSide
      })
    );
    vpPhotoSurface.position.set(0, 0, 0.028);
    vpGroup.add(vpFrame, vpPhotoSurface);
    vpGroup.position.set(2.2, 3.65, -7.42);
    classroomGroup.add(vpGroup);

    // 5. Educational Motto Banner: "TUT WURI HANDAYANI"
    const bannerBoard = new THREE.Mesh(
      new THREE.BoxGeometry(7.6, 0.28, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.4 })
    );
    bannerBoard.position.set(0, 4.38, -7.44);
    classroomGroup.add(bannerBoard);

    // 6. Tiang Bendera Merah Putih di Sudut Depan Kanan Kelas
    const flagGroup = new THREE.Group();
    const flagBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.15, 16), doorFrameMat);
    flagBase.position.set(0, 0.075, 0);
    const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.9, 12), doorFrameMat);
    flagPole.position.set(0, 1.5, 0);
    const flagFinial = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), brassFinialMat);
    flagFinial.position.set(0, 2.95, 0);

    // Red cloth top half
    const flagRed = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.28, 0.02), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.7 }));
    flagRed.position.set(0.48, 2.68, 0);
    // White cloth bottom half
    const flagWhite = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.28, 0.02), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 }));
    flagWhite.position.set(0.48, 2.40, 0);

    flagGroup.add(flagBase, flagPole, flagFinial, flagRed, flagWhite);
    flagGroup.position.set(7.6, 0, -6.6);
    classroomGroup.add(flagGroup);
    obstacles.push({ minX: 7.3, maxX: 8.2, minZ: -7.0, maxZ: -6.2 });

    // =========================================================================
    // DETAIL TAMBAHAN: LEMARI BUKU/ARSIP, RAK BUKU SISWA, MADING & TEMPAT SAMPAH
    // =========================================================================
    // A. Lemari Penyimpanan Buku & Arsip Guru di Sudut Depan Kanan
    const cabinetMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.5 });
    const cabinet = new THREE.Group();
    const cabBody = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.6, 0.65), cabinetMat);
    cabBody.position.set(0, 1.3, 0);
    cabBody.castShadow = true;
    // Beveled door moldings
    [-0.38, 0.38].forEach(dx => {
      const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.68, 2.4, 0.04), new THREE.MeshStandardMaterial({ color: 0x543015 }));
      doorPanel.position.set(dx, 1.3, 0.33);
      const cabHandle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.04), brassFinialMat);
      cabHandle.position.set(dx + (dx < 0 ? 0.28 : -0.28), 1.3, 0.36);
      cabinet.add(doorPanel, cabHandle);
    });
    cabinet.add(cabBody);
    cabinet.position.set(8.6, 0, -6.6);
    classroomGroup.add(cabinet);
    obstacles.push({ minX: 7.7, maxX: 9.4, minZ: -7.0, maxZ: -6.0 });

    // B. Pojok Baca / Rak Buku di Belakang Kelas (Sisi Kiri Dinding Belakang)
    const bookShelfMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.55 });
    const bookShelf = new THREE.Group();
    const shelfBack = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.8, 0.04), bookShelfMat);
    shelfBack.position.set(0, 0.9, 0.2);
    const shelfSidesL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.8, 0.44), bookShelfMat);
    shelfSidesL.position.set(-1.4, 0.9, 0);
    const shelfSidesR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.8, 0.44), bookShelfMat);
    shelfSidesR.position.set(1.4, 0.9, 0);
    bookShelf.add(shelfBack, shelfSidesL, shelfSidesR);

    // 4 Horizontal shelf planks
    [0.05, 0.6, 1.15, 1.7].forEach(sy => {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.04, 0.44), bookShelfMat);
      plank.position.set(0, sy, 0);
      bookShelf.add(plank);
    });

    // Rows of Colorful 3D Books on shelves
    const bookColors = [0xdc2626, 0x2563eb, 0x16a34a, 0xd97706, 0x9333ea, 0x0891b2];
    [0.6, 1.15].forEach(shelfY => {
      for (let bx = -1.25; bx <= 1.25; bx += 0.14) {
        const bookH = 0.32 + (Math.sin(bx * 7) * 0.08);
        const bookD = 0.28;
        const bColor = bookColors[Math.abs(Math.floor(bx * 10)) % bookColors.length];
        const bookMesh = new THREE.Mesh(
          new THREE.BoxGeometry(0.10, bookH, bookD),
          new THREE.MeshStandardMaterial({ color: bColor, roughness: 0.5 })
        );
        bookMesh.position.set(bx, shelfY + bookH / 2 + 0.02, 0.02);
        bookShelf.add(bookMesh);
      }
    });
    bookShelf.position.set(-6.0, 0, 7.25);
    classroomGroup.add(bookShelf);
    obstacles.push({ minX: -7.5, maxX: -4.5, minZ: 6.9, maxZ: 7.6 });

    // C. Majalah Dinding Siswa (Mading Kreatif Kelas V di Atas Rak Buku Belakang)
    const madingFrame = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 1.45, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x543015, roughness: 0.5 })
    );
    madingFrame.position.set(-6.0, 3.05, 7.48);
    const madingSurface = new THREE.Mesh(
      new THREE.PlaneGeometry(2.7, 1.35),
      new THREE.MeshStandardMaterial({
        map: ProceduralTextures.getMadingTexture(),
        roughness: 0.5,
        side: THREE.DoubleSide
      })
    );
    madingSurface.position.set(-6.0, 3.05, 7.45);
    classroomGroup.add(madingFrame, madingSurface);

    // D. Tempat Sampah Sekolah (Organik Hijau & Anorganik Kuning di Sudut Dekat Pintu)
    const binGeo = new THREE.CylinderGeometry(0.20, 0.17, 0.65, 16);
    const binOrganik = new THREE.Mesh(binGeo, new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.4 }));
    binOrganik.position.set(3.2, 0.325, 7.2);
    binOrganik.castShadow = true;
    const lidOrganik = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 16), new THREE.MeshStandardMaterial({ color: 0x14532d }));
    lidOrganik.position.set(3.2, 0.68, 7.2);

    const binAnorganik = new THREE.Mesh(binGeo, new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.4 }));
    binAnorganik.position.set(3.7, 0.325, 7.2);
    binAnorganik.castShadow = true;
    const lidAnorganik = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 16), new THREE.MeshStandardMaterial({ color: 0xa16207 }));
    lidAnorganik.position.set(3.7, 0.68, 7.2);

    classroomGroup.add(binOrganik, lidOrganik, binAnorganik, lidAnorganik);
    obstacles.push({ minX: 2.9, maxX: 4.0, minZ: 6.9, maxZ: 7.5 });

    // E. Tanaman Hias Sudut Ruangan (Tanaman Pot Indoor)
    // Plant 1 in Front-Left corner
    const classPlant1 = this.createIndoorPottedPlant(1.0);
    classPlant1.position.set(-8.8, 0, -6.8);
    classroomGroup.add(classPlant1);
    obstacles.push({ minX: -9.2, maxX: -8.4, minZ: -7.2, maxZ: -6.4 });
    // Plant 2 in Back-Left corner near bookshelf
    const classPlant2 = this.createIndoorPottedPlant(1.0);
    classPlant2.position.set(-8.8, 0, 6.8);
    classPlant2.rotation.y = 1.2;
    classroomGroup.add(classPlant2);
    obstacles.push({ minX: -9.2, maxX: -8.4, minZ: 6.4, maxZ: 7.2 });

    // 4. Teacher Desk & Chair (Meja & Kursi Guru)
    // 4. Teacher Desk & Chair (Meja & Kursi Guru)
    const teacherDeskPos = new THREE.Vector3(4.5, 0, -5.2);
    const teacherDeskMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.4 });

    // Teacher desk tabletop
    const tDeskTop = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 1.1), teacherDeskMat);
    tDeskTop.position.set(teacherDeskPos.x, 0.76, teacherDeskPos.z);
    tDeskTop.castShadow = true;

    // Teacher desk pedestal drawers and legs
    const tDeskBaseLeft = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.72, 1.0), teacherDeskMat);
    tDeskBaseLeft.position.set(teacherDeskPos.x - 0.8, 0.36, teacherDeskPos.z);
    const tDeskLegRightFront = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.08), teacherDeskMat);
    tDeskLegRightFront.position.set(teacherDeskPos.x + 1.05, 0.36, teacherDeskPos.z - 0.45);
    const tDeskLegRightBack = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.08), teacherDeskMat);
    tDeskLegRightBack.position.set(teacherDeskPos.x + 1.05, 0.36, teacherDeskPos.z + 0.45);
    const tDeskFrontPanel = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.4, 0.04), teacherDeskMat);
    tDeskFrontPanel.position.set(teacherDeskPos.x, 0.52, teacherDeskPos.z - 0.5);

    // Books, bell, and cup on teacher desk
    const bookStack = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.15, 0.45), new THREE.MeshStandardMaterial({ color: 0x0284c7 }));
    bookStack.position.set(3.8, 0.86, -5.2);
    const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.12), new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.9 }));
    bell.position.set(5.2, 0.86, -5.1);

    // Teacher chair behind desk
    const tChairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.05, 0.5), teacherDeskMat);
    tChairSeat.position.set(teacherDeskPos.x, 0.45, teacherDeskPos.z + 0.65);
    const tChairBack = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.5, 0.04), teacherDeskMat);
    tChairBack.position.set(teacherDeskPos.x, 0.72, teacherDeskPos.z + 0.88);

    classroomGroup.add(tDeskTop, tDeskBaseLeft, tDeskLegRightFront, tDeskLegRightBack, tDeskFrontPanel, bookStack, bell, tChairSeat, tChairBack);

    // Accurate collision box for teacher station
    obstacles.push({ minX: 3.3, maxX: 5.7, minZ: -5.8, maxZ: -4.6 });
    obstacles.push({ minX: 4.1, maxX: 4.9, minZ: -4.6, maxZ: -4.2 });

    // 5. Student Desks & Chairs (Bangku Siswa Kayu Tradisional)
    // 2 columns (left: x = -3.5, right: x = 1.8), 3 rows (z = -2.5, 0.5, 3.5)
    const playerDeskPos = new THREE.Vector3(-3.5, 0, 0.5);

    const deskWoodMat = new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.5 });
    const deskFrameMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });
    const chairMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.55 });

    const deskCoords = [
      [-3.5, -2.5], [1.8, -2.5],
      [-3.5, 0.5],  [1.8, 0.5],
      [-3.5, 3.5],  [1.8, 3.5]
    ];

    deskCoords.forEach(([dx, dz]) => {
      // 1. Tabletop
      const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 0.60), deskWoodMat);
      tableTop.position.set(dx, 0.74, dz);
      tableTop.castShadow = true;

      // 2. Open under-desk book rack with ample leg clearance underneath
      const bookRack = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.025, 0.44), deskWoodMat);
      bookRack.position.set(dx, 0.62, dz - 0.06);
      // High front modesty panel leaving 60cm floor-to-panel open space
      const frontModesty = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.20, 0.025), deskWoodMat);
      frontModesty.position.set(dx, 0.64, dz - 0.28);

      // 3. 4 Legs leaving open leg space
      const legGeo = new THREE.BoxGeometry(0.05, 0.72, 0.05);
      [[-0.68, -0.26], [0.68, -0.26], [-0.68, 0.26], [0.68, 0.26]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(legGeo, deskFrameMat);
        leg.position.set(dx + lx, 0.36, dz + lz);
        classroomGroup.add(leg);
      });

      // 4. Notebook & Stationery on desk
      const notebook = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.02, 0.24), new THREE.MeshStandardMaterial({ color: 0x16a34a }));
      notebook.position.set(dx - 0.28, 0.77, dz);
      const pencilCase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.08), new THREE.MeshStandardMaterial({ color: 0x2563eb }));
      pencilCase.position.set(dx + 0.32, 0.77, dz - 0.15);

      // 5. Chair placed comfortably behind desk at dz + 0.48 (pulled neatly to desk)
      const chairZ = dz + 0.48;
      const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.04, 0.42), chairMat);
      chairSeat.position.set(dx, 0.44, chairZ);
      chairSeat.castShadow = true;

      // 4 chair legs
      const cLegGeo = new THREE.BoxGeometry(0.04, 0.42, 0.04);
      [[-0.19, -0.17], [0.19, -0.17], [-0.19, 0.17], [0.19, 0.17]].forEach(([cx, cz]) => {
        const cLeg = new THREE.Mesh(cLegGeo, deskFrameMat);
        cLeg.position.set(dx + cx, 0.21, chairZ + cz);
        classroomGroup.add(cLeg);
      });

      // Chair backrest posts & slat
      const cPostGeo = new THREE.BoxGeometry(0.035, 0.42, 0.035);
      [-0.19, 0.19].forEach(px => {
        const post = new THREE.Mesh(cPostGeo, deskFrameMat);
        post.position.set(dx + px, 0.63, chairZ + 0.19);
        classroomGroup.add(post);
      });
      const backSlat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.025), chairMat);
      backSlat.position.set(dx, 0.74, chairZ + 0.19);

      classroomGroup.add(tableTop, bookRack, frontModesty, notebook, pencilCase, chairSeat, backSlat);

      // Precise collision boundaries:
      // Desk obstacle only covers the desk
      obstacles.push({
        minX: dx - 0.78,
        maxX: dx + 0.78,
        minZ: dz - 0.32,
        maxZ: dz + 0.32
      });
      // Chair obstacle only covers the chair seat
      obstacles.push({
        minX: dx - 0.26,
        maxX: dx + 0.26,
        minZ: chairZ - 0.22,
        maxZ: chairZ + 0.24
      });
    });

    parentGroup.add(classroomGroup);

    return {
      obstacles,
      interactables,
      blackboardGroup,
      teacherDeskPos,
      playerDeskPos
    };
  }

  // =========================================================================
  // 8. ENVIRONMENT 2: RUMAH KELUARGA INDONESIA (OMAH JAWA)
  // =========================================================================
  public static buildHouseEnvironment(parentGroup: THREE.Group): {
    obstacles: BoundingBox2D[];
    interactables: THREE.Object3D[];
    motherPos: THREE.Vector3;
    fatherPos: THREE.Vector3;
    childPos: THREE.Vector3;
  } {
    const obstacles: BoundingBox2D[] = [];
    const interactables: THREE.Object3D[] = [];
    const houseGroup = new THREE.Group();

    // 1. House Floor (Tekstur Ubin Keramik Terakota Tradisional Jawa Berpola Ceplok)
    const floorTex = ProceduralTextures.getHouseFloorTexture();
    floorTex.repeat.set(6, 5); // 24x20 tiles across 18x16m room (~75cm per tile)
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 16),
      new THREE.MeshStandardMaterial({
        map: floorTex,
        roughness: 0.38,
        metalness: 0.05
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    houseGroup.add(floor);

    // Traditional Batik Tikar / Carpet in living room center
    const tikar = new THREE.Mesh(
      new THREE.PlaneGeometry(7.0, 5.0),
      new THREE.MeshStandardMaterial({ map: ProceduralTextures.getBatikTikar(), roughness: 0.6 })
    );
    tikar.rotation.x = -Math.PI / 2;
    tikar.position.set(-2.5, 0.02, 0);
    houseGroup.add(tikar);

    // 2. Interior Walls (Tekstur Plesteran Dinding Krem Hangat & Panel Kayu Jati Dinding Bawah)
    const wallTexWide = ProceduralTextures.getHouseWallTexture();
    wallTexWide.repeat.set(6, 1);

    const wallTexDeep = ProceduralTextures.getHouseWallTexture().clone();
    wallTexDeep.repeat.set(5, 1);
    wallTexDeep.needsUpdate = true;

    const wallMatWide = new THREE.MeshStandardMaterial({
      map: wallTexWide,
      roughness: 0.65,
      metalness: 0.04
    });
    const wallMatDeep = new THREE.MeshStandardMaterial({
      map: wallTexDeep,
      roughness: 0.65,
      metalness: 0.04
    });

    const woodWallMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.55 });
    const woodPlintMat = new THREE.MeshStandardMaterial({ color: 0x3d1a04, roughness: 0.45 });
    const goldFrameMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.8, roughness: 0.25 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.7, roughness: 0.3 });

    // Front Wall with entrance door (18m wide)
    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(18, 4.0, 0.3), wallMatWide);
    frontWall.position.set(0, 2.0, 7.8);
    houseGroup.add(frontWall);
    obstacles.push({ minX: -9, maxX: 9, minZ: 7.5, maxZ: 8.2 });

    // Back Wall (18m wide)
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(18, 4.0, 0.3), wallMatWide);
    backWall.position.set(0, 2.0, -7.8);
    houseGroup.add(backWall);
    obstacles.push({ minX: -9, maxX: 9, minZ: -8.2, maxZ: -7.5 });

    // Left Wall (16m deep)
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.0, 16), wallMatDeep);
    leftWall.position.set(-8.8, 2.0, 0);
    houseGroup.add(leftWall);
    obstacles.push({ minX: -9.1, maxX: -8.5, minZ: -8, maxZ: 8 });

    // Right Wall (Kitchen Side, 16m deep)
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.0, 16), wallMatDeep);
    rightWall.position.set(8.8, 2.0, 0);
    houseGroup.add(rightWall);
    obstacles.push({ minX: 8.5, maxX: 9.1, minZ: -8, maxZ: 8 });

    // 3D Teak Wood Baseboards (Plint Lantai Kayu Jati) around the base of all walls
    const baseboardFront = new THREE.Mesh(new THREE.BoxGeometry(17.6, 0.16, 0.08), woodPlintMat);
    baseboardFront.position.set(0, 0.08, 7.62);
    const baseboardBack = new THREE.Mesh(new THREE.BoxGeometry(17.6, 0.16, 0.08), woodPlintMat);
    baseboardBack.position.set(0, 0.08, -7.62);
    const baseboardLeft = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 15.4), woodPlintMat);
    baseboardLeft.position.set(-8.62, 0.08, 0);
    const baseboardRight = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 15.4), woodPlintMat);
    baseboardRight.position.set(8.62, 0.08, 0);

    // Crown Moldings (Lis Profil Plafon Kayu Jati) around the ceiling perimeter
    const crownFront = new THREE.Mesh(new THREE.BoxGeometry(17.6, 0.12, 0.10), woodPlintMat);
    crownFront.position.set(0, 3.94, 7.62);
    const crownBack = new THREE.Mesh(new THREE.BoxGeometry(17.6, 0.12, 0.10), woodPlintMat);
    crownBack.position.set(0, 3.94, -7.62);
    const crownLeft = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.12, 15.4), woodPlintMat);
    crownLeft.position.set(-8.62, 3.94, 0);
    const crownRight = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.12, 15.4), woodPlintMat);
    crownRight.position.set(8.62, 3.94, 0);

    houseGroup.add(
      baseboardFront, baseboardBack, baseboardLeft, baseboardRight,
      crownFront, crownBack, crownLeft, crownRight
    );

    // =========================================================================
    // ATAP RUMAH (ROOF / CEILING & JOGLO TIMBER BEAMS)
    // =========================================================================
    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 16),
      new THREE.MeshStandardMaterial({
        map: ProceduralTextures.getCeilingWoodTiles(),
        roughness: 0.7,
        side: THREE.DoubleSide
      })
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 4.0, 0);
    houseGroup.add(ceiling);

    // Exposed Teak Beams (Balok Kayu Jati Tumpang Sari)
    const beamMat = new THREE.MeshStandardMaterial({ color: 0x3d1a04, roughness: 0.5 });
    // 4 Transverse beams across X
    [-5.0, -2.0, 1.8, 5.2].forEach(bz => {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(17.8, 0.22, 0.22), beamMat);
      beam.position.set(0, 3.9, bz);
      houseGroup.add(beam);
    });
    // 3 Longitudinal beams across Z
    [-5.0, 0, 5.0].forEach(bx => {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 15.8), beamMat);
      beam.position.set(bx, 3.9, 0);
      houseGroup.add(beam);
    });

    // Antique Javanese Pendant Lamp in Living Room Center
    const lampCanopy = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 12), brassMat);
    lampCanopy.position.set(-2.5, 3.95, 0);
    const lampChain = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.65, 8), brassMat);
    lampChain.position.set(-2.5, 3.6, 0);
    const lampShade = new THREE.Mesh(
      new THREE.ConeGeometry(0.38, 0.24, 16, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3, side: THREE.DoubleSide })
    );
    lampShade.position.set(-2.5, 3.25, 0);
    const lampBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xffedd5 })
    );
    lampBulb.position.set(-2.5, 3.2, 0);

    const warmLivingLight = new THREE.PointLight(0xffeedd, 1.4, 18, 1.2);
    warmLivingLight.position.set(-2.5, 3.1, 0);

    const warmKitchenLight = new THREE.PointLight(0xfffbeb, 0.9, 14, 1.4);
    warmKitchenLight.position.set(5.0, 3.2, -2.0);

    houseGroup.add(lampCanopy, lampChain, lampShade, lampBulb, warmLivingLight, warmKitchenLight);

    // Traditional Wooden Ceiling Fan over Living Area
    const fanBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.14, 12), woodWallMat);
    fanBase.position.set(-4.5, 3.75, -0.5);
    houseGroup.add(fanBase);
    for (let f = 0; f < 4; f++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 0.72), woodWallMat);
      blade.rotation.y = (f * Math.PI) / 2;
      blade.position.set(
        -4.5 + Math.cos((f * Math.PI) / 2) * 0.42,
        3.72,
        -0.5 + Math.sin((f * Math.PI) / 2) * 0.42
      );
      houseGroup.add(blade);
    }

    // =========================================================================
    // 3. LIVING ROOM FURNITURE (KURSI TAMU JATI & MEJA TAMU SANTAI)
    // Real articulated sofa with proper seat cushion height, backrest & open legroom
    // =========================================================================
    const fatherPos = new THREE.Vector3(-4.5, 0, -2.4);

    // 1. Sofa Seat Cushion (top surface at y = 0.43m, matching Bapak's pelvis sitting height exactly)
    const sofaSeat = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 0.15, 0.85),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.55 })
    );
    sofaSeat.position.set(-4.5, 0.35, -2.4);
    sofaSeat.castShadow = true;

    // 2. High Backrest (behind seat at z = -2.85, top at y = 0.95m)
    const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.55, 0.16), woodWallMat);
    sofaBack.position.set(-4.5, 0.68, -2.85);
    sofaBack.castShadow = true;

    // 3. Left & Right Armrests
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.46, 0.95), woodWallMat);
    armL.position.set(-4.5 - 1.21, 0.46, -2.45);
    const armR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.46, 0.95), woodWallMat);
    armR.position.set(-4.5 + 1.21, 0.46, -2.45);

    // 4. 4 Teak Sofa Corner Legs
    const sLegGeo = new THREE.BoxGeometry(0.08, 0.28, 0.08);
    [[-1.15, -0.36], [1.15, -0.36], [-1.15, 0.36], [1.15, 0.36]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(sLegGeo, woodWallMat);
      leg.position.set(-4.5 + lx, 0.14, -2.4 + lz);
      houseGroup.add(leg);
    });

    houseGroup.add(sofaSeat, sofaBack, armL, armR);

    // Coffee table (Meja Tamu Jati) placed with generous 35cm gap in front of sofa
    const coffeeTableTop = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 0.05, 0.72),
      new THREE.MeshStandardMaterial({ color: 0x543015, roughness: 0.4 })
    );
    coffeeTableTop.position.set(-4.5, 0.38, -1.35);
    coffeeTableTop.castShadow = true;

    // 4 Coffee table legs
    const cLegGeo = new THREE.BoxGeometry(0.06, 0.36, 0.06);
    [[-0.82, -0.28], [0.82, -0.28], [-0.82, 0.28], [0.82, 0.28]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(cLegGeo, woodWallMat);
      leg.position.set(-4.5 + lx, 0.18, -1.35 + lz);
      houseGroup.add(leg);
    });

    // Hot coffee cup & saucer on coffee table
    const saucer = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.10, 0.02, 16),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2 })
    );
    saucer.position.set(-4.1, 0.41, -1.35);
    const coffeeCup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.045, 0.10, 16),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2 })
    );
    coffeeCup.position.set(-4.1, 0.47, -1.35);

    // Snack plate with traditional pisang goreng / getuk
    const snackPlate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.16, 0.03, 16),
      new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.3 })
    );
    snackPlate.position.set(-4.8, 0.42, -1.35);

    houseGroup.add(coffeeTableTop, saucer, coffeeCup, snackPlate);

    // Distinct non-overlapping obstacles for sofa and table
    obstacles.push({ minX: -5.9, maxX: -3.1, minZ: -3.05, maxZ: -2.1 });
    obstacles.push({ minX: -5.5, maxX: -3.5, minZ: -1.75, maxZ: -0.95 });

    // =========================================================================
    // HIASAN DINDING RUMAH (WALL DECORATIONS SO WALLS ARE NOT EMPTY)
    // =========================================================================

    // A. BACK WALL DECORATIONS (Z = -7.65)
    // 1. Indonesian Family Portrait Photo (Foto Keluarga Bahagia) in Gold Ornate Frame
    const photoFrame = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.5, 0.06), goldFrameMat);
    photoFrame.position.set(-4.5, 2.5, -7.66);
    const photoPic = new THREE.Mesh(
      new THREE.PlaneGeometry(1.85, 1.35),
      new THREE.MeshStandardMaterial({ map: ProceduralTextures.getFamilyPhotoTexture() })
    );
    photoPic.position.set(-4.5, 2.5, -7.62);
    houseGroup.add(photoFrame, photoPic);

    // 2. Vintage Pendulum Wooden Wall Clock (Jam Dinding Antik Bandul)
    const clockHousing = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.25, 0.10), woodWallMat);
    clockHousing.position.set(-2.0, 2.45, -7.67);
    const clockDial = new THREE.Mesh(
      new THREE.PlaneGeometry(0.55, 0.55),
      new THREE.MeshStandardMaterial({ map: ProceduralTextures.getWallClockTexture() })
    );
    clockDial.position.set(-2.0, 2.7, -7.61);
    // Brass pendulum bob swinging beneath clock dial
    const pendulumRod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42), brassMat);
    pendulumRod.position.set(-2.0, 2.15, -7.62);
    const pendulumBob = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.03, 16), brassMat);
    pendulumBob.rotation.x = Math.PI / 2;
    pendulumBob.position.set(-2.0, 1.95, -7.61);
    houseGroup.add(clockHousing, clockDial, pendulumRod, pendulumBob);

    // 3. Mooi Indie Landscape Oil Painting (Lukisan Sawah & Gunung Merapi)
    const paintFrame = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.35, 0.06), woodWallMat);
    paintFrame.position.set(-7.1, 2.5, -7.66);
    const paintCanvas = new THREE.Mesh(
      new THREE.PlaneGeometry(1.86, 1.22),
      new THREE.MeshStandardMaterial({ map: ProceduralTextures.getLandscapePaintingTexture() })
    );
    paintCanvas.position.set(-7.1, 2.5, -7.62);
    houseGroup.add(paintFrame, paintCanvas);

    // 4. Floating Teak Shelf with Decorative Pottery & Books
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.04, 0.22), woodWallMat);
    shelf.position.set(-4.5, 1.5, -7.58);
    // Miniature pottery vases & book stack on shelf
    const vase1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.18, 12), new THREE.MeshStandardMaterial({ color: 0x0284c7 }));
    vase1.position.set(-5.1, 1.61, -7.58);
    const vase2 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.14, 12), new THREE.MeshStandardMaterial({ color: 0xe11d48 }));
    vase2.position.set(-4.0, 1.59, -7.58);
    const bookDeco = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.16), new THREE.MeshStandardMaterial({ color: 0x16a34a }));
    bookDeco.position.set(-4.55, 1.58, -7.58);
    houseGroup.add(shelf, vase1, vase2, bookDeco);

    // 5. Kitchen Back Wall Utensil Hanging Rail & Spice Shelf
    const utensilRail = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 2.2), brassMat);
    utensilRail.rotation.z = Math.PI / 2;
    utensilRail.position.set(5.5, 2.1, -7.64);
    // Ladle & Spatula hanging
    for (let u = 0; u < 4; u++) {
      const spoon = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.32), woodWallMat);
      spoon.position.set(4.6 + u * 0.5, 1.88, -7.63);
      houseGroup.add(spoon);
    }
    const spiceShelf = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.04, 0.18), woodWallMat);
    spiceShelf.position.set(5.5, 2.4, -7.6);
    // 3 Spice Jars (Gula, Garam, Kunyit)
    const jarColors = [0xf8fafc, 0xfde047, 0xd97706];
    jarColors.forEach((jc, ji) => {
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 12), new THREE.MeshStandardMaterial({ color: jc }));
      jar.position.set(4.9 + ji * 0.5, 2.48, -7.6);
      houseGroup.add(jar);
    });
    houseGroup.add(utensilRail, spiceShelf);

    // B. LEFT WALL DECORATIONS (X = -8.65)
    // 1. Classical Living Room Window with gathered Floral Batik Curtains
    [-4.0, 2.4].forEach(wz => {
      // Wooden Window Frame
      const winF = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.8, 2.2), woodWallMat);
      winF.position.set(-8.68, 2.3, wz);
      // Window Glass with sunny garden vista
      const winG = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.6, 2.0), new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.1, transparent: true, opacity: 0.7 }));
      winG.position.set(-8.68, 2.3, wz);
      // Window Sill
      const winSill = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 2.4), woodWallMat);
      winSill.position.set(-8.63, 1.38, wz);
      // Gathered Batik Curtains on left & right of window
      const curtainMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.7 });
      const curL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.8, 0.35), curtainMat);
      curL.position.set(-8.62, 2.3, wz - 1.0);
      const curR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.8, 0.35), curtainMat);
      curR.position.set(-8.62, 2.3, wz + 1.0);
      // Curtain Rod
      const curRod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.6), brassMat);
      curRod.rotation.x = Math.PI / 2;
      curRod.position.set(-8.62, 3.25, wz);

      houseGroup.add(winF, winG, winSill, curL, curR, curRod);
    });

    // 2. Framed Wayang Gunungan Shadow Puppet Art on Left Wall
    const wayangFrame = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.5, 1.1), woodWallMat);
    wayangFrame.position.set(-8.68, 2.4, -0.8);
    const wayangArt = new THREE.Mesh(
      new THREE.PlaneGeometry(1.0, 1.4),
      new THREE.MeshStandardMaterial({ map: ProceduralTextures.getWayangGununganTexture() })
    );
    wayangArt.rotation.y = Math.PI / 2;
    wayangArt.position.set(-8.64, 2.4, -0.8);
    houseGroup.add(wayangFrame, wayangArt);

    // 3. Indonesian Wall Calendar (Kalender 2026)
    const calMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.7, 0.98),
      new THREE.MeshStandardMaterial({ map: ProceduralTextures.getCalendarTexture() })
    );
    calMesh.rotation.y = Math.PI / 2;
    calMesh.position.set(-8.64, 2.2, 5.2);
    houseGroup.add(calMesh);

    // 4. Wall Light Switch & Power Outlets
    const switchPlate = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.12, 0.08), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    switchPlate.position.set(-8.65, 1.3, 6.6);
    houseGroup.add(switchPlate);

    // C. FRONT WALL DECORATIONS (Z = 7.65)
    // 1. Teak Carved Entrance Door (Pintu Masuk Ukiran Jepara)
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.8, 3.0, 0.08), woodWallMat);
    doorFrame.position.set(0, 1.5, 7.66);
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.85, 0.04), new THREE.MeshStandardMaterial({ color: 0x543015, roughness: 0.5 }));
    doorLeaf.position.set(0, 1.45, 7.64);
    // Brass door handle
    const doorHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.18), brassMat);
    doorHandle.position.set(-0.65, 1.3, 7.61);
    // Javanese Plaque above door "Memayu Hayuning Bawana"
    const doorPlaque = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.28, 0.04), woodWallMat);
    doorPlaque.position.set(0, 3.15, 7.64);
    houseGroup.add(doorFrame, doorLeaf, doorHandle, doorPlaque);

    // 2. Oval Decorative Wall Mirror near entrance
    const mirrorFrame = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 24), goldFrameMat);
    mirrorFrame.rotation.x = Math.PI / 2;
    mirrorFrame.scale.set(1.0, 0.04, 1.4);
    mirrorFrame.position.set(2.8, 2.2, 7.64);
    const mirrorGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.02, 24), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.05, metalness: 0.9 }));
    mirrorGlass.rotation.x = Math.PI / 2;
    mirrorGlass.scale.set(1.0, 0.02, 1.4);
    mirrorGlass.position.set(2.8, 2.2, 7.62);
    houseGroup.add(mirrorFrame, mirrorGlass);

    // 3. Wooden Coat & Hat Stand (Gantungan Topi & Payung)
    const coatPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.8, 12), woodWallMat);
    coatPole.position.set(-2.2, 0.9, 7.2);
    const coatBase = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.04, 16), woodWallMat);
    coatBase.position.set(-2.2, 0.02, 7.2);
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.14, 12), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
    hat.position.set(-2.2, 1.82, 7.2);
    houseGroup.add(coatPole, coatBase, hat);
    obstacles.push({ minX: -2.5, maxX: -1.9, minZ: 6.9, maxZ: 7.5 });

    // D. RIGHT WALL DECORATIONS (X = 8.65, Kitchen & Dining area)
    // 1. Ibu's Kitchen Menu Board (Papan Tulis Menu Dapur)
    const menuBoard = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.2, 1.6), woodWallMat);
    menuBoard.position.set(8.68, 2.3, -1.8);
    const menuSlate = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.05), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 }));
    menuSlate.rotation.y = -Math.PI / 2;
    menuSlate.position.set(8.65, 2.3, -1.8);
    houseGroup.add(menuBoard, menuSlate);

    // 2. Kitchen Window overlooking back garden
    const kWinF = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.6, 2.0), woodWallMat);
    kWinF.position.set(8.68, 2.3, -4.5);
    const kWinG = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.4, 1.8), new THREE.MeshStandardMaterial({ color: 0x86efac, transparent: true, opacity: 0.6 }));
    kWinG.position.set(8.68, 2.3, -4.5);
    houseGroup.add(kWinF, kWinG);

    // 3. Decorative Ceramic Plates on Dining Wall
    [-0.5, 0.5, 1.5].forEach((pz, pi) => {
      const plate = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.16, 0.03, 16),
        new THREE.MeshStandardMaterial({ color: pi % 2 === 0 ? 0x0284c7 : 0xb91c1c, roughness: 0.2 })
      );
      plate.rotation.z = Math.PI / 2;
      plate.position.set(8.65, 2.4 + (pi === 1 ? 0.25 : 0), 2.0 + pz * 0.9);
      houseGroup.add(plate);
    });

    // E. CORNER POTTED PLANT (LUSH INDOOR GREENERY)
    const housePlant = this.createIndoorPottedPlant(0.95);
    housePlant.position.set(-7.8, 0, -6.8);
    housePlant.rotation.y = 0.7;
    houseGroup.add(housePlant);
    obstacles.push({ minX: -8.3, maxX: -7.3, minZ: -7.3, maxZ: -6.3 });

    // 4. Adik Play Area on the Tikar
    const childPos = new THREE.Vector3(-1.8, 0, 1.0);
    // Toy blocks & wooden rocking horse
    const toyBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 0.3, 0.4),
      new THREE.MeshStandardMaterial({ color: 0xef4444 })
    );
    toyBox.position.set(-1.2, 0.15, 1.4);
    const toyBall = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0x3b82f6 })
    );
    toyBall.position.set(-2.2, 0.14, 1.6);
    houseGroup.add(toyBox, toyBall);

    // 5. Kitchen & Cooking Prep Counter (Ibu's Station)
    const motherPos = new THREE.Vector3(4.8, 0, -2.5);

    const counter = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 0.95, 1.4),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3, metalness: 0.1 })
    );
    counter.position.set(5.5, 0.48, -4.5);
    counter.castShadow = true;

    // Stove & Wok (Wajan Penggorengan)
    const stove = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.1, 0.9),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8 })
    );
    stove.position.set(4.5, 1.0, -4.5);

    const wok = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.15, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.9, roughness: 0.3 })
    );
    wok.position.set(4.5, 1.14, -4.5);

    // Spice mortar (Cowek & Ulekan) and pantry jars
    const cowek = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.18, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8 })
    );
    cowek.position.set(6.2, 1.0, -4.5);

    houseGroup.add(counter, stove, wok, cowek);
    obstacles.push({ minX: 3.0, maxX: 8.0, minZ: -5.4, maxZ: -3.6 });

    // Dining table with chairs
    const diningTable = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.85, 1.8),
      new THREE.MeshStandardMaterial({ color: 0x543015, roughness: 0.5 })
    );
    diningTable.position.set(5.0, 0.42, 1.5);
    houseGroup.add(diningTable);
    obstacles.push({ minX: 3.2, maxX: 6.8, minZ: 0.4, maxZ: 2.6 });

    // Interaction Trigger Box around Ibu
    const motherTrigger = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 2.2, 2.0),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    motherTrigger.position.set(motherPos.x, 1.1, motherPos.z);
    motherTrigger.userData = {
      interactable: true,
      type: 'mother',
      id: 'ibu_dialog',
      title: 'Ibu',
      prompt: 'Pencet [E] Kanggo Matur Marang Ibu'
    };
    interactables.push(motherTrigger);
    houseGroup.add(motherTrigger);

    parentGroup.add(houseGroup);

    return {
      obstacles,
      interactables,
      motherPos,
      fatherPos,
      childPos
    };
  }

  // =========================================================================
  // 9. ENVIRONMENT 3: PASAR TRADISIONAL INDONESIA
  // =========================================================================
  public static buildMarketEnvironment(parentGroup: THREE.Group): {
    obstacles: BoundingBox2D[];
    interactables: THREE.Object3D[];
    merchantGulaPos: THREE.Vector3;
    merchantEndhogPos: THREE.Vector3;
    merchantLengaPos: THREE.Vector3;
  } {
    const obstacles: BoundingBox2D[] = [];
    const interactables: THREE.Object3D[] = [];
    const marketGroup = new THREE.Group();

    // 1. Indonesian Traditional Market Terrazzo/Ceramic Tile Floor
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 30),
      new THREE.MeshStandardMaterial({
        map: ProceduralTextures.getPasarFloorTexture(),
        roughness: 0.5,
        metalness: 0.1
      })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    marketGroup.add(ground);



    const stallWood = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.6 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.7, roughness: 0.3 });
    const archPostMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.5 });

    // =========================================================================
    // 1. SURROUNDING OUTDOOR ENVIRONMENT & PANORAMIC JAVANESE SCENERY
    // =========================================================================
    // A. Expansive Rural Ground Terrain (260m x 260m) - Tropical Green Grass & Paddy Fields
    const countrysideGround = new THREE.Mesh(
      new THREE.PlaneGeometry(260, 260),
      new THREE.MeshStandardMaterial({
        color: 0x4d7c0f, // lush natural tropical grass green
        roughness: 0.9,
        metalness: 0.05
      })
    );
    countrysideGround.rotation.x = -Math.PI / 2;
    countrysideGround.position.set(0, -0.06, 0);
    countrysideGround.receiveShadow = true;
    marketGroup.add(countrysideGround);

    // Rice terrace / sawah patches around distance 50m - 100m
    const sawahColors = [0x65a30d, 0x84cc16, 0x4d7c0f, 0x3f6212];
    const sawahPatches: [number, number, number, number][] = [
      [-70, -65, 55, 45], [70, -65, 55, 45],
      [-75, 60, 60, 48], [75, 60, 60, 48],
      [0, -85, 80, 40], [0, 85, 80, 40]
    ];
    sawahPatches.forEach(([sx, sz, sw, sd], idx) => {
      const sawah = new THREE.Mesh(
        new THREE.PlaneGeometry(sw, sd),
        new THREE.MeshStandardMaterial({ color: sawahColors[idx % sawahColors.length], roughness: 0.85 })
      );
      sawah.rotation.x = -Math.PI / 2;
      sawah.position.set(sx, -0.04, sz);
      marketGroup.add(sawah);
    });

    // B. Distant Layered Mountain Ridges & Rolling Foothills (Eliminating empty horizon void)
    const mountainMat1 = new THREE.MeshStandardMaterial({ color: 0x1b4332, roughness: 0.95 }); // deep forest mountain
    const mountainMat2 = new THREE.MeshStandardMaterial({ color: 0x2d6a4f, roughness: 0.95 }); // mid ridge green
    const mountainMat3 = new THREE.MeshStandardMaterial({ color: 0x40916c, roughness: 0.95 }); // rolling foothills

    const mountainConfigs: [number, number, number, number, THREE.Material][] = [
      // North volcanic peaks (Gunung Merapi / Perbukitan Jawa)
      [0, -125, 75, 46, mountainMat1],
      [-60, -115, 60, 36, mountainMat2],
      [60, -115, 62, 38, mountainMat2],
      [-105, -105, 52, 28, mountainMat3],
      [105, -105, 54, 30, mountainMat3],

      // West Menoreh ridge
      [-130, -35, 58, 32, mountainMat1],
      [-125, 25, 62, 34, mountainMat2],
      [-118, 75, 54, 26, mountainMat3],

      // East green ridge
      [130, -35, 58, 30, mountainMat1],
      [125, 25, 60, 33, mountainMat2],
      [118, 75, 52, 27, mountainMat3],

      // South countryside hills
      [-50, 120, 58, 28, mountainMat2],
      [50, 120, 60, 30, mountainMat2],
      [0, 130, 70, 35, mountainMat1]
    ];

    mountainConfigs.forEach(([mx, mz, rad, ht, mat]) => {
      const peak = new THREE.Mesh(new THREE.ConeGeometry(rad, ht, 12), mat);
      peak.position.set(mx, ht / 2 - 2, mz);
      marketGroup.add(peak);
    });

    // C. Paved Market Courtyard & Road Network (Asphalt road surrounding the market)
    const asphaltMat = new THREE.MeshStandardMaterial({
      map: ProceduralTextures.getAspalPasarTexture(),
      roughness: 0.85,
      metalness: 0.1
    });
    const roadMarkingMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
    const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.75 });
    const curbMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.7 });

    const outdoorCourtyard = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), asphaltMat);
    outdoorCourtyard.rotation.x = -Math.PI / 2;
    outdoorCourtyard.position.set(0, -0.01, 0);
    outdoorCourtyard.receiveShadow = true;
    marketGroup.add(outdoorCourtyard);

    // Surrounding Asphalt Roads
    const roadNorth = new THREE.Mesh(new THREE.BoxGeometry(82, 0.02, 8), asphaltMat);
    roadNorth.position.set(0, 0.01, -22);
    const roadSouth = new THREE.Mesh(new THREE.BoxGeometry(82, 0.02, 10), asphaltMat);
    roadSouth.position.set(0, 0.01, 22);
    const roadWest = new THREE.Mesh(new THREE.BoxGeometry(8, 0.02, 54), asphaltMat);
    roadWest.position.set(-22, 0.01, 0);
    const roadEast = new THREE.Mesh(new THREE.BoxGeometry(8, 0.02, 54), asphaltMat);
    roadEast.position.set(22, 0.01, 0);
    marketGroup.add(roadNorth, roadSouth, roadWest, roadEast);

    // Pedestrian Sidewalks with curbs
    const sidewalkSouth = new THREE.Mesh(new THREE.BoxGeometry(80, 0.12, 4), sidewalkMat);
    sidewalkSouth.position.set(0, 0.06, 29);
    const sidewalkNorth = new THREE.Mesh(new THREE.BoxGeometry(80, 0.12, 3), sidewalkMat);
    sidewalkNorth.position.set(0, 0.06, -27.5);
    marketGroup.add(sidewalkSouth, sidewalkNorth);

    // White parking bay markings for market visitors & vehicles in front (Z = 18.5)
    for (let px = -16; px <= 16; px += 4) {
      const bayStripe = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 4.5), roadMarkingMat);
      bayStripe.rotation.x = -Math.PI / 2;
      bayStripe.position.set(px, 0.02, 19.5);
      marketGroup.add(bayStripe);
    }

    // D. Raised Market Pavilion Floor (Lantai Keramik/Terrazzo Pasar dengan Trap Beton)
    const floorSlab = new THREE.Mesh(
      new THREE.BoxGeometry(30, 0.12, 30),
      [
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 }), // +X curb
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 }), // -X curb
        new THREE.MeshStandardMaterial({
          map: ProceduralTextures.getPasarFloorTexture(),
          roughness: 0.5,
          metalness: 0.08
        }), // Top floor surface
        new THREE.MeshStandardMaterial({ color: 0x64748b }), // Bottom
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 }), // +Z curb
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 })  // -Z curb
      ]
    );
    floorSlab.position.set(0, 0.06, 0);
    floorSlab.receiveShadow = true;
    marketGroup.add(floorSlab);

    // E. Indonesian Traditional Village Houses (Omah Kampung Jawa) Across the Roads
    const villageHouseColors = [0xfef08a, 0xfde047, 0xbae6fd, 0xd9f99d, 0xfbcfe8, 0xf1f5f9];
    const createVillageHouse = (hx: number, hz: number, rotY: number, colorIdx: number, w: number = 10, d: number = 7.5) => {
      const house = new THREE.Group();
      house.position.set(hx, 0, hz);
      house.rotation.y = rotY;

      const wallMat = new THREE.MeshStandardMaterial({ color: villageHouseColors[colorIdx % villageHouseColors.length], roughness: 0.7 });
      const roofMat = EnvironmentBuilder.materials.roofTile;
      const woodMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.6 });

      // Main house body
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, 3.8, d), wallMat);
      body.position.set(0, 1.9, 0);

      // Pitched terracotta roof (Joglo / Kampung style)
      const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.72, 2.7, 4), roofMat);
      roof.rotation.y = Math.PI / 4;
      roof.scale.set(w / (Math.max(w, d) * 0.7), 1, d / (Math.max(w, d) * 0.7));
      roof.position.set(0, 4.8, 0);

      // Front veranda porch (emperan omah)
      const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(w * 0.85, 0.08, 2.0), roofMat);
      porchRoof.position.set(0, 2.7, d / 2 + 1.0);
      porchRoof.rotation.x = 0.22;

      // Porch timber posts
      [-w * 0.38, w * 0.38].forEach(px => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.5, 0.18), woodMat);
        post.position.set(px, 1.25, d / 2 + 1.8);
        house.add(post);
      });

      // Front door and window shutters
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.2, 0.08), woodMat);
      door.position.set(0, 1.1, d / 2 + 0.05);

      const winLeft = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 0.06), woodMat);
      winLeft.position.set(-w * 0.28, 1.8, d / 2 + 0.05);

      const winRight = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 0.06), woodMat);
      winRight.position.set(w * 0.28, 1.8, d / 2 + 0.05);

      house.add(body, roof, porchRoof, door, winLeft, winRight);
      marketGroup.add(house);
    };

    // South Houses (In front of market, across the main road Z > 33)
    createVillageHouse(-26, 36, 0, 0, 11, 8);
    createVillageHouse(-13, 36, 0, 1, 10, 7.5);
    createVillageHouse(0, 37, 0, 2, 12, 8.5);
    createVillageHouse(14, 36, 0, 3, 10, 7.5);
    createVillageHouse(27, 36, 0, 4, 11, 8);

    // North Houses (Behind market, across back road Z < -31)
    createVillageHouse(-20, -35, Math.PI, 2, 11, 8);
    createVillageHouse(0, -36, Math.PI, 4, 12, 8);
    createVillageHouse(20, -35, Math.PI, 0, 11, 8);

    // West Houses (West street X < -29)
    createVillageHouse(-35, -12, Math.PI / 2, 1, 10, 8);
    createVillageHouse(-35, 12, Math.PI / 2, 3, 10, 8);

    // East Houses (East street X > 29)
    createVillageHouse(35, -12, -Math.PI / 2, 0, 10, 8);
    createVillageHouse(35, 12, -Math.PI / 2, 2, 10, 8);

    // F. Roadside Warungs & Traditional Shacks (Kios Sederhana di Luar Pasar)
    const warungWood = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 });
    const zincRoofMat = new THREE.MeshStandardMaterial({
      map: ProceduralTextures.getAtapSengTexture(),
      roughness: 0.45,
      metalness: 0.35,
      side: THREE.DoubleSide
    });
    const blueTarpMat = new THREE.MeshStandardMaterial({
      map: ProceduralTextures.getTerpalBiruTexture(),
      roughness: 0.5,
      side: THREE.DoubleSide
    });
    const orangeTarpMat = new THREE.MeshStandardMaterial({
      map: ProceduralTextures.getTerpalOranyeTexture(),
      roughness: 0.5,
      side: THREE.DoubleSide
    });

    const createOutdoorWarung = (wx: number, wz: number, rotY: number, title: string, tarpType: 'blue' | 'orange') => {
      const warung = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(4.5, 2.6, 2.8), warungWood);
      body.position.set(0, 1.3, 0);

      const roof = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.08, 3.4), zincRoofMat);
      roof.position.set(0, 2.8, 0.2);
      roof.rotation.x = 0.25;

      const counter = new THREE.Mesh(
        new THREE.BoxGeometry(3.6, 0.8, 0.6),
        new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.6 })
      );
      counter.position.set(0, 0.85, 1.4);

      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(4.8, 0.06, 1.6),
        tarpType === 'blue' ? blueTarpMat : orangeTarpMat
      );
      awning.position.set(0, 2.5, 2.0);
      awning.rotation.x = 0.35;

      const bench = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.42, 0.5), warungWood);
      bench.position.set(0, 0.21, 2.5);

      warung.add(body, roof, counter, awning, bench);
      warung.position.set(wx, 0, wz);
      warung.rotation.y = rotY;
      marketGroup.add(warung);
    };

    createOutdoorWarung(-20.5, -4.0, Math.PI / 2, 'Warung Kopi & Gorengan', 'blue');
    createOutdoorWarung(20.5, -3.0, -Math.PI / 2, 'Kios Sembako Luar', 'orange');
    createOutdoorWarung(0, -21.0, 0, 'Warung Makan Padang Sederhana', 'blue');
    createOutdoorWarung(-18.5, 23.5, 0, 'Warung Es Kelapa Muda', 'orange');
    createOutdoorWarung(18.5, 23.5, 0, 'Warung Soto & Pecel', 'blue');

    // G. Traditional Indonesian Vehicles (Becak, Motor Bebek, Sepeda Onthel, Gerobak)
    // 1. BECAK JAWA TRADISIONAL (Cycle Rickshaws parked near front entrance)
    const createBecak = (bx: number, bz: number, rotY: number, hoodColor: number = 0x2563eb) => {
      const becak = new THREE.Group();
      becak.position.set(bx, 0, bz);
      becak.rotation.y = rotY;

      const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
      const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });
      const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8, roughness: 0.2 });
      const hoodMat = new THREE.MeshStandardMaterial({ color: hoodColor, roughness: 0.5 });
      const seatMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.6 });

      // Passenger cabin base & backrest
      const cabinBase = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.25, 0.95), seatMat);
      cabinBase.position.set(0, 0.55, 0.4);
      const backRest = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.55, 0.12), seatMat);
      backRest.position.set(0, 0.9, -0.05);

      // Curved canvas hood
      const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.15, 8, 1, false, 0, Math.PI), hoodMat);
      hood.rotation.z = Math.PI / 2;
      hood.position.set(0, 1.35, 0.2);

      // Front twin wheels
      [-0.65, 0.65].forEach(wx => {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.08, 12), wheelMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(wx, 0.38, 0.5);
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.09, 8), rimMat);
        rim.rotation.z = Math.PI / 2;
        rim.position.set(wx, 0.38, 0.5);
        becak.add(wheel, rim);
      });

      // Rear bicycle frame & rear wheel
      const rearBeam = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.4), frameMat);
      rearBeam.position.set(0, 0.5, -0.7);
      const rearWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.07, 12), wheelMat);
      rearWheel.rotation.z = Math.PI / 2;
      rearWheel.position.set(0, 0.35, -1.35);

      // Driver saddle & handlebars
      const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.28), frameMat);
      saddle.position.set(0, 0.92, -0.75);
      const handleBar = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.05, 0.05), rimMat);
      handleBar.position.set(0, 1.15, -0.45);

      becak.add(cabinBase, backRest, hood, rearBeam, rearWheel, saddle, handleBar);
      marketGroup.add(becak);
    };

    // Parked Becaks in front of market
    createBecak(-13.5, 18.5, Math.PI / 8, 0x2563eb); // Blue becak
    createBecak(-10.5, 18.2, 0, 0xdc2626);          // Red becak
    createBecak(-7.5, 18.5, -Math.PI / 12, 0x16a34a); // Green becak
    createBecak(13.5, 18.5, -Math.PI / 8, 0xd97706); // Orange becak

    // 2. MOTOR BEBEK / SCOOTERS PARKED ALONG CURBS
    const createMotorcycle = (mx: number, mz: number, rotY: number, colorHex: number) => {
      const bike = new THREE.Group();
      bike.position.set(mx, 0, mz);
      bike.rotation.y = rotY;

      const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.35 });
      const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });
      const rimMat = new THREE.MeshStandardMaterial({ color: 0xcfd8dc, metalness: 0.7, roughness: 0.3 });

      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.12, 0.9), darkMat);
      seat.position.set(0, 0.72, -0.05);
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.45, 1.1), bodyMat);
      body.position.set(0, 0.48, 0.1);

      const handlebar = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.05, 0.05), darkMat);
      handlebar.position.set(0, 0.95, 0.45);
      const headlight = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.15, 0.1), new THREE.MeshStandardMaterial({ color: 0xffffff }));
      headlight.position.set(0, 0.85, 0.62);

      const fWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 12), darkMat);
      fWheel.rotation.z = Math.PI / 2;
      fWheel.position.set(0, 0.28, 0.65);
      const rWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 12), darkMat);
      rWheel.rotation.z = Math.PI / 2;
      rWheel.position.set(0, 0.28, -0.55);

      const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.7, 8), rimMat);
      exhaust.rotation.x = Math.PI / 2;
      exhaust.position.set(0.18, 0.22, -0.3);

      bike.add(seat, body, handlebar, headlight, fWheel, rWheel, exhaust);
      marketGroup.add(bike);
    };

    createMotorcycle(7.2, 18.0, 0.2, 0xdc2626);  // Red Honda Supra
    createMotorcycle(8.6, 18.2, 0.1, 0x0284c7);  // Blue Scoopy
    createMotorcycle(10.0, 18.0, -0.1, 0x0f172a); // Black Vario
    createMotorcycle(11.4, 18.2, 0.15, 0x16a34a); // Green Beat

    // 3. GEROBAK JAJANAN TRADISIONAL (Street Food Carts)
    const createGerobak = (gx: number, gz: number, rotY: number, title: string, canopyColor: number) => {
      const gerobak = new THREE.Group();
      gerobak.position.set(gx, 0, gz);
      gerobak.rotation.y = rotY;

      const gWood = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.65 });
      const metalMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8, roughness: 0.2 });
      const canopyMat = new THREE.MeshStandardMaterial({ color: canopyColor, roughness: 0.5 });

      const box = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.75, 1.0), gWood);
      box.position.set(0, 0.68, 0);

      [-0.58, 0.58].forEach(wx => {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 12), gWood);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(wx, 0.3, 0);
        gerobak.add(wheel);
      });

      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.3, 0.08), gWood);
      leg.position.set(0, 0.15, 0.45);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.05, 0.05), gWood);
      handle.position.set(0, 0.85, -0.65);

      const glass = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 0.5, 0.6),
        new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.6, roughness: 0.1 })
      );
      glass.position.set(0, 1.3, 0);

      const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.05, 1.25), canopyMat);
      canopy.position.set(0, 1.95, 0);
      canopy.rotation.x = 0.1;

      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.35, 10), metalMat);
      pot.position.set(0.4, 1.25, 0);

      gerobak.add(box, leg, handle, glass, canopy, pot);
      marketGroup.add(gerobak);
    };

    createGerobak(-16.0, 24.5, 0, 'Gerobak Es Dawet Ayu Banjarnegara', 0x16a34a);
    createGerobak(16.0, 24.5, 0, 'Gerobak Bakso Malang', 0xeab308);

    // 4. PICKUP TRUCK BAK TERBUKA (Vegetable delivery pickup on side road)
    const pickup = EnvironmentBuilder.createParkedCar(-22.0, 8.0, 0, 0x0284c7);
    marketGroup.add(pickup);

    // H. Tropical Coconut Palms (*Wit Klapa*), Banana Plants & Lush Tree Clusters
    const createPalm = (px: number, pz: number, pScale: number = 1.0) => {
      const palm = new THREE.Group();
      palm.position.set(px, 0, pz);

      const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.85 });
      const trunkCurve = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22 * pScale, 0.38 * pScale, 9.5 * pScale, 8),
        trunkMat
      );
      trunkCurve.position.set(0.4 * pScale, (9.5 * pScale) / 2, 0);
      trunkCurve.rotation.z = -0.08;
      palm.add(trunkCurve);

      const frondMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.7, side: THREE.DoubleSide });
      const topY = 9.2 * pScale;
      for (let f = 0; f < 8; f++) {
        const fAngle = (f * Math.PI * 2) / 8;
        const frond = new THREE.Mesh(new THREE.BoxGeometry(0.32 * pScale, 0.04, 3.6 * pScale), frondMat);
        frond.position.set(
          Math.cos(fAngle) * 1.4 * pScale + 0.4 * pScale,
          topY - 0.2 * pScale,
          Math.sin(fAngle) * 1.4 * pScale
        );
        frond.rotation.y = fAngle;
        frond.rotation.x = 0.45;
        palm.add(frond);
      }

      const nutMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.8 });
      for (let n = 0; n < 4; n++) {
        const nutAngle = (n * Math.PI * 2) / 4;
        const nut = new THREE.Mesh(new THREE.SphereGeometry(0.22 * pScale, 6, 5), nutMat);
        nut.position.set(
          Math.cos(nutAngle) * 0.38 * pScale + 0.4 * pScale,
          topY - 0.4 * pScale,
          Math.sin(nutAngle) * 0.38 * pScale
        );
        palm.add(nut);
      }

      marketGroup.add(palm);
    };

    // Prominent Coconut Palms around the market perimeter (Towering over roofs)
    createPalm(-21, 23, 1.25);
    createPalm(-24, 18, 1.35);
    createPalm(-22, -18, 1.2);
    createPalm(-24, -8, 1.3);
    createPalm(21, 23, 1.25);
    createPalm(24, 18, 1.35);
    createPalm(22, -18, 1.2);
    createPalm(24, -8, 1.3);
    createPalm(-14, 34, 1.4);
    createPalm(14, 34, 1.4);
    createPalm(-12, -26, 1.25);
    createPalm(12, -26, 1.3);

    // Dense Tree Clusters around all perimeter corners (Specifically filling the empty yard)
    const treeClusterPositions: [number, number, number][] = [
      // South-West corner (the previously empty yard shown in user's image)
      [-18, 20, 1.3], [-22, 22, 1.45], [-25, 26, 1.35], [-20, 28, 1.25], [-16, 26, 1.15],
      // South-East corner
      [18, 20, 1.3], [22, 22, 1.45], [25, 26, 1.35], [20, 28, 1.25], [16, 26, 1.15],
      // North-West corner
      [-21, -12, 1.25], [-24, -16, 1.35], [-22, -24, 1.3], [-16, -24, 1.2],
      // North-East corner
      [21, -12, 1.25], [24, -16, 1.35], [22, -24, 1.3], [16, -24, 1.2],
      // Distant mid-ground tree groupings
      [-42, 10, 1.4], [42, 10, 1.4], [-40, -15, 1.4], [40, -15, 1.4],
      [-10, 44, 1.3], [10, 44, 1.3], [0, 46, 1.4]
    ];
    treeClusterPositions.forEach(([tx, tz, scale]) => {
      const tree = EnvironmentBuilder.createTree(tx, tz, scale);
      marketGroup.add(tree);
    });

    // I. Indonesian PLN Concrete Utility Poles with Street Lanterns
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.8 });
    const createUtilityPole = (ux: number, uz: number) => {
      const pole = new THREE.Group();
      pole.position.set(ux, 0, uz);

      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 8.5, 8), poleMat);
      shaft.position.y = 4.25;

      const crossarm = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 0.12), poleMat);
      crossarm.position.set(0, 8.1, 0);

      // Insulator caps
      [-0.65, 0, 0.65].forEach(cx => {
        const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.18, 6), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
        ins.position.set(cx, 8.25, 0);
        pole.add(ins);
      });

      // Street lamp arm
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.08, 0.08), poleMat);
      arm.position.set(0.4, 7.2, 0);
      const lantern = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.28, 6), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
      lantern.position.set(0.8, 7.05, 0);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 6), new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfef08a, emissiveIntensity: 0.5 }));
      bulb.position.set(0.8, 6.9, 0);

      pole.add(shaft, crossarm, arm, lantern, bulb);
      marketGroup.add(pole);
    };

    createUtilityPole(-18.5, 17.5);
    createUtilityPole(18.5, 17.5);
    createUtilityPole(-18.5, -17.5);
    createUtilityPole(18.5, -17.5);

    // =========================================================================
    // 2. OPEN-AIR MARKET SHELTER (LOS PASAR TRADISIONAL TERBUKA)
    // =========================================================================
    // A. Robust Timber & Painted Steel Truss Columns (Tiang Penyangga Los Pasar)
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.3 });
    const timberTrussMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.65 });
    const plinthMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 });

    // 16 Main Structural Columns supporting the Open Market Roof
    const colCoords = [-13.5, -4.5, 4.5, 13.5];
    colCoords.forEach((cx) => {
      colCoords.forEach((cz) => {
        const colGroup = new THREE.Group();
        // Concrete plinth foundation
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.45, 0.5), plinthMat);
        plinth.position.set(0, 0.225, 0);
        plinth.castShadow = true;

        // Steel column shaft
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, 4.0, 8), pillarMat);
        post.position.set(0, 2.25, 0);
        post.castShadow = true;

        // Diagonal bracing capital bracket at top
        const bracket1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.6, 0.08), pillarMat);
        bracket1.position.set(0.2, 3.9, 0);
        bracket1.rotation.z = -0.6;
        const bracket2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.6, 0.08), pillarMat);
        bracket2.position.set(-0.2, 3.9, 0);
        bracket2.rotation.z = 0.6;

        colGroup.add(plinth, post, bracket1, bracket2);
        colGroup.position.set(cx, 0, cz);
        marketGroup.add(colGroup);
      });
    });

    // B. Low Half-Height Open Market Railing / Curb (Pembatas Tepi Los Pasar)
    // Completely leaves the upper space (0.55m to 4m) 100% open so outside is visible!
    const railMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 });
    const createOpenPerimeterBoundary = (x1: number, z1: number, w: number, d: number) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(w, 0.45, d), railMat);
      rail.position.set(x1, 0.34, z1);
      rail.castShadow = true;
      marketGroup.add(rail);
    };

    // Left perimeter curb/rail (West)
    createOpenPerimeterBoundary(-14.4, 0, 0.4, 28.5);
    // Right perimeter curb/rail (East)
    createOpenPerimeterBoundary(14.4, 0, 0.4, 28.5);
    // Back perimeter curb/rail (North)
    createOpenPerimeterBoundary(0, -14.4, 28.5, 0.4);
    // Front perimeter curb/rail with wide central entrance (South)
    createOpenPerimeterBoundary(-9.5, 14.4, 9.8, 0.4);
    createOpenPerimeterBoundary(9.5, 14.4, 9.8, 0.4);

    // Perimeter boundary obstacles (keeps player inside market while view is totally open)
    obstacles.push(
      { minX: -15.0, maxX: -13.8, minZ: -14.8, maxZ: 14.8 },
      { minX: 13.8, maxX: 15.0, minZ: -14.8, maxZ: 14.8 },
      { minX: -14.8, maxX: 14.8, minZ: -15.0, maxZ: -13.8 },
      { minX: -14.8, maxX: -4.0, minZ: 14.0, maxZ: 15.0 },
      { minX: 4.0, maxX: 14.8, minZ: 14.0, maxZ: 15.0 }
    );

    // C. Traditional Market Entrance Archway & Signboard
    [-3.8, 3.8].forEach(ax => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.8, 0.35), archPostMat);
      post.position.set(ax, 1.9, 14.6);
      post.castShadow = true;
      marketGroup.add(post);
    });
    const archBeam = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.4, 0.4), archPostMat);
    archBeam.position.set(0, 3.8, 14.6);
    marketGroup.add(archBeam);

    const signBoardMesh = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 1.1, 0.12),
      new THREE.MeshStandardMaterial({ map: ProceduralTextures.getPasarSignTexture(), roughness: 0.4 })
    );
    signBoardMesh.position.set(0, 3.6, 14.5);
    marketGroup.add(signBoardMesh);

    // =========================================================================
    // 3. ATAP SENG BERGELOMBANG TERTUTUP RAPAT, TEBENG LAYAR, & LAMPU PASAR
    // =========================================================================
    // A. Pitched Corrugated Zinc Roof Slopes (Atap Pelana Seng Rapat Tanpa Celah)
    const roofPitch = 0.106; // pitch angle in radians (~6.1 deg)
    const roofSpanX = 16.2;  // width along slope
    const roofLengthZ = 32.4; // total length along market
    const roofThick = 0.08;

    // Left Roof Slope (slopes down from peak X=0, Y=5.44 to eaves X=-15.6, Y=3.80)
    const roofLeft = new THREE.Mesh(
      new THREE.BoxGeometry(roofSpanX, roofThick, roofLengthZ),
      zincRoofMat
    );
    roofLeft.position.set(-7.70, 4.62, 0);
    roofLeft.rotation.set(0, 0, roofPitch);
    roofLeft.castShadow = true;
    roofLeft.receiveShadow = true;

    // Right Roof Slope (slopes down from peak X=0, Y=5.44 to eaves X=15.6, Y=3.80)
    const roofRight = new THREE.Mesh(
      new THREE.BoxGeometry(roofSpanX, roofThick, roofLengthZ),
      zincRoofMat
    );
    roofRight.position.set(7.70, 4.62, 0);
    roofRight.rotation.set(0, 0, -roofPitch);
    roofRight.castShadow = true;
    roofRight.receiveShadow = true;
    marketGroup.add(roofLeft, roofRight);

    // Zinc Ridge Cap (Bubungan Seng Tebal Menutup Rapat Pertemuan Puncak Atap)
    const ridgeCap = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.22, 32.6),
      new THREE.MeshStandardMaterial({
        map: ProceduralTextures.getAtapSengTexture(),
        roughness: 0.45,
        metalness: 0.35
      })
    );
    ridgeCap.position.set(0, 5.50, 0);
    marketGroup.add(ridgeCap);

    // Fascia boards / lisplang kayu pada tepi jurai atap (kiri & kanan)
    const fasciaMat = new THREE.MeshStandardMaterial({ color: 0x3e2723, roughness: 0.7 });
    [-15.6, 15.6].forEach(fx => {
      const fascia = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.32, 32.4), fasciaMat);
      fascia.position.set(fx, 3.82, 0);
      marketGroup.add(fascia);
    });

    // B. Triangular Gable Walls (Tebeng Layar / Gunungan Kayu Rapat di Depan & Belakang)
    // Menutup penuh segitiga atas atap agar tidak bolong saat dilihat dari dalam los pasar
    const createGableWall = (gz: number) => {
      const gableGroup = new THREE.Group();
      gableGroup.position.set(0, 0, gz);

      const gableShape = new THREE.Shape();
      gableShape.moveTo(-15.4, 3.86);
      gableShape.lineTo(15.4, 3.86);
      gableShape.lineTo(0, 5.48);
      gableShape.closePath();

      const gableGeo = new THREE.ShapeGeometry(gableShape);
      const gableMat = new THREE.MeshStandardMaterial({
        color: 0x3d2314, // kayu jati tua tebeng layar
        roughness: 0.8,
        side: THREE.DoubleSide
      });
      const gableMesh = new THREE.Mesh(gableGeo, gableMat);
      gableMesh.castShadow = true;
      gableMesh.receiveShadow = true;
      gableGroup.add(gableMesh);

      // Louvers kayu ventilasi tradisional (krepyak ventilasi atap Jawa)
      const louverMat = new THREE.MeshStandardMaterial({ color: 0x2b1810, roughness: 0.75 });
      const louverYLevels = [4.15, 4.45, 4.75, 5.05];
      louverYLevels.forEach(ly => {
        const fraction = (5.48 - ly) / (5.48 - 3.86);
        const louverWidth = 30.0 * fraction;
        if (louverWidth > 1.0) {
          const louver = new THREE.Mesh(new THREE.BoxGeometry(louverWidth, 0.12, 0.12), louverMat);
          louver.position.set(0, ly, 0);
          gableGroup.add(louver);
        }
      });

      marketGroup.add(gableGroup);
    };

    createGableWall(15.0);  // Sisi Selatan (Depan)
    createGableWall(-15.0); // Sisi Utara (Belakang)

    // C. Heavy Timber Trusses & Purlins Overhead (Kuda-kuda Kayu Los Pasar)
    [-13.5, -6.5, 0, 6.5, 13.5].forEach((tz) => {
      const tieBeam = new THREE.Mesh(new THREE.BoxGeometry(29.5, 0.24, 0.24), timberTrussMat);
      tieBeam.position.set(0, 3.9, tz);

      const kingPost = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.45, 0.24), timberTrussMat);
      kingPost.position.set(0, 4.62, tz);

      // Diagonal rafters
      const rafterLeft = new THREE.Mesh(new THREE.BoxGeometry(15.8, 0.20, 0.20), timberTrussMat);
      rafterLeft.position.set(-7.70, 4.58, tz);
      rafterLeft.rotation.set(0, 0, roofPitch);

      const rafterRight = new THREE.Mesh(new THREE.BoxGeometry(15.8, 0.20, 0.20), timberTrussMat);
      rafterRight.position.set(7.70, 4.58, tz);
      rafterRight.rotation.set(0, 0, -roofPitch);

      // Web struts / penguat kuda-kuda
      const strutL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.0, 0.16), timberTrussMat);
      strutL.position.set(-4.5, 4.45, tz);
      strutL.rotation.z = -0.35;

      const strutR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.0, 0.16), timberTrussMat);
      strutR.position.set(4.5, 4.45, tz);
      strutR.rotation.z = 0.35;

      marketGroup.add(tieBeam, kingPost, rafterLeft, rafterRight, strutL, strutR);
    });

    // Longitudinal Purlins (Gording Atap Memanjang)
    [-11, -5.5, 0, 5.5, 11].forEach((px) => {
      const purlinY = 5.35 - Math.abs(px) * 0.105;
      const purlin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 31.0), timberTrussMat);
      purlin.position.set(px, purlinY, 0);
      marketGroup.add(purlin);
    });

    // D. Decorative & Functional Overhead Market Lamps (Lampu Gantung Tudung Hijau & Lampu Tali Pasar)
    const lampCordMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.6 });
    const lampBrassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.8, roughness: 0.25 });
    const lampShadeMat = new THREE.MeshStandardMaterial({
      color: 0x14532d, // enamel hijau tua vintage khas pasar tradisional
      roughness: 0.3,
      metalness: 0.2,
      side: THREE.DoubleSide
    });
    const bulbGlowMat = new THREE.MeshStandardMaterial({
      color: 0xfffbeb,
      emissive: 0xf59e0b,
      emissiveIntensity: 2.8,
      roughness: 0.1
    });

    const createPendantLamp = (lx: number, lz: number, anchorY: number = 4.4) => {
      const lamp = new THREE.Group();
      lamp.position.set(lx, 0, lz);

      const dropLength = anchorY - 3.35;
      // Kabel gantung hitam
      const cord = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.018, dropLength, 6),
        lampCordMat
      );
      cord.position.set(0, 3.35 + dropLength / 2, 0);

      // Fitting kuningan
      const socket = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 0.14, 8),
        lampBrassMat
      );
      socket.position.set(0, 3.38, 0);

      // Tudung lampu seng kerucut vintage (enamel hijau)
      const shade = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.52, 0.24, 16, 1, true),
        lampShadeMat
      );
      shade.position.set(0, 3.28, 0);

      // Bohlam pijar kuning hangat bersinar terang
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.13, 10, 8),
        bulbGlowMat
      );
      bulb.position.set(0, 3.22, 0);

      lamp.add(cord, socket, shade, bulb);
      marketGroup.add(lamp);
    };

    // Pasang 15 Lampu Gantung Tudung Hijau di 5 jajaran kuda-kuda (Lorong Kiri, Tengah, Kanan)
    const lampZPositions = [-13.5, -6.5, 0, 6.5, 13.5];
    lampZPositions.forEach(lz => {
      createPendantLamp(-7.5, lz, 4.4); // Lorong Barat (dekat Pak Slamet & sayur)
      createPendantLamp(0.0, lz, 5.0);  // Lorong Tengah Utama
      createPendantLamp(7.5, lz, 4.4);  // Lorong Timur (dekat Pak Tejo & sembako)
    });

    // Rangkaian Lampu Tali Bohlam Gantung Pasar Malam (Festoon String Lights Overhead)
    [-3.2, 3.2].forEach(cableX => {
      // Kabel gantung memanjang sepanjang pasar
      const cable = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.012, 28.0, 6),
        lampCordMat
      );
      cable.rotation.x = Math.PI / 2;
      cable.position.set(cableX, 3.82, 0);
      marketGroup.add(cable);

      // Bohlam-bohlam kecil berpijar hangat setiap 1.8 meter
      for (let bz = -13.0; bz <= 13.0; bz += 1.8) {
        const miniBulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.075, 8, 6),
          bulbGlowMat
        );
        miniBulb.position.set(cableX, 3.76, bz);
        marketGroup.add(miniBulb);
      }
    });

    // Sumber Cahaya Lampu Pasar (PointLights) agar ruangan los pasar terang, nyaman, dan hangat
    // 1. Lampu Pusat Pasar (Grand Center Light)
    const centerMarketLight = new THREE.PointLight(0xfff3d6, 2.6, 26, 1.2);
    centerMarketLight.position.set(0, 3.6, 0);

    // 2. Lampu Lorong Utama Utara & Selatan
    const northMarketLight = new THREE.PointLight(0xffedd5, 2.0, 20, 1.2);
    northMarketLight.position.set(0, 3.5, -7.5);
    const southMarketLight = new THREE.PointLight(0xffedd5, 2.0, 20, 1.2);
    southMarketLight.position.set(0, 3.5, 7.5);

    // 3. Lampu Lorong Kios Barat & Timur (Pak Slamet & Pak Tejo)
    const westMarketLight = new THREE.PointLight(0xffedd5, 2.0, 20, 1.2);
    westMarketLight.position.set(-7.5, 3.5, 0);
    const eastMarketLight = new THREE.PointLight(0xffedd5, 2.0, 20, 1.2);
    eastMarketLight.position.set(7.5, 3.5, 0);

    // 4. Lampu Sudut Los Pasar
    const cornerLightNW = new THREE.PointLight(0xfef08a, 1.4, 15, 1.3);
    cornerLightNW.position.set(-8.0, 3.4, -8.0);
    const cornerLightNE = new THREE.PointLight(0xfef08a, 1.4, 15, 1.3);
    cornerLightNE.position.set(8.0, 3.4, -8.0);
    const cornerLightSW = new THREE.PointLight(0xfef08a, 1.4, 15, 1.3);
    cornerLightSW.position.set(-8.0, 3.4, 8.0);
    const cornerLightSE = new THREE.PointLight(0xfef08a, 1.4, 15, 1.3);
    cornerLightSE.position.set(8.0, 3.4, 8.0);

    marketGroup.add(
      centerMarketLight, northMarketLight, southMarketLight,
      westMarketLight, eastMarketLight,
      cornerLightNW, cornerLightNE, cornerLightSW, cornerLightSE
    );

    // E. Colorful Market Tarpaulin Awnings (Terpal Biru & Oranye Pembatas Kios)
    // Left Aisle Blue Tarpaulin Canopy (hanging over stalls)
    const tarpLeft = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 12.0), blueTarpMat);
    tarpLeft.position.set(-11.5, 3.2, -5.0);
    tarpLeft.rotation.x = Math.PI / 2;
    tarpLeft.rotation.y = 0.22;
    tarpLeft.castShadow = true;

    // Right Aisle Orange Tarpaulin Canopy
    const tarpRight = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 12.0), orangeTarpMat);
    tarpRight.position.set(11.5, 3.2, -5.0);
    tarpRight.rotation.x = Math.PI / 2;
    tarpRight.rotation.y = -0.22;
    tarpRight.castShadow = true;

    // Back Aisle Blue Tarpaulin Canopy
    const tarpBack = new THREE.Mesh(new THREE.PlaneGeometry(12.0, 3.8), blueTarpMat);
    tarpBack.position.set(0, 3.2, -12.5);
    tarpBack.rotation.x = Math.PI / 2 + 0.22;
    tarpBack.castShadow = true;
    marketGroup.add(tarpLeft, tarpRight, tarpBack);

    // =========================================================================
    // 4. KIOS-KIOS PEDAGANG BERJAJAR DI SEPANJANG LORONG PASAR
    // =========================================================================
    // Ambient Stall 1: Los Pedagang Sayur Segar (Kangkung, Wortel, Terong) - Left Aisle [X=-12.5, Z=4.5]
    const stallSayur = new THREE.Group();
    const tableSayur = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.92, 3.2), stallWood);
    tableSayur.position.set(-12.5, 0.46, 4.5);
    tableSayur.castShadow = true;

    // Green tarpaulin canopy for vegetable stall
    const awningSayur = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 0.08, 3.6),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.6 })
    );
    awningSayur.position.set(-12.2, 2.7, 4.5);
    awningSayur.rotation.z = -0.2;

    // Vegetable baskets with realistic clusters of produce
    [3.7, 4.5, 5.3].forEach((vz, vidx) => {
      const basket = new THREE.Mesh(
        new THREE.CylinderGeometry(0.26, 0.20, 0.22, 12),
        new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.85 })
      );
      basket.position.set(-12.5, 1.03, vz);
      stallSayur.add(basket);

      const vegColor = vidx === 0 ? 0x15803d : (vidx === 1 ? 0xea580c : 0x7e22ce); // Green leafy greens, carrots, eggplants
      const vegMat = new THREE.MeshStandardMaterial({ color: vegColor, roughness: 0.6 });
      [
        [0, 0.10, 0],
        [-0.08, 0.08, 0.06],
        [0.08, 0.08, -0.06],
        [0.06, 0.08, 0.07],
        [-0.07, 0.08, -0.05]
      ].forEach(([vx, vy, vzOffset]) => {
        const item = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), vegMat);
        item.position.set(-12.5 + vx, 1.05 + vy, vz + vzOffset);
        stallSayur.add(item);
      });
    });
    stallSayur.add(tableSayur, awningSayur);
    marketGroup.add(stallSayur);
    obstacles.push({ minX: -13.5, maxX: -11.5, minZ: 2.8, maxZ: 6.2 });

    // Ambient Stall 2: Los Pedagang Buah Tropis (Pisang, Pepaya, Semangka) - Right Aisle [X=12.5, Z=4.5]
    const stallBuah = new THREE.Group();
    const tableBuah = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.92, 3.2), stallWood);
    tableBuah.position.set(12.5, 0.46, 4.5);
    tableBuah.castShadow = true;

    const awningBuah = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 0.08, 3.6),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.6 })
    );
    awningBuah.position.set(12.2, 2.7, 4.5);
    awningBuah.rotation.z = 0.2;

    // Fruit crates with realistic clusters of fruits
    [3.7, 4.5, 5.3].forEach((fz, fidx) => {
      const crate = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.24, 0.55),
        new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 })
      );
      crate.position.set(12.5, 1.04, fz);
      stallBuah.add(crate);

      const fruitColor = fidx === 0 ? 0xeab308 : (fidx === 1 ? 0xdc2626 : 0x16a34a); // Bananas/lemons, apples, watermelons
      const fruitMat = new THREE.MeshStandardMaterial({ color: fruitColor, roughness: 0.45 });
      [
        [-0.12, 0.10, -0.12],
        [0.12, 0.10, -0.12],
        [-0.12, 0.10, 0.12],
        [0.12, 0.10, 0.12],
        [0, 0.15, 0]
      ].forEach(([fx, fy, fzOffset]) => {
        const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), fruitMat);
        fruit.position.set(12.5 + fx, 1.05 + fy, fz + fzOffset);
        stallBuah.add(fruit);
      });
    });
    stallBuah.add(tableBuah, awningBuah);
    marketGroup.add(stallBuah);
    obstacles.push({ minX: 11.5, maxX: 13.5, minZ: 2.8, maxZ: 6.2 });

    // Ambient Stall 3: Los Bumbu Dapur & Rempah (Bawang & Cabe di Tampah) - Back Wall Left [X=-6.0, Z=-13.5]
    const stallBumbu = new THREE.Group();
    const tableBumbu = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.92, 1.3), stallWood);
    tableBumbu.position.set(-6.0, 0.46, -13.5);
    [-6.8, -6.0, -5.2].forEach((bx, bidx) => {
      const tampahBumbu = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.28, 0.06, 16),
        new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.85 })
      );
      tampahBumbu.position.set(bx, 0.95, -13.5);
      stallBumbu.add(tampahBumbu);

      const spiceColor = bidx === 0 ? 0xdc2626 : (bidx === 1 ? 0xf1f5f9 : 0x991b1b); // Red chili, garlic, shallots
      const spiceMat = new THREE.MeshStandardMaterial({ color: spiceColor, roughness: 0.6 });
      [
        [0, 0.04, 0],
        [-0.08, 0.03, 0.05],
        [0.08, 0.03, -0.05],
        [0.05, 0.03, 0.06],
        [-0.06, 0.03, -0.06]
      ].forEach(([sx, sy, szOffset]) => {
        const spice = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), spiceMat);
        spice.position.set(bx + sx, 0.96 + sy, -13.5 + szOffset);
        stallBumbu.add(spice);
      });
    });
    stallBumbu.add(tableBumbu);
    marketGroup.add(stallBumbu);
    obstacles.push({ minX: -7.5, maxX: -4.5, minZ: -14.2, maxZ: -12.8 });

    // Ambient Stall 4: Los Kerupuk Kaleng Blek Biru Tradisional - Back Wall Right [X=6.0, Z=-13.5]
    const stallKerupuk = new THREE.Group();
    const tableKerupuk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.92, 1.3), stallWood);
    tableKerupuk.position.set(6.0, 0.46, -13.5);
    // Classic Indonesian blue metal cracker tins with glass windows (Kaleng Kerupuk Blek)
    [-6.7, -6.0, -5.3].forEach((kx) => {
      const tin = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.46, 0.36),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.6, roughness: 0.3 })
      );
      tin.position.set(-kx, 1.15, -13.5);
      // Glass round front
      const glass = new THREE.Mesh(
        new THREE.CircleGeometry(0.12, 16),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.1, transparent: true, opacity: 0.7 })
      );
      glass.position.set(-kx, 1.15, -13.31);
      stallKerupuk.add(tin, glass);
    });
    stallKerupuk.add(tableKerupuk);
    marketGroup.add(stallKerupuk);
    obstacles.push({ minX: 4.5, maxX: 7.5, minZ: -14.2, maxZ: -12.8 });

    // =========================================================================
    // COLORFUL UMBUL-UMBUL FLAGS & HANGING STRIPES
    // =========================================================================
    const flagColors = [0xef4444, 0xeab308, 0x22c55e, 0x3b82f6, 0xa855f7];
    [-11.5, 11.5].forEach(fx => {
      for (let fz = -7; fz <= 7; fz += 4) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 4.0), archPostMat);
        pole.position.set(fx, 2.0, fz);
        const flag = new THREE.Mesh(
          new THREE.BoxGeometry(1.0, 0.7, 0.03),
          new THREE.MeshStandardMaterial({ color: flagColors[(Math.abs(fx + fz)) % flagColors.length], roughness: 0.5 })
        );
        flag.position.set(fx > 0 ? fx - 0.6 : fx + 0.6, 3.2, fz);
        marketGroup.add(pole, flag);
      }
    });

    // =========================================================================
    // TRADITIONAL MARKET STALLS ALONG PERIMETER WALLS WITH SUPPORT PILLARS
    // =========================================================================
    
    // Helper function to create support posts for awnings
    const createStallPillars = (group: THREE.Group, cx: number, cz: number, width: number, depth: number) => {
      const postMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.6 });
      const halfW = width / 2 - 0.15;
      const halfD = depth / 2 - 0.15;
      [
        [cx - halfW, cz - halfD],
        [cx + halfW, cz - halfD],
        [cx - halfW, cz + halfD],
        [cx + halfW, cz + halfD]
      ].forEach(([px, pz]) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.8, 8), postMat);
        post.position.set(px, 1.4, pz);
        post.castShadow = true;
        group.add(post);
      });
    };

    // -------------------------------------------------------------
    // KIOS 1: PAK SLAMET (BAKUL GULA & KELONTONG) - LEFT WALL [-12.5, -5.0]
    // -------------------------------------------------------------
    const merchantGulaPos = new THREE.Vector3(-13.8, 0, -5.0);
    const stallGula = new THREE.Group();

    const tableGula = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.92, 3.2), stallWood);
    tableGula.position.set(-12.5, 0.46, -5.0);
    tableGula.castShadow = true;

    const awningGula = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 0.1, 3.6),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.6 })
    );
    awningGula.position.set(-12.2, 2.8, -5.0);
    awningGula.rotation.z = -0.2;

    createStallPillars(stallGula, -12.5, -5.0, 1.3, 3.2);

    [-5.8, -4.2].forEach((sz, idx) => {
      const sack = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.3, 0.55, 12),
        new THREE.MeshStandardMaterial({ color: idx === 0 ? 0xf8fafc : 0xf1f5f9, roughness: 0.9 })
      );
      sack.position.set(-11.6, 0.28, sz);
      stallGula.add(sack);
    });

    // =========================================================================
    // GULA PASIR PLASTIKAN (AUTHENTIC 1 KG PLASTIC POUCHES NEATLY ARRANGED)
    // =========================================================================
    const sugarBagTex = ProceduralTextures.getGulaPasirBagTexture();
    const sugarFrontMat = new THREE.MeshStandardMaterial({
      map: sugarBagTex,
      roughness: 0.35,
      metalness: 0.05
    });
    const sugarSideMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.65
    });
    const sugarPlasticSheen = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.1,
      metalness: 0.15,
      transparent: true,
      opacity: 0.25,
      depthWrite: false
    });
    const crimpMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.65,
      roughness: 0.25
    });

    const pouchMaterials = [
      sugarSideMat, // +X
      sugarSideMat, // -X
      sugarSideMat, // +Y
      sugarSideMat, // -Y
      sugarFrontMat, // +Z (Front face facing customer when rotated)
      sugarFrontMat  // -Z (Back face)
    ];

    // Neat Wooden Showcase Display Tray on Table Counter
    const trayWoodMat = new THREE.MeshStandardMaterial({ color: 0x5c2b0c, roughness: 0.65 });
    const displayTray = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.03, 1.8), trayWoodMat);
    displayTray.position.set(-12.48, 0.935, -5.0);
    displayTray.castShadow = true;

    // Raised borders of display tray for neat organization
    const frontBorder = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 1.8), trayWoodMat);
    frontBorder.position.set(-12.11, 0.95, -5.0);
    const backBorder = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 1.8), trayWoodMat);
    backBorder.position.set(-12.85, 0.95, -5.0);
    const leftBorder = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.05, 0.03), trayWoodMat);
    leftBorder.position.set(-12.48, 0.95, -5.9);
    const rightBorder = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.05, 0.03), trayWoodMat);
    rightBorder.position.set(-12.48, 0.95, -4.1);
    stallGula.add(displayTray, frontBorder, backBorder, leftBorder, rightBorder);

    // Two Neat, Orderly Rows of Gula Pasir 1 Kg Pouches (8 bags total)
    const zPositions = [-5.6, -5.2, -4.8, -4.4];
    const xRows = [
      { x: -12.33, y: 1.08, tilt: -0.05 }, // Front row facing player
      { x: -12.63, y: 1.10, tilt: 0.05 }   // Back row neatly propped
    ];

    xRows.forEach((row) => {
      zPositions.forEach((pz) => {
        const pouchGroup = new THREE.Group();

        // Main 1 Kg sugar bag body
        const bagBody = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 0.14), pouchMaterials);
        bagBody.castShadow = true;

        // Top heat-sealed crimp seal
        const topCrimp = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.025, 0.03), crimpMat);
        topCrimp.position.set(0, 0.15, 0);

        // Bottom heat-sealed crimp seal
        const botCrimp = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.02, 0.03), crimpMat);
        botCrimp.position.set(0, -0.145, 0);

        // Glossy transparent plastic crinkle layer
        const outerPlastic = new THREE.Mesh(
          new THREE.BoxGeometry(0.268, 0.288, 0.146),
          sugarPlasticSheen
        );

        pouchGroup.add(bagBody, topCrimp, botCrimp, outerPlastic);

        // Rotate so front (+Z) face points directly towards the customer (+X)
        pouchGroup.rotation.y = Math.PI / 2;
        pouchGroup.rotation.x = row.tilt;
        pouchGroup.position.set(row.x, row.y, pz);
        stallGula.add(pouchGroup);
      });
    });

    // Authentic Traditional Market Scale (Timbangan Sembako) on counter side
    const scaleGroup = new THREE.Group();
    const scaleBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.16, 0.36),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4, metalness: 0.2 })
    );
    scaleBase.position.set(0, 0.08, 0);

    const scaleDial = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 0.04, 16),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 })
    );
    scaleDial.rotation.z = Math.PI / 2;
    scaleDial.position.set(0.18, 0.14, 0);

    const needle = new THREE.Mesh(
      new THREE.BoxGeometry(0.01, 0.08, 0.01),
      new THREE.MeshStandardMaterial({ color: 0x000000 })
    );
    needle.position.set(0.20, 0.14, 0);

    const trayStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 0.12, 8),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.2 })
    );
    trayStem.position.set(0, 0.20, 0);

    const pan = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.15, 0.07, 16),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 })
    );
    pan.position.set(0, 0.27, 0);

    scaleGroup.add(scaleBase, scaleDial, needle, trayStem, pan);
    scaleGroup.position.set(-12.48, 0.92, -3.7);
    stallGula.add(scaleGroup);

    const signGula = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.38, 2.0),
      new THREE.MeshStandardMaterial({ color: 0x991b1b })
    );
    signGula.position.set(-11.9, 3.1, -5.0);

    stallGula.add(tableGula, awningGula, signGula);
    marketGroup.add(stallGula);
    obstacles.push({ minX: -13.5, maxX: -11.5, minZ: -6.8, maxZ: -3.2 });

    const triggerGula = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 2.2, 2.6),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    triggerGula.position.set(-11.2, 1.1, -5.0);
    triggerGula.userData = {
      interactable: true,
      type: 'merchant',
      id: 'gula',
      title: 'Pak Slamet (Bakul Gula)',
      prompt: 'Pencet [E] Kanggo Tumbas Gula Pasir'
    };
    interactables.push(triggerGula);
    marketGroup.add(triggerGula);

    // -------------------------------------------------------------
    // KIOS 2: BU DARMI (BAKUL ENDHOG PITIK & SAYUR) - BACK WALL [0.0, -13.5]
    // -------------------------------------------------------------
    const merchantEndhogPos = new THREE.Vector3(0.0, 0, -14.3);
    const stallEndhog = new THREE.Group();

    const tableEndhog = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.92, 1.3), stallWood);
    tableEndhog.position.set(0.0, 0.48, -13.5);
    tableEndhog.castShadow = true;

    const awningEndhog = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 0.1, 2.0),
      new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.6 })
    );
    awningEndhog.position.set(0.0, 2.8, -13.8);
    awningEndhog.rotation.x = -0.2;

    createStallPillars(stallEndhog, 0.0, -13.5, 3.2, 1.3);

    [-0.9, -0.3, 0.3, 0.9].forEach((bi) => {
      const basket = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.18, 0.2, 12),
        new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.85 })
      );
      basket.position.set(bi, 1.02, -13.5);
      stallEndhog.add(basket);

      // Pile of realistic chicken eggs (brownish cream oval shapes)
      const eggMat = new THREE.MeshStandardMaterial({ color: 0xeadbc8, roughness: 0.5 });
      [
        [0, 0.12, 0],
        [-0.08, 0.08, 0.05],
        [0.08, 0.08, -0.05],
        [0.05, 0.08, 0.06],
        [-0.05, 0.08, -0.06]
      ].forEach(([ex, ey, ez]) => {
        const egg = new THREE.Mesh(
          new THREE.SphereGeometry(0.08, 12, 10),
          eggMat
        );
        egg.scale.set(0.85, 1.15, 0.85);
        egg.position.set(bi + ex, 1.05 + ey, -13.5 + ez);
        stallEndhog.add(egg);
      });
    });

    const signEndhog = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 0.38, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x991b1b })
    );
    signEndhog.position.set(0.0, 3.1, -14.3);

    stallEndhog.add(tableEndhog, awningEndhog, signEndhog);
    marketGroup.add(stallEndhog);
    obstacles.push({ minX: -1.8, maxX: 1.8, minZ: -14.2, maxZ: -12.8 });

    const triggerEndhog = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 2.2, 2.2),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    triggerEndhog.position.set(0.0, 1.1, -12.2);
    triggerEndhog.userData = {
      interactable: true,
      type: 'merchant',
      id: 'endhog',
      title: 'Bu Darmi (Bakul Endhog)',
      prompt: 'Pencet [E] Kanggo Tumbas Endhog Pitik'
    };
    interactables.push(triggerEndhog);
    marketGroup.add(triggerEndhog);

    // -------------------------------------------------------------
    // KIOS 3: PAK TEJO (BAKUL LENGA GORENG & SEMBAKO) - RIGHT WALL [12.5, -5.0]
    // -------------------------------------------------------------
    const merchantLengaPos = new THREE.Vector3(13.8, 0, -5.0);
    const stallLenga = new THREE.Group();

    const tableLenga = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.92, 3.2), stallWood);
    tableLenga.position.set(12.5, 0.46, -5.0);
    tableLenga.castShadow = true;

    const awningLenga = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 0.1, 3.6),
      new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.6 })
    );
    awningLenga.position.set(12.2, 2.8, -5.0);
    awningLenga.rotation.z = -0.2;

    createStallPillars(stallLenga, 12.5, -5.0, 1.3, 3.2);

    for (let li = -0.9; li <= 0.9; li += 0.35) {
      const bottleGroup = new THREE.Group();
      const bottleBody = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.065, 0.28, 12),
        new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.15, transparent: true, opacity: 0.9 })
      );
      bottleBody.position.set(0, 0.14, 0);

      const bottleNeck = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.03, 0.08, 8),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, transparent: true, opacity: 0.85 })
      );
      bottleNeck.position.set(0, 0.32, 0);

      const bottleCap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.027, 0.027, 0.05, 8),
        new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 })
      );
      bottleCap.position.set(0, 0.38, 0);

      const bottleLabel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.062, 0.067, 0.12, 12),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 })
      );
      bottleLabel.position.set(0, 0.14, 0);

      bottleGroup.add(bottleBody, bottleLabel, bottleNeck, bottleCap);
      bottleGroup.position.set(12.5, 0.92, -5.0 + li);
      stallLenga.add(bottleGroup);
    }

    const signLenga = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.38, 2.0),
      new THREE.MeshStandardMaterial({ color: 0x991b1b })
    );
    signLenga.position.set(11.9, 3.1, -5.0);

    stallLenga.add(tableLenga, awningLenga, signLenga);
    marketGroup.add(stallLenga);
    obstacles.push({ minX: 11.5, maxX: 13.5, minZ: -6.8, maxZ: -3.2 });

    const triggerLenga = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 2.2, 2.6),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    triggerLenga.position.set(11.5, 1.1, -5.0);
    triggerLenga.userData = {
      interactable: true,
      type: 'merchant',
      id: 'lenga',
      title: 'Pak Tejo (Bakul Lenga)',
      prompt: 'Pencet [E] Kanggo Tumbas Lenga Goreng'
    };
    interactables.push(triggerLenga);
    marketGroup.add(triggerLenga);

    // =========================================================================
    // TIDY MARKET ACCESSORIES & CLEAN CENTRAL PLAZA (NO BUGGED LOOSE OBJECTS)
    // =========================================================================
    // Clean wooden rest benches placed neatly against the perimeter railing (not blocking aisle)
    [-12.8, 12.8].forEach((bx) => {
      const bench = new THREE.Group();
      const benchSeat = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 2.2), stallWood);
      benchSeat.position.set(0, 0.42, 0);
      const leg1 = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.42, 0.12), stallWood);
      leg1.position.set(0, 0.21, -0.9);
      const leg2 = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.42, 0.12), stallWood);
      leg2.position.set(0, 0.21, 0.9);
      bench.add(benchSeat, leg1, leg2);
      bench.position.set(bx, 0, 0);
      marketGroup.add(bench);
      obstacles.push({ minX: bx - 0.5, maxX: bx + 0.5, minZ: -1.2, maxZ: 1.2 });
    });

    // Realistic burlap grain sacks (Karung Goni Beras) placed neatly in rear corners
    const juteMat = new THREE.MeshStandardMaterial({ color: 0xc89d68, roughness: 0.9 });
    const juteTieMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.6 });
    [-12.8, 12.8].forEach((sx) => {
      const sackGroup = new THREE.Group();
      // Standing burlap sack 1
      const s1 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.65, 12), juteMat);
      s1.position.set(0, 0.325, 0);
      const tie1 = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 6, 12), juteTieMat);
      tie1.rotation.x = Math.PI / 2;
      tie1.position.set(0, 0.64, 0);
      s1.castShadow = true;

      // Leaning burlap sack 2
      const s2 = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.60, 12), juteMat);
      s2.position.set(0.28, 0.26, 0.1);
      s2.rotation.z = -0.3;
      s2.castShadow = true;

      sackGroup.add(s1, tie1, s2);
      sackGroup.position.set(sx, 0, -10.5);
      marketGroup.add(sackGroup);
      obstacles.push({ minX: sx - 0.6, maxX: sx + 0.6, minZ: -11.0, maxZ: -10.0 });
    });

    parentGroup.add(marketGroup);

    return {
      obstacles,
      interactables,
      merchantGulaPos,
      merchantEndhogPos,
      merchantLengaPos
    };
  }
}

export interface AnimatedParkVehicle {
  mesh: THREE.Group;
  speed: number;
  clockwise: boolean;
  distance: number;
  laneRadius: number;
  wheelMeshes: THREE.Object3D[];
}
