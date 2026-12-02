import * as THREE from 'three';
import { AreaId, TrashCategory, TrashItemData, WasteBinData, PlantData, BenchRepairData, CutsceneStep, InteractionTarget, ShoppingItemState, GraphicsQuality } from '../types/game';
import { 
  JavaneseQuizQuestion, 
  getRandomizedSekolahQuestions, 
  getRandomizedRumahQuestions, 
  getRandomizedPasarTransactions, 
  prepareShuffledQuestion,
  INITIAL_SHOPPING_LIST 
} from '../data/javaneseContent';
import { FPSController, BoundingBox2D } from './FPSController';
import { CutsceneController } from './CutsceneController';
import { EnvironmentBuilder, AnimatedParkVehicle } from './EnvironmentBuilder';
import { NavMeshAgent } from './NavMeshSystem';
import { ProceduralTextures } from './ProceduralTextures';
import { SkySystem } from './SkySystem';
import { sound } from '../utils/audio';

export function detectIsMobile(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
    window.innerWidth < 800 ||
    ('ontouchstart' in window && window.innerWidth < 1024)
  );
}

export interface GameEngineCallbacks {
  onScoreChange: (score: number, delta: number, feedback: string, isSuccess: boolean) => void;
  onMissionProgress: (current: number, total: number, label: string) => void;
  onHeldItemChange: (heldName: string | null, category?: TrashCategory | 'tool') => void;
  onCutsceneChange: (step: CutsceneStep | null, index: number, total: number) => void;
  onAreaChange: (area: AreaId) => void;
  onGameComplete: () => void;
  onTargetChange: (target: InteractionTarget | null) => void;
  onOpenJavaneseDialog?: (question: JavaneseQuizQuestion, index: number, total: number) => void;
  onCloseJavaneseDialog?: () => void;
  onShoppingListUpdate?: (list: ShoppingItemState[]) => void;
  onFinalScoreSummary?: (scores: { total: number; sekolah: number; rumah: number; pasar: number }) => void;
}

export interface TransitionPedestrian {
  mesh: THREE.Group;
  speed: number;
  dir: number; // 1: +Z towards park, -1: -Z towards school
  minZ: number;
  maxZ: number;
  phase: number;
}

export class GameEngine {
  private container: HTMLElement;
  private scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;

  public fpsController: FPSController;
  public cutsceneController: CutsceneController;

  public currentQuality: GraphicsQuality = 'seimbang';
  private currentArea: AreaId = 'sekolah';
  private callbacks: GameEngineCallbacks;

  // Javanese Game Progress & Score Breakdown (Section 8: Max 100)
  public scoreSekolah: number = 0; // max 40
  public scoreRumah: number = 0;   // max 30
  public scorePasar: number = 0;   // max 30
  public score: number = 0;        // 0 - 100 total
  private correctCount: number = 0;
  private mistakeCount: number = 0;

  // Active Javanese Mini-game Randomized Question Banks (Tingkat SMA/SMK, Acak Soal & Jawaban)
  public activeSekolahQuestions: JavaneseQuizQuestion[] = getRandomizedSekolahQuestions(4);
  public activeRumahQuestions: JavaneseQuizQuestion[] = getRandomizedRumahQuestions(3);
  public activePasarTransactions: (JavaneseQuizQuestion & { itemKey: 'gula' | 'endhog' | 'lenga' })[] = getRandomizedPasarTransactions();

  // Active Javanese Mini-game Indices
  public currentSekolahIndex: number = 0;
  public currentRumahIndex: number = 0;
  public shoppingList: ShoppingItemState[] = JSON.parse(JSON.stringify(INITIAL_SHOPPING_LIST));
  private activeMerchantItemKey: string | null = null;
  private openedQuestionIds: Set<string> = new Set();
  private activeCutsceneType: 'sekolah_intro' | 'sekolah_exit' | 'rumah_intro' | 'rumah_errand' | 'pasar_intro' | 'ending' | null = null;

  // Held Item State
  private heldTrash: TrashItemData | null = null;
  private hasWateringCan: boolean = false;

  // Active scene objects
  private areaObjectsGroup: THREE.Group = new THREE.Group();
  private obstacles: BoundingBox2D[] = [];
  private npcs: THREE.Group[] = [];
  private npcAgents: NavMeshAgent[] = [];
  private transitionPedestrians: TransitionPedestrian[] = [];
  private parkVehicles: AnimatedParkVehicle[] = [];
  private windPapers: THREE.Mesh[] = [];
  private particleSystems: THREE.Points[] = [];

  // Mission counters
  private schoolTrashCleaned: number = 0;
  private totalSchoolTrash: number = 8;
  private parkTrashCleaned: number = 0;
  private totalParkTrash: number = 6;
  private plantsWatered: number = 0;
  private totalPlants: number = 4;
  private benchesRepaired: number = 0;
  private totalBenches: number = 1;
  private isParkCompleted: boolean = false;

  // Animation & Clock
  private clock: THREE.Clock = new THREE.Clock();
  private animationFrameId: number | null = null;
  private flagMesh: THREE.Mesh | null = null;
  private sunlight: THREE.DirectionalLight | null = null;
  private hemiLight: THREE.HemisphereLight | null = null;
  private skySystem: SkySystem;

  constructor(container: HTMLElement, callbacks: GameEngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    // 1. Scene setup
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xbfe3f7);
    this.scene.fog = new THREE.FogExp2(0xbfe3f7, 0.012);
    this.scene.add(this.areaObjectsGroup);

    // Initialize graphics quality (auto-default to 'ringan' for smooth lag-free performance on mobile devices)
    let savedQuality = (typeof localStorage !== 'undefined' ? localStorage.getItem('jawa3d_quality') : null) as GraphicsQuality | null;
    if (!savedQuality || (savedQuality !== 'ringan' && savedQuality !== 'seimbang' && savedQuality !== 'tinggi')) {
      savedQuality = detectIsMobile() ? 'ringan' : 'seimbang';
    }
    this.currentQuality = savedQuality;

    // Dynamic 3D Sky Dome, Solar Corona, Clouds, Birds, and Airborne Motes
    this.skySystem = new SkySystem(this.scene);
    this.skySystem.setQuality(this.currentQuality);

    // 2. Camera setup
    const aspect = container.clientWidth / container.clientHeight || 16 / 9;
    this.camera = new THREE.PerspectiveCamera(72, aspect, 0.1, 200);

    // 3. Renderer setup with adaptive mobile antialiasing and resolution
    const isMobile = detectIsMobile();
    this.renderer = new THREE.WebGLRenderer({
      antialias: !isMobile && this.currentQuality !== 'ringan',
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.applyQualitySettings(this.currentQuality);
    this.container.appendChild(this.renderer.domElement);

    // 4. Lighting
    this.setupLighting();

    // 5. Controllers
    this.fpsController = new FPSController(this.camera, this.renderer.domElement);
    this.fpsController.onInteractRequest = () => this.handleInteraction();

    this.cutsceneController = new CutsceneController(
      this.camera,
      (step, idx, total) => this.callbacks.onCutsceneChange(step, idx, total),
      () => this.onCutsceneFinished()
    );

    // 6. Bind window resize
    window.addEventListener('resize', this.onWindowResize);

    // 7. Start render loop
    this.animate = this.animate.bind(this);
    this.animationFrameId = requestAnimationFrame(this.animate);
  }

  public setQuality(quality: GraphicsQuality) {
    this.currentQuality = quality;
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('jawa3d_quality', quality);
      }
    } catch (_) {}

    this.applyQualitySettings(quality);
  }

  private applyQualitySettings(quality: GraphicsQuality) {
    const isMobile = detectIsMobile();

    if (quality === 'ringan') {
      // Ringan / Hemat Baterai (Optimal untuk HP & perangkat menengah ke bawah)
      this.renderer.setPixelRatio(1.0);
      this.renderer.shadowMap.enabled = false;
      if (this.sunlight) {
        this.sunlight.castShadow = false;
      }
      if (this.skySystem) {
        this.skySystem.setQuality('ringan');
      }
    } else if (quality === 'seimbang') {
      // Seimbang (Standar halus 60 FPS)
      const maxPR = isMobile ? 1.15 : 1.25;
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPR));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFShadowMap;
      if (this.sunlight) {
        this.sunlight.castShadow = true;
        this.sunlight.shadow.mapSize.set(1024, 1024);
      }
      if (this.skySystem) {
        this.skySystem.setQuality('seimbang');
      }
    } else {
      // Tinggi (Kualitas visual maksimal untuk PC/Laptop bertenaga)
      const maxPR = isMobile ? 1.3 : 1.5;
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPR));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      if (this.sunlight) {
        this.sunlight.castShadow = true;
        this.sunlight.shadow.mapSize.set(1024, 1024);
      }
      if (this.skySystem) {
        this.skySystem.setQuality('tinggi');
      }
    }

    if (this.container) {
      this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    }
  }

  private setupLighting() {
    this.hemiLight = new THREE.HemisphereLight(0xffffff, 0x445544, 0.7);
    this.scene.add(this.hemiLight);

    this.sunlight = new THREE.DirectionalLight(0xfff8e7, 1.4);
    this.sunlight.position.set(30, 45, 20);
    this.sunlight.castShadow = this.currentQuality !== 'ringan';
    this.sunlight.shadow.mapSize.width = 1024;
    this.sunlight.shadow.mapSize.height = 1024;
    this.sunlight.shadow.camera.near = 0.5;
    this.sunlight.shadow.camera.far = 80;
    this.sunlight.shadow.camera.left = -25;
    this.sunlight.shadow.camera.right = 25;
    this.sunlight.shadow.camera.top = 25;
    this.sunlight.shadow.camera.bottom = -25;
    this.scene.add(this.sunlight);
  }

  private onWindowResize = () => {
    if (!this.container) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.applyQualitySettings(this.currentQuality);
  };

  // -------------------------------------------------------------
  // GAME PROGRESSION & AREA LOADING
  // -------------------------------------------------------------
  public startArea(areaId: AreaId, playOpeningCutscene: boolean = true) {
    this.currentArea = areaId;
    this.callbacks.onAreaChange(areaId);

    // Reset area objects
    this.clearArea();
    this.openedQuestionIds.clear();

    if (areaId === 'sekolah') {
      this.buildSchoolClassroomArea();
      this.activeSekolahQuestions = getRandomizedSekolahQuestions(4);
      this.currentSekolahIndex = 0;
      if (playOpeningCutscene) {
        this.playSchoolClassroomCutscene();
      } else {
        this.fpsController.setEnabled(true);
        this.fpsController.setPosition(-1.8, 0, 0.5, 0);
        this.callbacks.onMissionProgress(this.currentSekolahIndex, this.activeSekolahQuestions.length, 'Maju menyang papan tulis lan jangkepi aksara Jawa (SMA/SMK)');
      }
    } else if (areaId === 'rumah') {
      this.buildHouseArea();
      this.activeRumahQuestions = getRandomizedRumahQuestions(3);
      this.currentRumahIndex = 0;
      if (playOpeningCutscene) {
        this.playHouseCutscene();
      } else {
        this.fpsController.setEnabled(true);
        this.fpsController.setPosition(0, 0, 4.5, -Math.PI / 4);
        this.callbacks.onMissionProgress(this.currentRumahIndex, this.activeRumahQuestions.length, 'Matur marang Ibu babagan pasinaon ing sekolah (SMA/SMK)');
      }
    } else if (areaId === 'pasar') {
      this.buildMarketArea();
      this.activePasarTransactions = getRandomizedPasarTransactions();
      if (playOpeningCutscene) {
        this.playMarketCutscene();
      } else {
        this.fpsController.setEnabled(true);
        this.fpsController.setPosition(0, 0, -8, 0);
        const paidCount = this.shoppingList.filter(s => s.paid).length;
        this.callbacks.onMissionProgress(paidCount, 3, 'Tumbas Gula, Endhog, lan Lenga Goreng ing Pasar (SMA/SMK)');
        if (this.callbacks.onShoppingListUpdate) {
          this.callbacks.onShoppingListUpdate([...this.shoppingList]);
        }
      }
    } else {
      // Legacy fallback
      this.buildSchoolClassroomArea();
      this.playSchoolClassroomCutscene();
    }
  }

  // =========================================================================
  // JAVANESE 3D AREAS & CUTSCENES IMPLEMENTATION
  // =========================================================================

  // 1. SEKOLAH: Ruang Kelas Basa Jawa
  private buildSchoolClassroomArea() {
    this.scene.background = new THREE.Color(0xdbeafe);
    this.scene.fog = new THREE.FogExp2(0xdbeafe, 0.015);
    if (this.sunlight) {
      this.sunlight.position.set(-15, 25, 10);
      this.sunlight.color.setHex(0xfffaf0);
    }

    const env = EnvironmentBuilder.buildClassroomEnvironment(this.areaObjectsGroup);
    this.obstacles.push(...env.obstacles);

    // Pak Guru Budi standing in front of classroom blackboard facing students (+Z)
    const npcTeacher = GameEngine.createNPC('Pak Budi', 'Guru Basa Jawa', 1.6, -5.6, 0);
    npcTeacher.rotation.y = 0;
    this.areaObjectsGroup.add(npcTeacher);
    this.npcs.push(npcTeacher);

    // Classmate NPCs sitting comfortably on chairs at desks facing blackboard (-Z)
    // Row 1 Left: Desk at [-3.5, -2.5], Chair at (-3.5, -2.02)
    const npcRian = GameEngine.createNPC('Rian', 'Siswa SMK/SMA', -3.5, -2.02, 0);
    npcRian.rotation.y = Math.PI;
    GameEngine.applySittingPose(npcRian);

    // Row 1 Right: Desk at [1.8, -2.5], Chair at (1.8, -2.02)
    const npcTiara = GameEngine.createNPC('Tiara', 'Siswi SMK/SMA', 1.8, -2.02, 0);
    npcTiara.rotation.y = Math.PI;
    GameEngine.applySittingPose(npcTiara);

    // Row 2 Right: Desk at [1.8, 0.5], Chair at (1.8, 0.98)
    const npcSiti = GameEngine.createNPC('Siti', 'Siswi SMK/SMA', 1.8, 0.98, 0);
    npcSiti.rotation.y = Math.PI;
    GameEngine.applySittingPose(npcSiti);

    // Row 3 Left: Desk at [-3.5, 3.5], Chair at (-3.5, 3.98)
    const npcDimas = GameEngine.createNPC('Dimas', 'Siswa SMK/SMA', -3.5, 3.98, 0);
    npcDimas.rotation.y = Math.PI;
    GameEngine.applySittingPose(npcDimas);

    // Row 3 Right: Desk at [1.8, 3.5], Chair at (1.8, 3.98)
    const npcMaya = GameEngine.createNPC('Maya', 'Siswi SMK/SMA', 1.8, 3.98, 0);
    npcMaya.rotation.y = Math.PI;
    GameEngine.applySittingPose(npcMaya);

    this.areaObjectsGroup.add(npcRian, npcTiara, npcSiti, npcDimas, npcMaya);
    this.npcs.push(npcRian, npcTiara, npcSiti, npcDimas, npcMaya);

    this.fpsController.setObstacles(this.obstacles, { minX: -9.0, maxX: 9.0, minZ: -7.0, maxZ: 7.0 });
    this.updateInteractablesList();
  }

  private playSchoolClassroomCutscene() {
    this.activeCutsceneType = 'sekolah_intro';
    this.fpsController.setEnabled(false);

    const steps: CutsceneStep[] = [
      {
        cameraStart: { pos: [0, 2.0, 6.2], lookAt: [0, 2.2, -7.3] },
        cameraEnd: { pos: [0, 1.8, 3.8], lookAt: [0, 2.2, -7.3] },
        speaker: 'Narasi',
        title: 'Ruang Kelas Basa Jawa',
        narration: 'Sugeng rawuh ing kelas Basa Jawa. Pak Guru Budi sampun siyaga ing ngarep papan tulis.',
        duration: 3.2
      },
      {
        cameraStart: { pos: [2.5, 1.8, 3.5], lookAt: [-1.0, 1.1, -0.5] },
        cameraEnd: { pos: [0.5, 1.6, 2.0], lookAt: [-1.0, 1.1, -0.5] },
        speaker: 'Narasi',
        title: 'Kahanan Kelas',
        narration: 'Para siswa wis padha lungguh kanthi tertib ing bangkune dhewe-dhewe.',
        duration: 3.0
      },
      {
        cameraStart: { pos: [-3.5, 1.4, 0.98], lookAt: [1.6, 1.6, -5.6] },
        cameraEnd: { pos: [-3.5, 1.4, 0.98], lookAt: [0, 2.2, -7.3] },
        speaker: 'Pak Guru Budi',
        title: 'Miwiti Pasinaon',
        narration: 'Kowe wis lungguh ing bangku. Pak Guru miwiti pasinaon Basa Jawa dina iki.',
        duration: 3.0
      },
      {
        cameraStart: { pos: [1.8, 1.7, -4.2], lookAt: [-3.5, 1.35, 0.98] },
        cameraEnd: { pos: [1.6, 1.7, -4.5], lookAt: [-3.5, 1.35, 0.98] },
        speaker: 'Pak Guru Budi',
        title: 'Dipun Timbali Guru',
        narration: 'Le, coba maju dhisik. Tulisan aksara Jawa ing papan tulis iki dilengkapi, ya.',
        duration: 3.8
      }
    ];

    this.cutsceneController.start(steps);
  }

  // 2. RUMAH: Omah Jawa & Kulawarga Indonesia
  private buildHouseArea(isEnding: boolean = false) {
    this.scene.background = new THREE.Color(0xfef08a);
    this.scene.fog = new THREE.FogExp2(0xfef08a, 0.012);
    if (this.sunlight) {
      this.sunlight.position.set(10, 20, 15);
      this.sunlight.color.setHex(0xfffbeb);
    }

    const env = EnvironmentBuilder.buildHouseEnvironment(this.areaObjectsGroup);
    this.obstacles.push(...env.obstacles);

    // Ibu in kitchen - carrying groceries if ending cutscene
    const npcIbu = GameEngine.createNPC('Ibu', 'Ibu ing Dalem', env.motherPos.x, env.motherPos.z, 0);
    if (isEnding) {
      npcIbu.rotation.y = -Math.PI / 2 - 0.22;
      GameEngine.applyMotherCarryingGroceriesPose(npcIbu);
    } else {
      npcIbu.rotation.y = -Math.PI / 2;
    }

    // Ayah on sofa comfortably seated with sarung and coffee
    const npcAyah = GameEngine.createNPC('Bapak', 'Bapak (Lagi Ngaso)', env.fatherPos.x, env.fatherPos.z, 0);
    npcAyah.rotation.y = 0;
    GameEngine.applySittingPose(npcAyah, 0);

    // Adik on tikar playing
    const npcAdik = GameEngine.createNPC('Adhik', 'Adhik (Lagi Dolanan)', env.childPos.x, env.childPos.z, 0);
    npcAdik.scale.set(0.72, 0.72, 0.72);
    GameEngine.applySittingPose(npcAdik, 0, true);

    this.areaObjectsGroup.add(npcIbu, npcAyah, npcAdik);
    this.npcs.push(npcIbu, npcAyah, npcAdik);

    this.fpsController.setObstacles(this.obstacles, { minX: -8.0, maxX: 8.0, minZ: -7.0, maxZ: 7.0 });
    this.updateInteractablesList();
  }

  private playHouseCutscene() {
    this.activeCutsceneType = 'rumah_intro';
    this.fpsController.setEnabled(false);

    const steps: CutsceneStep[] = [
      {
        cameraStart: { pos: [0, 1.7, 6.5], lookAt: [0, 1.2, 0] },
        cameraEnd: { pos: [0, 1.7, 4.5], lookAt: [0, 1.2, 0] },
        speaker: 'Narasi',
        title: 'Tekan ing Dalem',
        narration: 'Kowe wis tekan omah. Ing ruang tengah katon suasana kulawarga sing ayem lan tentrem.',
        duration: 3.2
      },
      {
        cameraStart: { pos: [-0.5, 1.2, 2.5], lookAt: [-1.8, 0.4, 1.0] },
        cameraEnd: { pos: [-1.0, 1.0, 2.0], lookAt: [-1.8, 0.4, 1.0] },
        speaker: 'Narasi',
        title: 'Adhik Lagi Dolanan',
        narration: 'Adhimu lagi asyik dolanan ing karpet kanthi seneng.',
        duration: 3.0
      },
      {
        cameraStart: { pos: [-3.2, 1.4, 0.5], lookAt: [-4.5, 1.0, -2.5] },
        cameraEnd: { pos: [-3.8, 1.3, -0.2], lookAt: [-4.5, 1.0, -2.5] },
        speaker: 'Narasi',
        title: 'Bapak Ngaso',
        narration: 'Bapak lagi lenggah santai ngrasakake wedang kopi anget.',
        duration: 3.0
      },
      {
        cameraStart: { pos: [2.5, 1.6, -0.5], lookAt: [4.8, 1.5, -2.5] },
        cameraEnd: { pos: [3.2, 1.6, -1.2], lookAt: [4.8, 1.5, -2.5] },
        speaker: 'Ibu',
        title: 'Ibu Nyapa',
        narration: 'Ibu mirsani kowe wis mulih sekolah kanthi mesem sumringah lan nyapa saka pawon.',
        duration: 3.5
      }
    ];

    this.cutsceneController.start(steps);
  }

  // 3. PASAR: Pasar Tradisional Indonesia
  private buildMarketArea() {
    // Bright tropical outdoor sky & natural sunlight for open-air market
    this.scene.background = new THREE.Color(0x7dd3fc);
    this.scene.fog = new THREE.FogExp2(0xbfe3f7, 0.006);
    if (this.sunlight) {
      this.sunlight.position.set(24, 38, 16);
      this.sunlight.color.setHex(0xfffdf0);
      this.sunlight.intensity = 1.4;
    }
    if (this.hemiLight) {
      this.hemiLight.color.setHex(0xffffff);
      this.hemiLight.groundColor.setHex(0x64748b);
      this.hemiLight.intensity = 0.95;
    }

    const env = EnvironmentBuilder.buildMarketEnvironment(this.areaObjectsGroup);
    this.obstacles.push(...env.obstacles);

    // Pak Slamet at Gula stall (Left wall, facing center)
    const npcPakSlamet = GameEngine.createNPC('Pak Slamet', 'Bakul Gula & Kelontong', env.merchantGulaPos.x, env.merchantGulaPos.z, 0);
    npcPakSlamet.rotation.y = Math.PI / 2;

    // Bu Darmi at Endhog stall (Back wall, facing center)
    const npcBuDarmi = GameEngine.createNPC('Bu Darmi', 'Bakul Endhog Pitik', env.merchantEndhogPos.x, env.merchantEndhogPos.z, 0);
    npcBuDarmi.rotation.y = 0;

    // Pak Tejo at Lenga stall (Right wall, facing center)
    const npcPakTejo = GameEngine.createNPC('Pak Tejo', 'Bakul Lenga & Sembako', env.merchantLengaPos.x, env.merchantLengaPos.z, 0);
    npcPakTejo.rotation.y = -Math.PI / 2;

    // Shopper NPCs to make the market bustling and alive
    const npcMbokMinah = GameEngine.createNPC('Mbok Minah', 'Warga Blanja', -3.5, 2.0, 0);
    npcMbokMinah.rotation.y = Math.PI / 4;

    const npcPakDirjo = GameEngine.createNPC('Pak Dirjo', 'Warga Blanja', 3.5, -2.0, 0);
    npcPakDirjo.rotation.y = -3 * Math.PI / 4;

    this.areaObjectsGroup.add(npcPakSlamet, npcBuDarmi, npcPakTejo, npcMbokMinah, npcPakDirjo);
    this.npcs.push(npcPakSlamet, npcBuDarmi, npcPakTejo, npcMbokMinah, npcPakDirjo);

    this.fpsController.setObstacles(this.obstacles, { minX: -14.5, maxX: 14.5, minZ: -14.5, maxZ: 14.5 });
    this.updateInteractablesList();
  }

  private playMarketCutscene() {
    this.activeCutsceneType = 'pasar_intro';
    this.fpsController.setEnabled(false);

    const steps: CutsceneStep[] = [
      {
        cameraStart: { pos: [0, 2.5, -11], lookAt: [0, 1.2, 0] },
        cameraEnd: { pos: [0, 2.0, -7], lookAt: [0, 1.2, 0] },
        speaker: 'Narasi',
        title: 'Pasar Tradisional',
        narration: 'Kowe wis tekan Pasar Tradisional. Suasana pasar katon rame lan regeng dening para bakul lan wong blanja.',
        duration: 3.5
      },
      {
        cameraStart: { pos: [-7, 3.2, 2], lookAt: [0, 1.0, 0] },
        cameraEnd: { pos: [5, 3.0, 2], lookAt: [0, 1.0, 0] },
        speaker: 'Narasi',
        title: 'Los Pedagang Sembako',
        narration: 'Golekana los Pak Slamet (Bakul Gula), Bu Darmi (Bakul Endhog), lan Pak Tejo (Bakul Lenga).',
        duration: 3.5
      }
    ];

    this.cutsceneController.start(steps);
  }

  // TRANSITION & STORY PROGRESSION CUTSCENES
  private playSchoolExitCutscene() {
    this.activeCutsceneType = 'sekolah_exit';
    this.fpsController.setEnabled(false);

    const steps: CutsceneStep[] = [
      {
        cameraStart: { pos: [3.2, 1.7, -4.0], lookAt: [0, 1.5, 0] },
        cameraEnd: { pos: [2.5, 1.7, -4.0], lookAt: [0, 1.5, 0] },
        speaker: 'Pak Guru Budi',
        title: 'Penutup Pasinaon',
        narration: 'Apik, Le! Dina iki awake dhewe wis sinau aksara Jawa. Aja lali disinaoni maneh ing omah, ya.',
        duration: 3.5
      },
      {
        cameraStart: { pos: [-3.5, 1.4, 0.8], lookAt: [6.0, 1.5, 6.5] },
        cameraEnd: { pos: [3.0, 1.7, 5.0], lookAt: [6.0, 1.5, 6.5] },
        speaker: 'Narasi',
        title: 'Wangsul Menyang Omah',
        narration: 'Kowe mberesi buku lan piranti sinau, banjur mlaku mulih menyang omah...',
        duration: 3.2
      }
    ];

    this.cutsceneController.start(steps);
  }

  private playHouseErrandCutscene() {
    this.activeCutsceneType = 'rumah_errand';
    this.fpsController.setEnabled(false);

    const steps: CutsceneStep[] = [
      {
        cameraStart: { pos: [3.2, 1.6, -1.2], lookAt: [4.8, 1.5, -2.5] },
        cameraEnd: { pos: [3.5, 1.6, -1.2], lookAt: [4.8, 1.5, -2.5] },
        speaker: 'Ibu',
        title: 'Misi Blanja saka Ibu',
        narration: 'Le, tulung tuku gula, endhog, lan lenga goreng neng pasar, ya. Arep Ibu enggo masak.',
        duration: 3.5
      },
      {
        cameraStart: { pos: [2.0, 1.6, 0.5], lookAt: [4.8, 1.5, -2.5] },
        cameraEnd: { pos: [1.5, 1.6, 1.0], lookAt: [4.8, 1.5, -2.5] },
        speaker: 'Pemain (Kula)',
        title: 'Wangsulan Santun',
        narration: 'Inggih, Bu. Kula badhe tindak dhateng pasar rumiyin.',
        duration: 3.0
      },
      {
        cameraStart: { pos: [0, 1.7, 3.5], lookAt: [0, 1.7, 7.5] },
        cameraEnd: { pos: [0, 1.7, 6.5], lookAt: [0, 1.7, 7.5] },
        speaker: 'Narasi',
        title: 'Budhal menyang Pasar',
        narration: 'Kowe nggawa dhuwit blanja lan mlaku tumuju Pasar Tradisional...',
        duration: 3.0
      }
    ];

    this.cutsceneController.start(steps);
  }

  public playEndingCutscene() {
    this.activeCutsceneType = 'ending';
    this.currentArea = 'rumah';
    this.callbacks.onAreaChange('rumah');

    // Switch scene from market to inside the house, with Ibu happily holding the groceries!
    this.clearArea();
    this.buildHouseArea(true);
    this.fpsController.setEnabled(false);

    const steps: CutsceneStep[] = [
      {
        cameraStart: { pos: [0, 1.75, 6.5], lookAt: [2.0, 1.4, -0.5] },
        cameraEnd: { pos: [1.8, 1.6, 3.2], lookAt: [4.8, 1.45, -2.5] },
        speaker: 'Narasi',
        title: 'Bali Menyang Omah',
        narration: 'Kowe wis bali menyang omah kanthi slamet sawise blanja kabeh kabutuhan sembako ing pasar tradisional.',
        duration: 3.8
      },
      {
        cameraStart: { pos: [3.4, 1.55, -1.2], lookAt: [4.8, 1.45, -2.5] },
        cameraEnd: { pos: [3.75, 1.55, -1.6], lookAt: [4.8, 1.45, -2.5] },
        speaker: 'Ibu',
        title: 'Ibu Nampa Blanjaan',
        narration: 'Matur nuwun sanget ya Le! Gula pasir, endhog pitik, lan lenga goreng wis koktuku kanthi pener lan jangkep. Kowe pancen bocah pinter, lantip ngetung, lan bekti marang wong tuwa.',
        duration: 4.8
      },
      {
        cameraStart: { pos: [-0.5, 1.8, 3.5], lookAt: [2.0, 1.2, -1.0] },
        cameraEnd: { pos: [-0.8, 1.6, 2.0], lookAt: [2.0, 1.2, -1.0] },
        speaker: 'Narasi',
        title: 'Petualangan Paripurna',
        narration: 'Kanthi nggunakake Basa Jawa sing santun, nguwasani aksara Jawa, lan pinter ngetung ing pasar, petualanganmu dina iki migunani sanget kanggo kulawarga lan sekolah.',
        duration: 4.0
      }
    ];

    this.cutsceneController.start(steps);
  }

  private prepareDialogQuestion<T extends JavaneseQuizQuestion>(q: T): T {
    if (!this.openedQuestionIds.has(q.id)) {
      this.openedQuestionIds.add(q.id);
      return q;
    }
    const prevCorrectIdx = q.options.findIndex(opt => opt.isCorrect);
    const otherSlots = q.options.map((_, i) => i).filter(i => i !== prevCorrectIdx);
    const nextSlot = otherSlots.length > 0
      ? otherSlots[Math.floor(Math.random() * otherSlots.length)]
      : undefined;
    return prepareShuffledQuestion(q, nextSlot);
  }

  // DIALOG INTERACTION HANDLERS
  public interactWithBlackboard() {
    this.fpsController.setEnabled(false);
    this.fpsController.exitPointerLock();
    sound.playClick();
    if (this.currentSekolahIndex < this.activeSekolahQuestions.length) {
      const q = this.prepareDialogQuestion(this.activeSekolahQuestions[this.currentSekolahIndex]);
      this.activeSekolahQuestions[this.currentSekolahIndex] = q;
      if (this.callbacks.onOpenJavaneseDialog) {
        this.callbacks.onOpenJavaneseDialog(q, this.currentSekolahIndex, this.activeSekolahQuestions.length);
      }
    } else {
      this.callbacks.onScoreChange(
        this.score,
        0,
        'Pak Budi: "Pasinaon aksara Jawa wis rampung kabeh, Le! Pak Guru bombong banget karo prestasimu."',
        true
      );
      this.fpsController.setEnabled(true);
    }
  }

  public interactWithMother() {
    this.fpsController.setEnabled(false);
    this.fpsController.exitPointerLock();
    sound.playClick();
    if (this.currentRumahIndex < this.activeRumahQuestions.length) {
      const q = this.prepareDialogQuestion(this.activeRumahQuestions[this.currentRumahIndex]);
      this.activeRumahQuestions[this.currentRumahIndex] = q;
      if (this.callbacks.onOpenJavaneseDialog) {
        this.callbacks.onOpenJavaneseDialog(q, this.currentRumahIndex, this.activeRumahQuestions.length);
      }
    } else {
      this.callbacks.onScoreChange(
        this.score,
        0,
        'Ibu: "Le, tulung tuku gula, endhog, lan lenga goreng ing pasar ya."',
        true
      );
      this.fpsController.setEnabled(true);
    }
  }

  public interactWithMerchant(target: InteractionTarget) {
    const itemKey = target.id as 'gula' | 'endhog' | 'lenga';
    this.activeMerchantItemKey = itemKey;
    const item = this.shoppingList.find(s => s.id === itemKey);

    if (item && item.paid) {
      this.callbacks.onScoreChange(
        this.score,
        0,
        `${target.title}: "Matur nuwun Le, ${item.nameJawa} wis kok tuku kabeh. Golekana bakul liyane ya!"`,
        true
      );
      sound.playClick();
      return;
    }

    const txIdx = this.activePasarTransactions.findIndex(t => t.itemKey === itemKey);
    if (txIdx >= 0) {
      const tx = this.prepareDialogQuestion(this.activePasarTransactions[txIdx]);
      this.activePasarTransactions[txIdx] = tx;
      this.fpsController.setEnabled(false);
      this.fpsController.exitPointerLock();
      sound.playClick();
      const idx = this.shoppingList.findIndex(s => s.id === itemKey);
      if (this.callbacks.onOpenJavaneseDialog) {
        this.callbacks.onOpenJavaneseDialog(tx, idx >= 0 ? idx : 0, 3);
      }
    }
  }

  public onJavaneseAnswer(isCorrect: boolean, points: number) {
    if (isCorrect) {
      if (this.currentArea === 'sekolah') {
        this.scoreSekolah = Math.min(40, this.scoreSekolah + points);
      } else if (this.currentArea === 'rumah') {
        this.scoreRumah = Math.min(30, this.scoreRumah + points);
      } else if (this.currentArea === 'pasar') {
        this.scorePasar = Math.min(30, this.scorePasar + points);
      }
      this.score = this.scoreSekolah + this.scoreRumah + this.scorePasar;
      this.correctCount++;
    } else {
      this.mistakeCount++;
    }
  }

  public onJavaneseStepComplete() {
    if (this.currentArea === 'sekolah') {
      this.currentSekolahIndex++;
      this.callbacks.onMissionProgress(this.currentSekolahIndex, this.activeSekolahQuestions.length, 'Pasinaon Aksara Jawa ing Papan Tulis (SMA/SMK)');

      if (this.currentSekolahIndex < this.activeSekolahQuestions.length) {
        const nextQ = this.activeSekolahQuestions[this.currentSekolahIndex];
        if (this.callbacks.onOpenJavaneseDialog) {
          this.callbacks.onOpenJavaneseDialog(nextQ, this.currentSekolahIndex, this.activeSekolahQuestions.length);
        }
      } else {
        if (this.callbacks.onCloseJavaneseDialog) {
          this.callbacks.onCloseJavaneseDialog();
        }
        this.playSchoolExitCutscene();
      }
    } else if (this.currentArea === 'rumah') {
      this.currentRumahIndex++;
      this.callbacks.onMissionProgress(this.currentRumahIndex, this.activeRumahQuestions.length, 'Rembugan kaliyan Ibu ing Dalem');

      if (this.currentRumahIndex < this.activeRumahQuestions.length) {
        const nextQ = this.activeRumahQuestions[this.currentRumahIndex];
        if (this.callbacks.onOpenJavaneseDialog) {
          this.callbacks.onOpenJavaneseDialog(nextQ, this.currentRumahIndex, this.activeRumahQuestions.length);
        }
      } else {
        if (this.callbacks.onCloseJavaneseDialog) {
          this.callbacks.onCloseJavaneseDialog();
        }
        this.playHouseErrandCutscene();
      }
    } else if (this.currentArea === 'pasar') {
      if (this.activeMerchantItemKey) {
        const item = this.shoppingList.find(s => s.id === this.activeMerchantItemKey);
        if (item) {
          item.paid = true;
          item.collected = true;
        }
        this.activeMerchantItemKey = null;
      } else {
        const unpaid = this.shoppingList.find(s => !s.paid);
        if (unpaid) {
          unpaid.paid = true;
          unpaid.collected = true;
        }
      }

      if (this.callbacks.onShoppingListUpdate) {
        this.callbacks.onShoppingListUpdate([...this.shoppingList]);
      }

      const paidCount = this.shoppingList.filter(s => s.paid).length;
      this.callbacks.onMissionProgress(paidCount, 3, 'Tumbas Gula, Endhog, lan Lenga Goreng ing Pasar');

      if (this.callbacks.onCloseJavaneseDialog) {
        this.callbacks.onCloseJavaneseDialog();
      }

      if (paidCount >= 3) {
        this.playEndingCutscene();
      } else {
        this.fpsController.setEnabled(true);
      }
    }
  }

  // Natural sitting pose helper for stationary NPCs (sitting students, Ayah on sofa, Adik on mat)
  // Natural sitting pose helper for stationary NPCs (sitting students, Ayah on sofa, Adik on mat)
  public static applySittingPose(npc: THREE.Group, groundElevation: number = 0, onFloor: boolean = false): void {
    const root = npc.getObjectByName('npcRoot');
    if (!root) return;

    npc.position.y = groundElevation;

    const leftLeg = root.getObjectByName('leftLeg');
    const rightLeg = root.getObjectByName('rightLeg');
    const leftThigh = root.getObjectByName('leftThigh');
    const rightThigh = root.getObjectByName('rightThigh');
    const leftShin = root.getObjectByName('leftShin');
    const rightShin = root.getObjectByName('rightShin');

    if (onFloor) {
      // Sitting cross-legged or comfortably on floor mat
      root.position.y = -0.74;
      if (leftThigh && leftShin) {
        leftThigh.rotation.set(-1.42, 0.45, 0.1);
        leftShin.rotation.set(0.1, 0.8, 0);
      } else if (leftLeg) {
        leftLeg.rotation.set(-1.42, 0.35, 0);
      }
      if (rightThigh && rightShin) {
        rightThigh.rotation.set(-1.42, -0.45, -0.1);
        rightShin.rotation.set(0.1, -0.8, 0);
      } else if (rightLeg) {
        rightLeg.rotation.set(-1.42, -0.35, 0);
      }
    } else {
      // Lower root so pelvis rests flush on chair or sofa seat surface (y = 0.44)
      root.position.y = -0.42;

      // When seated against a chair backrest, hide bulky back-mounted backpack
      const backpack = root.getObjectByName('backpack');
      const pouch = root.getObjectByName('pouch');
      if (backpack) backpack.visible = false;
      if (pouch) pouch.visible = false;

      // Natural 90-degree leg bend:
      // Thighs extend forward horizontally under desk
      if (leftThigh && leftShin) {
        leftThigh.rotation.set(-1.42, 0.02, 0);
        // Shin bends 90 degrees down vertically to floor
        leftShin.rotation.set(1.42, 0, 0);
      } else if (leftLeg) {
        leftLeg.rotation.set(-1.42, 0.02, 0);
      }

      if (rightThigh && rightShin) {
        rightThigh.rotation.set(-1.42, -0.02, 0);
        // Shin bends 90 degrees down vertically to floor
        rightShin.rotation.set(1.42, 0, 0);
      } else if (rightLeg) {
        rightLeg.rotation.set(-1.42, -0.02, 0);
      }

      // If female student wears skirt, drape skirt forward over lap
      const skirt = root.getObjectByName('skirt');
      if (skirt) {
        skirt.rotation.x = -1.15;
        skirt.position.set(0, 0.82, 0.12);
        skirt.scale.set(1.05, 0.8, 1.25);
      }

      // Natural student arms: resting forward on desk surface / on notebooks!
      const leftArm = root.getObjectByName('leftArm');
      const rightArm = root.getObjectByName('rightArm');
      if (leftArm) {
        // Arm bent forward resting hand on desk/book
        leftArm.rotation.set(-0.95, 0.22, -0.15);
      }
      if (rightArm) {
        // Arm bent forward resting hand on desk/pen
        rightArm.rotation.set(-0.95, -0.22, 0.15);
      }
    }

    const nameplate = npc.getObjectByName('nameplate');
    if (nameplate) {
      nameplate.position.y = onFloor ? 1.45 : 1.78;
    }
  }

  // Pose helper for Ibu carrying market groceries (basket with gula pasir, eggs, cooking oil bottle & herbs)
  public static applyMotherCarryingGroceriesPose(npcIbu: THREE.Group): void {
    const root = npcIbu.getObjectByName('npcRoot');
    if (!root) return;

    const leftArm = root.getObjectByName('leftArm') as THREE.Group;
    const rightArm = root.getObjectByName('rightArm') as THREE.Group;

    // Both arms bent forward to cradle and hold the shopping basket
    if (leftArm) {
      leftArm.rotation.set(-0.72, 0.35, 0.18);
    }
    if (rightArm) {
      rightArm.rotation.set(-0.72, -0.35, -0.18);
    }

    // Create the vibrant Indonesian market shopping basket / tas belanja
    const basketGroup = new THREE.Group();
    basketGroup.name = 'groceriesBasket';
    basketGroup.position.set(0, 1.02, 0.32);

    // 1. Traditional woven basket / tote bag (Tas Anyaman Bambu / Pandan)
    const basketMat = new THREE.MeshStandardMaterial({
      color: 0xd97706, // warm woven honey bamboo
      roughness: 0.65,
      metalness: 0.05
    });
    const basketTrimMat = new THREE.MeshStandardMaterial({
      color: 0x92400e, // darker teak rim trim
      roughness: 0.5
    });

    // Basket main body
    const basketBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.26, 0.24),
      basketMat
    );
    basketBody.castShadow = true;
    basketGroup.add(basketBody);

    // Rim border
    const basketRim = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.035, 0.26),
      basketTrimMat
    );
    basketRim.position.y = 0.13;
    basketGroup.add(basketRim);

    // Woven handles curved up toward Ibu's hands
    const handleMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.6 });
    const handleL = new THREE.Mesh(
      new THREE.TorusGeometry(0.09, 0.012, 6, 16, Math.PI),
      handleMat
    );
    handleL.rotation.set(0, 0, Math.PI);
    handleL.position.set(-0.13, 0.13, 0);

    const handleR = new THREE.Mesh(
      new THREE.TorusGeometry(0.09, 0.012, 6, 16, Math.PI),
      handleMat
    );
    handleR.rotation.set(0, 0, Math.PI);
    handleR.position.set(0.13, 0.13, 0);
    basketGroup.add(handleL, handleR);

    // 2. GROCERY ITEM 1: Kantong Plastik Gula Pasir Super (Crystalline bag with red tie)
    const gulaMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.25,
      metalness: 0.1,
      transparent: true,
      opacity: 0.92
    });
    const crimpMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 });

    const gulaBag = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.18, 0.09), gulaMat);
    gulaBag.position.set(-0.08, 0.11, 0.02);
    gulaBag.rotation.set(0.1, 0.15, -0.1);

    const gulaCrimp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.02), crimpMat);
    gulaCrimp.position.set(-0.08, 0.20, 0.02);
    gulaCrimp.rotation.set(0.1, 0.15, -0.1);
    basketGroup.add(gulaBag, gulaCrimp);

    // 3. GROCERY ITEM 2: Endhog Pitik Seger (Cluster of brown chicken eggs)
    const eggTray = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.05, 0.12),
      new THREE.MeshStandardMaterial({ color: 0xa87140, roughness: 0.7 })
    );
    eggTray.position.set(0.08, 0.08, 0.02);
    basketGroup.add(eggTray);

    const eggMat = new THREE.MeshStandardMaterial({ color: 0xedd6be, roughness: 0.45 });
    [
      [0.05, 0.13, 0.04],
      [0.11, 0.13, 0.04],
      [0.05, 0.13, -0.01],
      [0.11, 0.13, -0.01],
      [0.08, 0.16, 0.015]
    ].forEach(([ex, ey, ez]) => {
      const egg = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), eggMat);
      egg.scale.set(0.85, 1.25, 0.85);
      egg.position.set(ex, ey, ez);
      basketGroup.add(egg);
    });

    // 4. GROCERY ITEM 3: Botol Lenga Goreng (Golden translucent bottle with red cap)
    const oilGroup = new THREE.Group();
    oilGroup.position.set(0.0, 0.14, -0.05);
    oilGroup.rotation.set(-0.15, 0.2, 0.05);

    const bottleBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.042, 0.18, 12),
      new THREE.MeshStandardMaterial({
        color: 0xf59e0b, // rich golden vegetable oil
        roughness: 0.15,
        metalness: 0.15,
        transparent: true,
        opacity: 0.88
      })
    );
    const bottleNeck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.032, 0.06, 12),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.2, transparent: true, opacity: 0.9 })
    );
    bottleNeck.position.y = 0.11;

    const bottleCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.03, 10),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3 })
    );
    bottleCap.position.y = 0.15;

    const bottleLabel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.039, 0.041, 0.08, 12),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })
    );
    bottleLabel.position.y = 0.01;

    oilGroup.add(bottleBody, bottleNeck, bottleCap, bottleLabel);
    basketGroup.add(oilGroup);

    // 5. Fresh Green Scallion / Herb Stalks popping out
    const greenMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.4 });
    [-0.14, -0.12].forEach((gx, idx) => {
      const stalk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.012, 0.22, 6),
        greenMat
      );
      stalk.position.set(gx, 0.18, -0.04);
      stalk.rotation.set(-0.25, 0.1, -0.2 - idx * 0.15);
      basketGroup.add(stalk);
    });

    root.add(basketGroup);
  }

  private clearArea() {
    while (this.areaObjectsGroup.children.length > 0) {
      const obj = this.areaObjectsGroup.children[0];
      this.areaObjectsGroup.remove(obj);
    }
    this.obstacles = [];
    this.npcs = [];
    this.npcAgents = [];
    this.transitionPedestrians = [];
    this.parkVehicles = [];
    this.windPapers = [];
    this.particleSystems = [];
    this.flagMesh = null;
    this.heldTrash = null;
    this.hasWateringCan = false;
    this.isParkCompleted = false;
    this.callbacks.onHeldItemChange(null);
  }

  // -------------------------------------------------------------
  // AREA 1: SEKOLAH
  // -------------------------------------------------------------
  private buildSchoolArea() {
    this.scene.background = new THREE.Color(0xbfe3f7);
    this.scene.fog = new THREE.FogExp2(0xbfe3f7, 0.015);
    if (this.sunlight) this.sunlight.color.setHex(0xfff8e7);

    // 1. Courtyard Ground (40x40m)
    const groundGeo = new THREE.PlaneGeometry(80, 80);
    groundGeo.rotateX(-Math.PI / 2);
    const ground = new THREE.Mesh(groundGeo, EnvironmentBuilder.materials.pavement);
    ground.receiveShadow = true;
    this.areaObjectsGroup.add(ground);

    // Perimeter Grass borders
    const grassBorder1 = new THREE.Mesh(new THREE.PlaneGeometry(80, 20), EnvironmentBuilder.materials.grass);
    grassBorder1.rotateX(-Math.PI / 2);
    grassBorder1.position.set(0, 0.01, 30);
    this.areaObjectsGroup.add(grassBorder1);

    // 2. School Main Building
    const { group: schoolBuilding, obstacles: schoolObstacles } = EnvironmentBuilder.createSchoolBuilding();
    this.areaObjectsGroup.add(schoolBuilding);
    this.obstacles.push(...schoolObstacles);

    this.flagMesh = schoolBuilding.getObjectByName('schoolFlag') as THREE.Mesh;

    // 3. Perimeter Walls & Gate
    this.buildSchoolWallsAndGate();

    // 4. Waste Bins & Handwashing Station in dedicated Northwest Corner (Pojok Sekolah)
    const stationPad = new THREE.Mesh(
      new THREE.BoxGeometry(7.6, 0.06, 2.4),
      EnvironmentBuilder.materials.sidewalk
    );
    stationPad.position.set(-13.8, 0.03, -9.5);
    stationPad.receiveShadow = true;
    this.areaObjectsGroup.add(stationPad);

    // Hygienic Handwashing Sink Station placed neatly on the corner pad
    const handwash = EnvironmentBuilder.createHandwashingStation(-16.4, -9.5, 0);
    this.areaObjectsGroup.add(handwash);
    this.obstacles.push({ minX: -17.3, maxX: -15.5, minZ: -10.2, maxZ: -8.8 });

    // 4 Waste Bins aligned neatly on the corner pad
    const binsData: WasteBinData[] = [
      { id: 'bin_organik', category: 'organik', name: 'Organik', color: '#22c55e', position: [-14.8, 0.06, -9.5], rotation: 0 },
      { id: 'bin_kertas', category: 'kertas', name: 'Kertas', color: '#3b82f6', position: [-13.4, 0.06, -9.5], rotation: 0 },
      { id: 'bin_plastik', category: 'plastik', name: 'Plastik', color: '#eab308', position: [-12.0, 0.06, -9.5], rotation: 0 },
      { id: 'bin_anorganik', category: 'anorganik', name: 'Anorganik', color: '#64748b', position: [-10.6, 0.06, -9.5], rotation: 0 }
    ];

    binsData.forEach(b => {
      const binMesh = EnvironmentBuilder.createWasteBin(b);
      this.areaObjectsGroup.add(binMesh);
      this.obstacles.push({
        minX: b.position[0] - 0.5,
        maxX: b.position[0] + 0.5,
        minZ: b.position[2] - 0.5,
        maxZ: b.position[2] + 0.5
      });
    });

    // 5. School Sports & Ceremony Court (Lapangan Upacara & Olahraga)
    const sportsCourt = EnvironmentBuilder.createSchoolSportsCourt(0, 8.5);
    this.areaObjectsGroup.add(sportsCourt);
    // Basketball hoop obstacles at East [9.8, 8.5] and West [-9.8, 8.5]
    this.obstacles.push(
      { minX: 9.2, maxX: 10.8, minZ: 7.6, maxZ: 9.4 },
      { minX: -10.8, maxX: -9.2, minZ: 7.6, maxZ: 9.4 }
    );

    // Ceremonial Dais / Flag Podium in front of flagpole
    const ceremonyPodium = EnvironmentBuilder.createCeremonyPodium(0, -6.8);
    this.areaObjectsGroup.add(ceremonyPodium);
    this.obstacles.push({ minX: -1.4, maxX: 1.4, minZ: -7.8, maxZ: -5.8 });

    // Raised Flowerbeds along School Classroom Terrace
    EnvironmentBuilder.createSchoolTerraceFlowerbeds(this.areaObjectsGroup);
    this.obstacles.push(
      { minX: -17, maxX: -6, minZ: -14.2, maxZ: -12.8 },
      { minX: 6, maxX: 17, minZ: -14.2, maxZ: -12.8 }
    );

    // School Herbal Garden (Taman TOGA & Apotek Hidup)
    const togaGarden = EnvironmentBuilder.createTogaGarden(-15, -4);
    this.areaObjectsGroup.add(togaGarden);
    this.obstacles.push({ minX: -17.6, maxX: -12.4, minZ: -5.4, maxZ: -2.6 });

    // Traditional Reading Gazebo (Saung Literasi Hijau Siswa)
    const gazebo = EnvironmentBuilder.createReadingGazebo(-14.5, 14.5);
    this.areaObjectsGroup.add(gazebo);
    // Boundary collision boxes for gazebo railings & bookshelf (leaves front entrance open so students can enter)
    this.obstacles.push(
      { minX: -16.4, maxX: -12.6, minZ: 12.6, maxZ: 13.3 }, // back railing
      { minX: -16.4, maxX: -15.7, minZ: 13.0, maxZ: 16.4 }, // left railing & bookshelf
      { minX: -13.3, maxX: -12.6, minZ: 13.0, maxZ: 16.4 }  // right railing
    );

    // Student Bicycle Parking Stand (Tempat Parkir Sepeda)
    const bikeParking = EnvironmentBuilder.createBicycleParking(15.5, -4, -Math.PI / 2);
    this.areaObjectsGroup.add(bikeParking);
    this.obstacles.push({ minX: 14.6, maxX: 16.4, minZ: -5.9, maxZ: -2.1 });

    // Realistic School Security Guardhouse (Pos Satpam) next to gate
    const { group: guardhouse, obstacle: guardObstacle } = EnvironmentBuilder.createSecurityGuardhouse(-6.8, 19.5);
    this.areaObjectsGroup.add(guardhouse);
    this.obstacles.push(guardObstacle);

    // Courtyard Benches under trees
    const benchDataL: BenchRepairData = { id: 'sch_b1', position: [-15, 0.1, 5], repaired: true, name: 'Bangku Taman Sekolah' };
    const benchL = EnvironmentBuilder.createParkBench(benchDataL).group;
    benchL.rotation.y = Math.PI / 2;
    this.areaObjectsGroup.add(benchL);

    const benchDataR: BenchRepairData = { id: 'sch_b2', position: [15, 0.1, 5], repaired: true, name: 'Bangku Taman Sekolah' };
    const benchR = EnvironmentBuilder.createParkBench(benchDataR).group;
    benchR.rotation.y = -Math.PI / 2;
    this.areaObjectsGroup.add(benchR);

    // Rich Surrounding Neighborhood & Vista (Street, houses, shophouses, trees, hills)
    EnvironmentBuilder.createSurroundingNeighborhood(this.areaObjectsGroup);

    // 6. School Yard Trash Items (8 items)
    const schoolTrashItems: TrashItemData[] = [
      { id: 'st_1', name: 'Kertas Ulangan', category: 'kertas', description: 'Kertas lembar bekas ujian', points: 10, position: [-8, 0, 4], collected: false, modelType: 'paper' },
      { id: 'st_2', name: 'Botol Plastik Mineral', category: 'plastik', description: 'Botol air minum plastik', points: 10, position: [7, 0, 5], collected: false, modelType: 'bottle' },
      { id: 'st_3', name: 'Bungkus Makanan Ringan', category: 'anorganik', description: 'Bungkus plastik snack berminyak', points: 10, position: [-12, 0, 11], collected: false, modelType: 'snack_pack' },
      { id: 'st_4', name: 'Sisa Buah Apel', category: 'organik', description: 'Sisa makanan organik apel', points: 10, position: [11, 0, 2], collected: false, modelType: 'apple_core' },
      { id: 'st_5', name: 'Kertas Bungkus Nasi', category: 'kertas', description: 'Kertas coklat pembungkus', points: 10, position: [3, 0, 14], collected: false, modelType: 'paper' },
      { id: 'st_6', name: 'Kaleng Minuman Bersoda', category: 'anorganik', description: 'Kaleng aluminium soda', points: 10, position: [-3.5, 0, 16], collected: false, modelType: 'can' },
      { id: 'st_7', name: 'Daun Kering Gugur', category: 'organik', description: 'Daun pohon kering di halaman', points: 10, position: [14, 0, 12], collected: false, modelType: 'leaf' },
      { id: 'st_8', name: 'Gelas Plastik Teh', category: 'plastik', description: 'Gelas plastik es teh', points: 10, position: [-11, 0, -1], collected: false, modelType: 'plastic_cup' }
    ];

    this.totalSchoolTrash = schoolTrashItems.length;
    this.schoolTrashCleaned = 0;

    schoolTrashItems.forEach(t => {
      const trashMesh = EnvironmentBuilder.createTrashMesh(t);
      this.areaObjectsGroup.add(trashMesh);
    });

    // 7. Trees & Greenery
    const treePositions: [number, number, number][] = [
      [-16, -6, 1.2], [-16, 6, 1.0], [-18.5, 18.2, 1.15],
      [16, -6, 1.2], [16, 6, 1.1], [16, 16, 1.0],
      [-10, 22, 0.9], [10, 22, 0.9]
    ];

    treePositions.forEach(([tx, tz, sc]) => {
      const tree = EnvironmentBuilder.createTree(tx, tz, sc);
      this.areaObjectsGroup.add(tree);
      this.obstacles.push({
        minX: tx - 0.6,
        maxX: tx + 0.6,
        minZ: tz - 0.6,
        maxZ: tz + 0.6
      });
    });

    // Bushes along side
    [-10, -6, 6, 10, 14].forEach(x => {
      const bush = EnvironmentBuilder.createBush(x, -11, 0.7);
      this.areaObjectsGroup.add(bush);
    });

    // Courtyard Classical Street Lamps (Paved perimeter framing the sports court, clear of gazebo)
    [[-9.5, 15], [9.5, 15], [-9.5, 0], [9.5, 0]].forEach(([lx, lz]) => {
      const lamp = EnvironmentBuilder.createClassicLampPost(lx, lz);
      this.areaObjectsGroup.add(lamp);
      this.obstacles.push({
        minX: lx - 0.4,
        maxX: lx + 0.4,
        minZ: lz - 0.4,
        maxZ: lz + 0.4
      });
    });

    // 8. NPCs - Centralized Factory Model with NavMesh Pathfinding
    const npcStudent1 = GameEngine.createNPC('Rian', 'Siswa Peduli Lingkungan', -4, 8, 1.15);
    const npcStudent2 = GameEngine.createNPC('Tiara', 'Duta Adiwiyata', 7, 7, 1.1);
    const npcTeacher = GameEngine.createNPC('Pak Budi', 'Guru Pembina Lingkungan', 3, 1, 0.9);

    this.areaObjectsGroup.add(npcStudent1, npcStudent2, npcTeacher);
    this.npcs.push(npcStudent1, npcStudent2, npcTeacher);

    // Initialize autonomous NavMesh navigation agents
    this.npcAgents = [
      new NavMeshAgent(npcStudent1, 'sekolah', 1.15),
      new NavMeshAgent(npcStudent2, 'sekolah', 1.1),
      new NavMeshAgent(npcTeacher, 'sekolah', 0.9)
    ];

    // 9. Wind paper scraps for dynamic atmosphere
    for (let i = 0; i < 5; i++) {
      const wp = new THREE.Mesh(
        new THREE.PlaneGeometry(0.2, 0.2),
        new THREE.MeshBasicMaterial({ color: 0xf8fafc, side: THREE.DoubleSide })
      );
      wp.position.set((Math.random() - 0.5) * 20, 0.15, (Math.random() - 0.5) * 20);
      this.areaObjectsGroup.add(wp);
      this.windPapers.push(wp);
    }

    // Set obstacles & interactables for FPS Controller
    this.fpsController.setObstacles(this.obstacles, { minX: -19, maxX: 19, minZ: -12, maxZ: 25 });
    this.updateInteractablesList();
  }

  private buildSchoolWallsAndGate() {
    const wallMat = EnvironmentBuilder.materials.brickWall;
    const stoneMat = EnvironmentBuilder.materials.foundationStone;
    const railMat = new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.3, metalness: 0.7 });
    const goldMat = EnvironmentBuilder.materials.brassGold;

    // West wall
    const westWall = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.2, 36), wallMat);
    westWall.position.set(-20, 1.1, 4);
    westWall.castShadow = true;
    const westCoping = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.16, 36.2), stoneMat);
    westCoping.position.set(-20, 2.28, 4);
    this.areaObjectsGroup.add(westWall, westCoping);
    this.obstacles.push({ minX: -21, maxX: -19, minZ: -14, maxZ: 22 });

    // West Wall Decorative Iron Railing on top
    for (let z = -13; z <= 21; z += 1.5) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.55, 4), goldMat);
      spike.position.set(-20, 2.65, z);
      this.areaObjectsGroup.add(spike);
    }
    const westRail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 35, 6), railMat);
    westRail.rotateX(Math.PI / 2);
    westRail.position.set(-20, 2.5, 4);
    this.areaObjectsGroup.add(westRail);

    // Large Adiwiyata Motto Mural Sign mounted on West Wall inside courtyard
    const westMottoSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 1.6, 7.2),
      new THREE.MeshStandardMaterial({ map: ProceduralTextures.getSchoolMottoSign(), roughness: 0.4 })
    );
    westMottoSign.position.set(-19.5, 1.5, 4);
    westMottoSign.castShadow = true;
    this.areaObjectsGroup.add(westMottoSign);

    // East wall
    const eastWall = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.2, 36), wallMat);
    eastWall.position.set(20, 1.1, 4);
    eastWall.castShadow = true;
    const eastCoping = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.16, 36.2), stoneMat);
    eastCoping.position.set(20, 2.28, 4);
    this.areaObjectsGroup.add(eastWall, eastCoping);
    this.obstacles.push({ minX: 19, maxX: 21, minZ: -14, maxZ: 22 });

    // East Wall Railing on top
    for (let z = -13; z <= 21; z += 1.5) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.55, 4), goldMat);
      spike.position.set(20, 2.65, z);
      this.areaObjectsGroup.add(spike);
    }
    const eastRail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 35, 6), railMat);
    eastRail.rotateX(Math.PI / 2);
    eastRail.position.set(20, 2.5, 4);
    this.areaObjectsGroup.add(eastRail);

    // South wall with Gate
    const southWallLeft = new THREE.Mesh(new THREE.BoxGeometry(15, 2.2, 0.8), wallMat);
    southWallLeft.position.set(-11.5, 1.1, 22);
    const southCopingL = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.16, 1.0), stoneMat);
    southCopingL.position.set(-11.5, 2.28, 22);

    const southWallRight = new THREE.Mesh(new THREE.BoxGeometry(15, 2.2, 0.8), wallMat);
    southWallRight.position.set(11.5, 1.1, 22);
    const southCopingR = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.16, 1.0), stoneMat);
    southCopingR.position.set(11.5, 2.28, 22);

    this.areaObjectsGroup.add(southWallLeft, southCopingL, southWallRight, southCopingR);

    // Railings on south wall
    for (let x = -18; x <= -4.5; x += 1.5) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.55, 4), goldMat);
      spike.position.set(x, 2.65, 22);
      this.areaObjectsGroup.add(spike);
    }
    for (let x = 4.5; x <= 18; x += 1.5) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.55, 4), goldMat);
      spike.position.set(x, 2.65, 22);
      this.areaObjectsGroup.add(spike);
    }

    this.obstacles.push(
      { minX: -19, maxX: -4, minZ: 21.5, maxZ: 22.5 },
      { minX: 4, maxX: 19, minZ: 21.5, maxZ: 22.5 }
    );

    // Educational banner on South wall right side
    const southMottoSign = new THREE.Mesh(
      new THREE.BoxGeometry(6.4, 1.4, 0.08),
      new THREE.MeshStandardMaterial({ map: ProceduralTextures.getSchoolMottoSign(), roughness: 0.4 })
    );
    southMottoSign.position.set(11.5, 1.4, 21.55);
    southMottoSign.castShadow = true;
    this.areaObjectsGroup.add(southMottoSign);

    // Gate pillars
    const gatePillarGeo = new THREE.BoxGeometry(1.3, 3.8, 1.3);
    const p1 = new THREE.Mesh(gatePillarGeo, EnvironmentBuilder.materials.pillarWhite);
    p1.position.set(-4, 1.9, 22);
    p1.castShadow = true;
    const p2 = new THREE.Mesh(gatePillarGeo, EnvironmentBuilder.materials.pillarWhite);
    p2.position.set(4, 1.9, 22);
    p2.castShadow = true;
    this.areaObjectsGroup.add(p1, p2);

    // Pillar Decorative Caps & Lanterns
    [-4, 4].forEach(px => {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.25, 1.5), stoneMat);
      cap.position.set(px, 3.9, 22);
      cap.castShadow = true;
      this.areaObjectsGroup.add(cap);

      const lamp = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.7 })
      );
      lamp.position.set(px, 4.3, 22);
      this.areaObjectsGroup.add(lamp);
    });

    // Grand Entrance Archway Beam
    const arch = new THREE.Mesh(new THREE.BoxGeometry(9.4, 1.2, 0.4), EnvironmentBuilder.materials.woodTrim);
    arch.position.set(0, 4.2, 22);
    arch.castShadow = true;
    this.areaObjectsGroup.add(arch);

    // Grand Entrance Official Banner on Archway (Front facing outside street)
    const archBannerFront = new THREE.Mesh(
      new THREE.BoxGeometry(9.0, 1.05, 0.05),
      new THREE.MeshStandardMaterial({ map: ProceduralTextures.getSchoolGateArchBanner(), roughness: 0.3 })
    );
    archBannerFront.position.set(0, 4.2, 22.23);
    this.areaObjectsGroup.add(archBannerFront);

    // Grand Entrance Official Banner on Archway (Back facing school courtyard)
    const archBannerBack = new THREE.Mesh(
      new THREE.BoxGeometry(9.0, 1.05, 0.05),
      new THREE.MeshStandardMaterial({ map: ProceduralTextures.getSchoolGateArchBanner(), roughness: 0.3 })
    );
    archBannerBack.position.set(0, 4.2, 21.77);
    archBannerBack.rotateY(Math.PI);
    this.areaObjectsGroup.add(archBannerBack);

    // Open Decorative Wrought Iron Gate Wings (Swung open welcoming into school)
    const gateWingL = new THREE.Group();
    gateWingL.position.set(-3.9, 0, 22);
    gateWingL.rotation.y = -Math.PI / 3; // open inwards
    const gateFrameL = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.4, 0.08), railMat);
    gateFrameL.position.set(1.8, 1.2, 0);
    gateWingL.add(gateFrameL);
    this.areaObjectsGroup.add(gateWingL);

    const gateWingR = new THREE.Group();
    gateWingR.position.set(3.9, 0, 22);
    gateWingR.rotation.y = Math.PI / 3; // open inwards
    const gateFrameR = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.4, 0.08), railMat);
    gateFrameR.position.set(-1.8, 1.2, 0);
    gateWingR.add(gateFrameR);
    this.areaObjectsGroup.add(gateWingR);
  }

  // -------------------------------------------------------------
  // CUTSCENES
  // -------------------------------------------------------------
  public playSchoolOpeningCutscene() {
    this.fpsController.setEnabled(false);

    const steps: CutsceneStep[] = [
      {
        title: 'SMK / SMA Negeri 1 Tunas Adiwiyata',
        narration: 'Selamat datang di SMK / SMA Negeri 1 Tunas Adiwiyata! Lingkungan sekolah hijau, asri, dan berbudaya Adiwiyata Mandiri.',
        duration: 5.5,
        cameraStart: { pos: [0, 8.5, 24], lookAt: [0, 4, -8] },
        cameraEnd: { pos: [0, 5.5, 12], lookAt: [0, 2.5, -12] }
      },
      {
        title: 'Sampah Berserakan di Lapangan',
        narration: 'Setelah jam istirahat berbunyi usai, beberapa sampah tertinggal di lapangan olahraga dan terbawa angin ke sudut taman.',
        duration: 5.0,
        cameraStart: { pos: [-10, 3.5, 9], lookAt: [-6, 0.5, 4] },
        cameraEnd: { pos: [8, 3.2, 8], lookAt: [4, 0.5, 5] }
      },
      {
        title: 'Misi 1: Bersihkan Halaman Sekolah',
        narration: 'MISI 1: Kumpulkan seluruh sampah di halaman dan pilah ke 4 tempat sampah di pojok sekolah: Organik, Kertas, Plastik, & Anorganik!',
        duration: 5.0,
        cameraStart: { pos: [-8, 3.2, -4], lookAt: [-13.5, 0.9, -9.5] },
        cameraEnd: { pos: [0, 1.8, 22], lookAt: [0, 1.6, -10] }
      }
    ];

    this.cutsceneController.start(steps);
  }

  public playSchoolCompleteCutscene() {
    this.fpsController.setEnabled(false);
    sound.playVictory();

    const steps: CutsceneStep[] = [
      {
        title: 'Halaman Sekolah Kembali Bersih',
        narration: 'Luar biasa! Setelah seluruh sampah dipilah dan dibersihkan, halaman sekolah kembali terlihat bersih, asri, dan rapi!',
        duration: 5.0,
        cameraStart: { pos: [0, 3, 4], lookAt: [0, 2.5, -15] },
        cameraEnd: { pos: [0, 7, 10], lookAt: [0, 3, -15] }
      },
      {
        title: 'Melangkah Menuju Taman Kota',
        narration: 'Misi di sekolah telah selesai! Sekarang, mari melangkah ke luar gerbang sekolah menuju kawasan Taman Kota Ceria yang membutuhkan perawatan kita.',
        duration: 5.5,
        cameraStart: { pos: [0, 3, 14], lookAt: [0, 2.5, 24] },
        cameraEnd: { pos: [0, 5, 22], lookAt: [0, 2, 45] }
      }
    ];

    this.cutsceneController.start(steps);
  }

  public playTransitionCutscene() {
    this.startArea('taman', true);
  }

  private buildTransitionRoadArea() {
    this.buildParkArea();
  }

  // -------------------------------------------------------------
  // AREA 2: TAMAN KOTA
  // -------------------------------------------------------------
  private buildParkArea() {
    // Warm afternoon lighting
    this.scene.background = new THREE.Color(0xfde68a); // Golden hour sky
    this.scene.fog = new THREE.FogExp2(0xfde68a, 0.014);
    if (this.sunlight) {
      this.sunlight.color.setHex(0xfbbf24);
      this.sunlight.position.set(-25, 30, -35);
    }

    // 1. Lush Green Park Terrain
    const parkGround = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), EnvironmentBuilder.materials.grass);
    parkGround.rotateX(-Math.PI / 2);
    parkGround.receiveShadow = true;
    this.areaObjectsGroup.add(parkGround);

    // Stone pathway cross
    const pathNorthSouth = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 80), EnvironmentBuilder.materials.pavement);
    pathNorthSouth.rotateX(-Math.PI / 2);
    pathNorthSouth.position.y = 0.01;
    pathNorthSouth.receiveShadow = true;

    const pathEastWest = new THREE.Mesh(new THREE.PlaneGeometry(80, 4.5), EnvironmentBuilder.materials.pavement);
    pathEastWest.rotateX(-Math.PI / 2);
    pathEastWest.position.y = 0.015;
    pathEastWest.receiveShadow = true;

    this.areaObjectsGroup.add(pathNorthSouth, pathEastWest);

    // 2. Central Gazebo
    const { group: gazebo, obstacles: gazeboObs } = EnvironmentBuilder.createGazebo(0, 0);
    this.areaObjectsGroup.add(gazebo);
    this.obstacles.push(...gazeboObs);

    // 3. Flower Beds needing watering (4 beds)
    const plantsData: PlantData[] = [
      { id: 'plant_1', name: 'Bunga Melati Layu', watered: false, position: [-8, 0, -8], flowerColor: '#ffffff' },
      { id: 'plant_2', name: 'Bunga Mawar Merah Kering', watered: false, position: [8, 0, -8], flowerColor: '#ef4444' },
      { id: 'plant_3', name: 'Bunga Matahari Kuning Layu', watered: false, position: [-8, 0, 8], flowerColor: '#facc15' },
      { id: 'plant_4', name: 'Bunga Anggrek Ungu Kering', watered: false, position: [8, 0, 8], flowerColor: '#a855f7' }
    ];

    this.totalPlants = plantsData.length;
    this.plantsWatered = 0;

    plantsData.forEach(p => {
      const plantMesh = EnvironmentBuilder.createFlowerBed(p);
      this.areaObjectsGroup.add(plantMesh);
      this.obstacles.push({
        minX: p.position[0] - 1.4,
        maxX: p.position[0] + 1.4,
        minZ: p.position[2] - 1.4,
        maxZ: p.position[2] + 1.4
      });
    });

    // 4. Watering Can Tool near park faucet (placed on an elevated stone plinth)
    const wateringPlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.38, 0.12, 12), EnvironmentBuilder.materials.curb);
    wateringPlinth.position.set(2.8, 0.06, 14);
    this.areaObjectsGroup.add(wateringPlinth);

    const wateringCan = EnvironmentBuilder.createWateringCan(2.8, 0.12, 14);
    this.areaObjectsGroup.add(wateringCan);

    // Faucet post
    const faucetPost = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 1.2, 8), EnvironmentBuilder.materials.woodTrim);
    faucetPost.position.set(2.8, 0.6, 14.5);
    this.areaObjectsGroup.add(faucetPost);

    // 5. Park Benches (one tilted bench needing repair)
    const benchesData: BenchRepairData[] = [
      { id: 'bench_1', position: [-12, 0, 0], repaired: false, name: 'Bangku Taman Kayu Roboh' },
      { id: 'bench_2', position: [12, 0, 0], repaired: true, name: 'Bangku Taman Timur' }
    ];

    this.totalBenches = 1;
    this.benchesRepaired = 0;

    benchesData.forEach(b => {
      const { group: benchMesh, obstacle } = EnvironmentBuilder.createParkBench(b);
      this.areaObjectsGroup.add(benchMesh);
      this.obstacles.push(obstacle);
    });

    // 6. Park Waste Bins Stations (Southwest & Northeast stations for easy player access)
    const parkBins: WasteBinData[] = [
      // Southwest Station
      { id: 'pbin_organik', category: 'organik', name: 'Organik', color: '#22c55e', position: [-14, 0, 6], rotation: Math.PI / 4 },
      { id: 'pbin_kertas', category: 'kertas', name: 'Kertas', color: '#3b82f6', position: [-12.5, 0, 7.5], rotation: Math.PI / 4 },
      { id: 'pbin_plastik', category: 'plastik', name: 'Plastik', color: '#eab308', position: [-11, 0, 9], rotation: Math.PI / 4 },
      { id: 'pbin_anorganik', category: 'anorganik', name: 'Anorganik', color: '#64748b', position: [-9.5, 0, 10.5], rotation: Math.PI / 4 },
      // Northeast Station
      { id: 'pbin2_organik', category: 'organik', name: 'Organik', color: '#22c55e', position: [9.5, 0, -10.5], rotation: -3 * Math.PI / 4 },
      { id: 'pbin2_kertas', category: 'kertas', name: 'Kertas', color: '#3b82f6', position: [11, 0, -9], rotation: -3 * Math.PI / 4 },
      { id: 'pbin2_plastik', category: 'plastik', name: 'Plastik', color: '#eab308', position: [12.5, 0, -7.5], rotation: -3 * Math.PI / 4 },
      { id: 'pbin2_anorganik', category: 'anorganik', name: 'Anorganik', color: '#64748b', position: [14, 0, -6], rotation: -3 * Math.PI / 4 }
    ];

    parkBins.forEach(b => {
      const bMesh = EnvironmentBuilder.createWasteBin(b);
      this.areaObjectsGroup.add(bMesh);
      this.obstacles.push({
        minX: b.position[0] - 0.5,
        maxX: b.position[0] + 0.5,
        minZ: b.position[2] - 0.5,
        maxZ: b.position[2] + 0.5
      });
    });

    // 7. Park Scattered Trash Items (Balanced 8 items, 2 for each bin category)
    const parkTrashItems: TrashItemData[] = [
      { id: 'pt_1', name: 'Botol Plastik Minuman', category: 'plastik', description: 'Botol berserakan di rumput', points: 10, position: [-6, 0, -3], collected: false, modelType: 'bottle' },
      { id: 'pt_2', name: 'Bungkus Keripik Kentang', category: 'anorganik', description: 'Kemasan foil bekas camilan', points: 10, position: [-11, 0, -2], collected: false, modelType: 'snack_pack' },
      { id: 'pt_3', name: 'Kaleng Minuman Dingin', category: 'anorganik', description: 'Kaleng soda ditinggal pengunjung', points: 10, position: [6, 0, 4], collected: false, modelType: 'can' },
      { id: 'pt_4', name: 'Sampah Dedaunan Kering', category: 'organik', description: 'Ranting & daun kering di jalur', points: 10, position: [2, 0, -6], collected: false, modelType: 'leaf' },
      { id: 'pt_5', name: 'Koran & Kertas Brosur', category: 'kertas', description: 'Brosur taman tertiup angin', points: 10, position: [11, 0, -4], collected: false, modelType: 'paper' },
      { id: 'pt_6', name: 'Kotak Makanan Kertas', category: 'kertas', description: 'Kotak kertas makanan piknik', points: 10, position: [-3, 0, 11], collected: false, modelType: 'paper' },
      { id: 'pt_7', name: 'Gelas Kopi Plastik', category: 'plastik', description: 'Gelas plastik es kopi di bangku', points: 10, position: [-7, 0, 3], collected: false, modelType: 'plastic_cup' },
      { id: 'pt_8', name: 'Sisa Apel & Kulit Buah', category: 'organik', description: 'Sisa buah piknik di rerumputan', points: 10, position: [7, 0, -3], collected: false, modelType: 'apple_core' }
    ];

    this.totalParkTrash = parkTrashItems.length;
    this.parkTrashCleaned = 0;

    parkTrashItems.forEach(t => {
      const tMesh = EnvironmentBuilder.createTrashMesh(t);
      this.areaObjectsGroup.add(tMesh);
    });

    this.updateParkMissionProgress();

    // 8. Park Trees (positioned on grass lawns framing the pathways, completely open walkways)
    const parkTreePositions: [number, number, number][] = [
      [-18, -18, 1.4], [18, -18, 1.3], [-18, 18, 1.3], [18, 18, 1.4],
      [-5.5, 20, 1.25], [5.5, 20, 1.25],   // South pathway flanking trees (leaves walkway open)
      [-5.5, -20, 1.25], [5.5, -20, 1.25], // North pathway flanking trees
      [-20, -5.5, 1.25], [-20, 5.5, 1.25], // West pathway flanking trees
      [20, -5.5, 1.25], [20, 5.5, 1.25],   // East pathway flanking trees
      [-12, -12, 1.15], [12, -12, 1.15], [-12, 12, 1.15], [12, 12, 1.15]
    ];

    parkTreePositions.forEach(([tx, tz, sc]) => {
      const tree = EnvironmentBuilder.createTree(tx, tz, sc);
      this.areaObjectsGroup.add(tree);
      this.obstacles.push({
        minX: tx - 0.7,
        maxX: tx + 0.7,
        minZ: tz - 0.7,
        maxZ: tz + 0.7
      });
    });

    // Park Pathway Ornamental Street Lamps
    [[-6, -6], [6, -6], [-6, 6], [6, 6]].forEach(([lx, lz]) => {
      const lamp = EnvironmentBuilder.createClassicLampPost(lx, lz);
      this.areaObjectsGroup.add(lamp);
      this.obstacles.push({
        minX: lx - 0.4,
        maxX: lx + 0.4,
        minZ: lz - 0.4,
        maxZ: lz + 0.4
      });
    });

    // 9. Park NPCs - Centralized Factory Model with NavMesh Pathfinding
    const npcVisitor1 = this.createNPC('Dina', 'Relawan Hijau Taman', -4, -10, 1.15);
    const npcVisitor2 = this.createNPC('Kakek Danu', 'Warga Senior Peduli', 8, 4, 0.85);

    this.areaObjectsGroup.add(npcVisitor1, npcVisitor2);
    this.npcs.push(npcVisitor1, npcVisitor2);

    this.npcAgents = [
      new NavMeshAgent(npcVisitor1, 'taman', 1.15),
      new NavMeshAgent(npcVisitor2, 'taman', 0.85)
    ];

    // 10. Surrounding Ornamental Fence, 4-Avenue Ring Road & Metropolis Vista
    this.parkVehicles = EnvironmentBuilder.createParkPerimeterAndCityVista(
      this.areaObjectsGroup,
      this.obstacles
    );

    // Set bounds - enclosed securely by the perimeter fence with panoramic 360-degree vistas
    this.fpsController.setObstacles(this.obstacles, { minX: -26.0, maxX: 26.0, minZ: -26.0, maxZ: 26.0 });
    this.updateInteractablesList();
  }

  public playParkOpeningCutscene() {
    this.fpsController.setEnabled(false);

    const steps: CutsceneStep[] = [
      {
        title: 'Kawasan Taman Kota Ceria',
        narration: 'Selamat datang di Taman Bunga Ceria! Taman kota asri di sore hari yang dikelilingi jalan raya lingkar kota, mobil yang berlalu-lalang, dan pagar megah berhias tombak emas.',
        duration: 6.0,
        cameraStart: { pos: [-8, 9, 48], lookAt: [0, 4, 26.5] },
        cameraEnd: { pos: [0, 5.2, 22], lookAt: [0, 2.5, 0] }
      },
      {
        title: 'Kondisi Taman Membutuhkan Perawatan',
        narration: 'Namun, beberapa pengunjung meninggalkan sampah berserakan di rerumputan, bangku taman roboh, dan petak bunga tampak layu membutuhkan air siraman.',
        duration: 5.5,
        cameraStart: { pos: [-12, 3.5, 4], lookAt: [-12, 0.8, 0] },
        cameraEnd: { pos: [-8, 2.8, -4], lookAt: [-8, 0.8, -8] }
      },
      {
        title: 'Misi 2: Bersihkan Sampah Taman Kota',
        narration: 'MISI 2: BERSIHKAN TAMAN KOTA. Pungut seluruh sampah yang berserakan dan pilah ke tong sampah yang sesuai! Kamu juga bisa merapikan bangku taman dan menyiram petak bunga untuk mendapatkan poin bonus.',
        duration: 5.5,
        cameraStart: { pos: [4, 2.8, 17], lookAt: [2.8, 0.6, 14] },
        cameraEnd: { pos: [0, 2.0, 16], lookAt: [0, 1.8, 0] }
      }
    ];

    this.cutsceneController.start(steps);
  }

  public playParkCompleteCutscene() {
    this.fpsController.setEnabled(false);
    sound.playVictory();

    const steps: CutsceneStep[] = [
      {
        title: 'Taman Kembali Asri & Mekar',
        narration: 'Luar biasa! Taman kota kembali asri, bunga-bunga bermekaran indah, dan bangku taman siap digunakan kembali!',
        duration: 5.5,
        cameraStart: { pos: [0, 5, 12], lookAt: [0, 2, 0] },
        cameraEnd: { pos: [0, 9, 20], lookAt: [0, 2, 0] }
      },
      {
        title: 'Pahlawan Lingkungan',
        narration: 'Kamu telah berhasil membuktikan dedikasi tinggi dalam merawat sekolah dan lingkungan publik!',
        duration: 5.0,
        cameraStart: { pos: [-8, 4, -4], lookAt: [-8, 1, -8] },
        cameraEnd: { pos: [0, 4, 10], lookAt: [0, 2, 0] }
      }
    ];

    this.cutsceneController.start(steps);
  }

  // -------------------------------------------------------------
  // AREA 3: TEPI SUNGAI (Bonus Showcase / Selectable)
  // -------------------------------------------------------------
  private buildRiverArea() {
    this.scene.background = new THREE.Color(0xa7f3d0);
    this.scene.fog = new THREE.FogExp2(0xa7f3d0, 0.012);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), EnvironmentBuilder.materials.darkGrass);
    ground.rotateX(-Math.PI / 2);
    this.areaObjectsGroup.add(ground);

    // River water stream
    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 80),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.1, metalness: 0.8, transparent: true, opacity: 0.85 })
    );
    water.rotateX(-Math.PI / 2);
    water.position.set(0, 0.05, 0);
    this.areaObjectsGroup.add(water);

    // River stone bridge
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(22, 0.8, 6), EnvironmentBuilder.materials.curb);
    bridge.position.set(0, 0.5, 0);
    this.areaObjectsGroup.add(bridge);

    // Trees
    for (let z = -25; z <= 25; z += 12) {
      this.areaObjectsGroup.add(EnvironmentBuilder.createTree(-14, z, 1.2));
      this.areaObjectsGroup.add(EnvironmentBuilder.createTree(14, z, 1.2));
    }
  }

  private playRiverCutscene() {
    this.fpsController.setEnabled(false);
    const steps: CutsceneStep[] = [
      {
        title: 'Area Tepi Sungai Lestari',
        narration: 'Selamat datang di area Sungai Lestari. Menjaga sungai bebas dari sampah plastik adalah kunci air bersih untuk masa depan.',
        duration: 6.0,
        cameraStart: { pos: [0, 8, -25], lookAt: [0, 1, 0] },
        cameraEnd: { pos: [0, 3, -5], lookAt: [0, 1, 15] }
      }
    ];
    this.cutsceneController.start(steps);
  }

  private onCutsceneFinished() {
    const cutscene = this.activeCutsceneType;
    this.activeCutsceneType = null;

    if (cutscene === 'sekolah_intro') {
      this.fpsController.setEnabled(true);
      this.fpsController.setPosition(-1.8, 0, 0.5, 0);
      this.callbacks.onMissionProgress(
        this.currentSekolahIndex,
        this.activeSekolahQuestions.length,
        'Maju menyang papan tulis lan jangkepi aksara Jawa (SMA/SMK)'
      );
      this.callbacks.onScoreChange(
        this.score,
        0,
        'Pak Budi: "Le, coba maju dhisik menyang papan tulis. Tulisan aksara Jawa ing papan tulis iki dilengkapi, ya."',
        true
      );
    } else if (cutscene === 'sekolah_exit') {
      // Transition from School to Home area
      this.startArea('rumah', true);
    } else if (cutscene === 'rumah_intro') {
      this.fpsController.setEnabled(true);
      this.fpsController.setPosition(0, 0, 3.5, -Math.PI / 4);
      this.callbacks.onMissionProgress(
        this.currentRumahIndex,
        this.activeRumahQuestions.length,
        'Matur marang Ibu babagan pasinaon ing sekolah (SMA/SMK)'
      );
      this.callbacks.onScoreChange(
        this.score,
        0,
        'Ibu: "Le, kene lungguh dhisik. Kepriye pasinaonmu ing sekolah mau?"',
        true
      );
    } else if (cutscene === 'rumah_errand') {
      // Transition from Home to Traditional Market
      this.startArea('pasar', true);
    } else if (cutscene === 'pasar_intro') {
      this.fpsController.setEnabled(true);
      this.fpsController.setPosition(0, 0, -8, 0);
      const paidCount = this.shoppingList.filter((s) => s.paid).length;
      this.callbacks.onMissionProgress(
        paidCount,
        3,
        'Tumbas Gula, Endhog, lan Lenga Goreng ing Pasar'
      );
      if (this.callbacks.onShoppingListUpdate) {
        this.callbacks.onShoppingListUpdate([...this.shoppingList]);
      }
      this.callbacks.onScoreChange(
        this.score,
        0,
        'Pasar Tradisional: Golekana los Pak Slamet (Gula), Bu Darmi (Endhog), lan Pak Tejo (Lenga)!',
        true
      );
    } else if (cutscene === 'ending') {
      if (this.callbacks.onFinalScoreSummary) {
        this.callbacks.onFinalScoreSummary({
          total: this.score,
          sekolah: this.scoreSekolah,
          rumah: this.scoreRumah,
          pasar: this.scorePasar
        });
      }
      this.callbacks.onGameComplete();
    } else {
      // Fallback if cutscene type was not explicitly set
      if (this.currentArea === 'sekolah') {
        if (this.currentSekolahIndex >= this.activeSekolahQuestions.length) {
          this.startArea('rumah', true);
        } else {
          this.fpsController.setEnabled(true);
          this.fpsController.setPosition(-1.8, 0, 0.5, 0);
        }
      } else if (this.currentArea === 'rumah') {
        if (this.currentRumahIndex >= this.activeRumahQuestions.length) {
          this.startArea('pasar', true);
        } else {
          this.fpsController.setEnabled(true);
          this.fpsController.setPosition(0, 0, 3.5, -Math.PI / 4);
        }
      } else if (this.currentArea === 'pasar') {
        const paidCount = this.shoppingList.filter((s) => s.paid).length;
        if (paidCount >= 3) {
          if (this.callbacks.onFinalScoreSummary) {
            this.callbacks.onFinalScoreSummary({
              total: this.score,
              sekolah: this.scoreSekolah,
              rumah: this.scoreRumah,
              pasar: this.scorePasar
            });
          }
          this.callbacks.onGameComplete();
        } else {
          this.fpsController.setEnabled(true);
          this.fpsController.setPosition(0, 0, -8, 0);
        }
      }
    }
  }

  private updateParkMissionProgress() {
    this.callbacks.onMissionProgress(
      this.parkTrashCleaned,
      this.totalParkTrash,
      'Bersihkan Sampah Taman Kota'
    );
  }

  // -------------------------------------------------------------
  // INTERACTION LOGIC
  // -------------------------------------------------------------
  public handleInteraction() {
    let target = this.fpsController.currentTarget;

    // Smart Proximity Fallback: If player holds trash and is standing near a bin,
    // automatically target the closest bin within 3.2 meters if not aiming directly at one
    if ((!target || target.type !== 'bin') && this.heldTrash) {
      const playerPos = this.fpsController.getPosition();
      let closestBin: InteractionTarget | null = null;
      let minDistance = 3.2;

      this.areaObjectsGroup.traverse(child => {
        if (child.userData && child.userData.interactable && child.userData.type === 'bin') {
          const worldPos = new THREE.Vector3();
          child.getWorldPosition(worldPos);
          const dist = playerPos.distanceTo(worldPos);
          if (dist < minDistance) {
            minDistance = dist;
            closestBin = {
              type: 'bin',
              id: child.userData.id,
              title: child.userData.title,
              prompt: child.userData.prompt || 'Masukkan Sampah',
              distance: dist,
              details: { ...child.userData, ...(child.userData.details || {}) }
            };
          }
        }
      });

      if (closestBin) {
        target = closestBin;
      }
    }

    if (!target) {
      if (this.currentArea === 'sekolah') {
        const pos = this.fpsController.getPosition();
        // Proximity fallback: If player is near the front of the classroom facing the board
        if (pos.z <= -3.5 && this.currentSekolahIndex < this.activeSekolahQuestions.length) {
          this.interactWithBlackboard();
          return;
        }
      }
      return;
    }

    switch (target.type) {
      case 'blackboard':
        this.interactWithBlackboard();
        break;
      case 'mother':
        this.interactWithMother();
        break;
      case 'merchant':
        this.interactWithMerchant(target);
        break;
      case 'trash':
        this.interactWithTrash(target);
        break;
      case 'bin':
        this.interactWithBin(target);
        break;
      case 'watering_can':
        this.interactWithWateringCan();
        break;
      case 'plant':
        this.interactWithPlant(target);
        break;
      case 'bench':
        this.interactWithBench(target);
        break;
      case 'npc':
        this.interactWithNPC(target);
        break;
    }
  }

  private interactWithTrash(target: InteractionTarget) {
    if (this.heldTrash) {
      this.callbacks.onScoreChange(
        this.score,
        0,
        `Tanganmu sudah memegang "${this.heldTrash.name}". Masukkan dulu ke tempat sampah yang sesuai!`,
        false
      );
      sound.playWrong();
      return;
    }

    const trashObj = this.areaObjectsGroup.getObjectByName(`trash_${target.id}`);
    if (trashObj) {
      this.areaObjectsGroup.remove(trashObj);
    }

    this.heldTrash = target.details?.itemData;
    this.callbacks.onHeldItemChange(this.heldTrash ? this.heldTrash.name : null, this.heldTrash?.category);

    this.score += 5;
    sound.playPickup();
    this.callbacks.onScoreChange(
      this.score,
      5,
      `Mengambil ${target.title} (+5 Poin). Masukkan ke tong sampah yang cocok!`,
      true
    );

    this.updateInteractablesList();
  }

  private interactWithBin(target: InteractionTarget) {
    if (!this.heldTrash) {
      this.callbacks.onScoreChange(
        this.score,
        0,
        `Kamu belum memegang sampah! Cari dan ambil sampah terlebih dahulu.`,
        false
      );
      return;
    }

    // Comprehensive category extraction to guarantee 100% correct match
    let binCategory: TrashCategory | undefined =
      target.details?.category ||
      target.details?.details?.category ||
      target.details?.binCategory;

    if (!binCategory && target.id) {
      const idLower = target.id.toLowerCase();
      if (idLower.includes('anorganik')) {
        binCategory = 'anorganik';
      } else if (idLower.includes('organik')) {
        binCategory = 'organik';
      } else if (idLower.includes('kertas')) {
        binCategory = 'kertas';
      } else if (idLower.includes('plastik')) {
        binCategory = 'plastik';
      }
    }

    const itemCategory = this.heldTrash.category;

    if (binCategory === itemCategory) {
      // Correct sorting!
      this.score += 10;
      this.correctCount++;
      sound.playCorrect();

      const binName = target.title || `Tong ${binCategory.toUpperCase()}`;
      this.callbacks.onScoreChange(
        this.score,
        10,
        `+10 Poin — Benar! "${this.heldTrash.name}" berhasil dibuang ke ${binName}.`,
        true
      );

      // Animate bin lid open-close
      const binGroup =
        this.areaObjectsGroup.getObjectByName(`bin_${target.id}`) ||
        this.areaObjectsGroup.children.find(c => c.userData?.id === target.id) ||
        this.areaObjectsGroup.getObjectByName(target.id);

      if (binGroup) {
        const lid = binGroup.getObjectByName('binLid');
        if (lid) {
          lid.position.y = 1.25;
          setTimeout(() => {
            lid.position.y = 0.98;
          }, 400);
        }
      }

      this.heldTrash = null;
      if (this.hasWateringCan) {
        this.callbacks.onHeldItemChange('Penyiram Tanaman (Siap Pakai)', 'tool');
      } else {
        this.callbacks.onHeldItemChange(null);
      }

      // Increment progress
      if (this.currentArea === 'sekolah') {
        this.schoolTrashCleaned++;
        this.callbacks.onMissionProgress(this.schoolTrashCleaned, this.totalSchoolTrash, 'Bersihkan Sampah Halaman Sekolah');

        if (this.schoolTrashCleaned >= this.totalSchoolTrash) {
          setTimeout(() => {
            this.playSchoolCompleteCutscene();
          }, 800);
        }
      } else if (this.currentArea === 'taman') {
        this.parkTrashCleaned++;
        this.updateParkMissionProgress();
        this.checkParkCompletion();
      }

      this.updateInteractablesList();
    } else {
      // Incorrect sorting
      this.score = Math.max(0, this.score - 5);
      this.mistakeCount++;
      sound.playWrong();

      const correctHint = itemCategory === 'organik' ? 'Tong Hijau (Organik)'
        : itemCategory === 'kertas' ? 'Tong Biru (Kertas)'
        : itemCategory === 'plastik' ? 'Tong Kuning (Plastik)'
        : 'Tong Abu-abu (Anorganik)';

      this.callbacks.onScoreChange(
        this.score,
        -5,
        `-5 Poin — Kurang tepat. "${this.heldTrash.name}" (${itemCategory.toUpperCase()}) harusnya ke ${correctHint}!`,
        false
      );
    }
  }

  private interactWithWateringCan() {
    if (this.heldTrash) {
      this.callbacks.onScoreChange(
        this.score,
        0,
        `Tanganmu sedang memegang "${this.heldTrash.name}". Masukkan dulu ke tong sampah sebelum mengambil alat!`,
        false
      );
      sound.playWrong();
      return;
    }

    const toolObj = this.areaObjectsGroup.getObjectByName('watering_can_prop');
    if (toolObj) {
      this.areaObjectsGroup.remove(toolObj);
    }

    this.hasWateringCan = true;
    sound.playPickup();
    this.callbacks.onHeldItemChange('Penyiram Tanaman (Siap Pakai)', 'tool');
    this.callbacks.onScoreChange(
      this.score,
      10,
      '+10 Poin Bonus — Mengambil Penyiram Tanaman! Siram petak bunga yang layu untuk bonus poin.',
      true
    );

    this.updateInteractablesList();
  }

  private interactWithPlant(target: InteractionTarget) {
    if (!this.hasWateringCan) {
      sound.playWrong();
      this.callbacks.onScoreChange(
        this.score,
        0,
        'Kamu butuh alat penyiram tanaman terlebih dahulu! Ambil di dekat keran air.',
        false
      );
      return;
    }

    const plantGroup = this.areaObjectsGroup.getObjectByName(`plant_${target.id}`);
    if (plantGroup && plantGroup.userData) {
      plantGroup.userData.interactable = false;

      // Transform flowers to radiant blooming state & moisten soil
      EnvironmentBuilder.bloomFlowerBed(plantGroup as THREE.Group, target.details?.plantData);

      this.plantsWatered++;
      this.score += 15;
      this.correctCount++;
      sound.playWater();

      this.callbacks.onScoreChange(
        this.score,
        15,
        `+15 Poin Bonus — ${target.title} disiram dan mekar segar kembali!`,
        true
      );

      this.updateInteractablesList();
    }
  }

  private interactWithBench(target: InteractionTarget) {
    const benchGroup = this.areaObjectsGroup.getObjectByName(`bench_${target.id}`);
    if (benchGroup && benchGroup.userData) {
      benchGroup.userData.interactable = false;

      const model = benchGroup.getObjectByName('benchModel');
      if (model) {
        model.rotation.z = 0;
        model.position.y = 0;
      }

      this.benchesRepaired++;
      this.score += 20;
      this.correctCount++;
      sound.playRepair();

      this.callbacks.onScoreChange(
        this.score,
        20,
        `+20 Poin Bonus — Bangku taman berhasil dirapikan! Warga dapat duduk dengan nyaman.`,
        true
      );

      this.updateInteractablesList();
    }
  }

  private interactWithNPC(target: InteractionTarget) {
    sound.playClick();
    const name = target.details?.name || target.title || 'Warga';

    if (this.currentArea === 'sekolah') {
      if (name.includes('Pak Budi') || name.includes('Guru')) {
        if (this.currentSekolahIndex < this.activeSekolahQuestions.length) {
          this.interactWithBlackboard();
          return;
        } else {
          this.callbacks.onScoreChange(
            this.score,
            0,
            'Pak Budi: "Apik Le, pasinaon aksara Jawa wis rampung. Aja lali disinaoni maneh ing omah ya!"',
            true
          );
          return;
        }
      } else if (name.includes('Rian')) {
        this.callbacks.onScoreChange(
          this.score,
          0,
          'Rian: "Ayo Le, majuo menyang papan tulis, jangkepana aksara Jawa kuwi!"',
          true
        );
        return;
      } else if (name.includes('Tiara')) {
        this.callbacks.onScoreChange(
          this.score,
          0,
          'Tiara: "Sandhangan swara lan pasangane gatekna tenan ya supaya bener."',
          true
        );
        return;
      } else if (name.includes('Siti')) {
        this.callbacks.onScoreChange(
          this.score,
          0,
          'Siti: "Semangat Le, kowe mesthi bisa ngrampungake kabeh soal aksara Jawa saka Pak Guru!"',
          true
        );
        return;
      }
    } else if (this.currentArea === 'rumah') {
      if (name.includes('Ibu')) {
        this.interactWithMother();
        return;
      } else if (name.includes('Bapak')) {
        this.callbacks.onScoreChange(
          this.score,
          0,
          'Bapak: "Lha kae Ibumu wis ngenteni ing pawon, Le. Gage dipun biyantu ya."',
          true
        );
        return;
      } else if (name.includes('Adhik')) {
        this.callbacks.onScoreChange(
          this.score,
          0,
          'Adhik: "Mas, mangke dolanan bareng maneh ya yen sampun rampung mbiyantu Ibu!"',
          true
        );
        return;
      }
    } else if (this.currentArea === 'pasar') {
      if (name.includes('Slamet') || target.id === 'gula') {
        this.interactWithMerchant({ ...target, id: 'gula' });
        return;
      } else if (name.includes('Darmi') || target.id === 'endhog') {
        this.interactWithMerchant({ ...target, id: 'endhog' });
        return;
      } else if (name.includes('Tejo') || target.id === 'lenga') {
        this.interactWithMerchant({ ...target, id: 'lenga' });
        return;
      }
    }

    this.callbacks.onScoreChange(
      this.score,
      0,
      `${name}: "Sugeng rawuh! Sumangga dipun lajengaken kegiyatanipun."`,
      true
    );
  }

  private checkParkCompletion() {
    if (this.isParkCompleted) return;
    if (this.parkTrashCleaned >= this.totalParkTrash) {
      this.isParkCompleted = true;
      sound.playVictory();
      this.score += 25;
      this.callbacks.onScoreChange(
        this.score,
        25,
        '🎉 Luar Biasa! Semua sampah di Taman Bunga Ceria telah bersih dan dipilah!',
        true
      );
      setTimeout(() => {
        this.playParkCompleteCutscene();
      }, 900);
    }
  }

  private updateInteractablesList() {
    const list: THREE.Object3D[] = [];
    this.areaObjectsGroup.traverse(child => {
      if (child.userData && child.userData.interactable) {
        list.push(child);
      }
    });
    this.fpsController.setInteractables(list);
  }

  // -------------------------------------------------------------
  // ANIMATION LOOP
  // -------------------------------------------------------------
  private animate() {
    this.animationFrameId = requestAnimationFrame(this.animate);

    // Clamp frame delta to 0.04s max (25fps lower bound) to prevent positional teleportation or physics stutter
    const delta = Math.min(this.clock.getDelta(), 0.04);
    const elapsedTime = this.clock.getElapsedTime();

    // 1. Cutscene or FPS update
    if (this.cutsceneController.active()) {
      this.cutsceneController.update(delta);
    } else {
      this.fpsController.update(delta);
      this.callbacks.onTargetChange(this.fpsController.currentTarget);
    }

    // 2. Animate flag waving ONLY when in outdoor/transisi area and not in ringan mode
    if (this.flagMesh && this.currentArea === 'jalan_transisi' && this.currentQuality !== 'ringan') {
      const pos = this.flagMesh.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const u = pos.getX(i);
        const wave = Math.sin(elapsedTime * 6 + u * 3) * 0.12 * (u / 2.2);
        pos.setZ(i, wave);
      }
      pos.needsUpdate = true;
    }

    // 3. Autonomous NPC Walking & Animation (Ground-planted, no floating)
    this.updateNPCs(delta, elapsedTime);
    if (this.currentArea === 'jalan_transisi') {
      this.updateTransitionPedestrians(delta, elapsedTime);
    } else if (this.currentArea === 'taman') {
      this.updateParkVehicles(delta);
    }

    // 4. Dynamic Sky & Atmosphere (Drifting cumulus clouds, flying birds, corona pulse, sun dust)
    this.skySystem.update(delta, elapsedTime, this.camera);

    // 5. Animate wind paper scraps ONLY when in outdoor transisi area and not in ringan mode
    if (this.currentArea === 'jalan_transisi' && this.currentQuality !== 'ringan') {
      this.windPapers.forEach((wp, i) => {
        wp.position.x += Math.sin(elapsedTime * 1.5 + i) * 0.02 + 0.01;
        wp.position.z += Math.cos(elapsedTime * 1.2 + i) * 0.02;
        wp.rotation.z += 0.02;
      });
    }

    // 6. Render Three.js scene
    this.renderer.render(this.scene, this.camera);
  }

  private updateNPCs(delta: number, elapsedTime: number) {
    const playerPos = this.fpsController.getPosition();

    // Update NavMesh Agents with ground-clamped kinematics
    for (const agent of this.npcAgents) {
      agent.update(delta, elapsedTime, playerPos);
    }

    // Billboard overhead nameplate badge for ALL NPCs (including stationary sitting NPCs like Barra)
    for (const npc of this.npcs) {
      const nameplate = npc.getObjectByName('nameplate');
      if (nameplate) {
        nameplate.quaternion.copy(npc.quaternion).invert().multiply(this.camera.quaternion);
      }
    }
  }

  private updateTransitionPedestrians(delta: number, elapsedTime: number) {
    for (const ped of this.transitionPedestrians) {
      // Step position along Z
      ped.mesh.position.z += ped.speed * ped.dir * delta;

      // Turn around if boundaries reached
      if (ped.mesh.position.z > ped.maxZ && ped.dir > 0) {
        ped.dir = -1;
        ped.mesh.rotation.y = Math.PI;
      } else if (ped.mesh.position.z < ped.minZ && ped.dir < 0) {
        ped.dir = 1;
        ped.mesh.rotation.y = 0;
      }

      // Animate walking limbs
      const root = ped.mesh.getObjectByName('npcRoot');
      const leftLeg = ped.mesh.getObjectByName('leftLeg');
      const rightLeg = ped.mesh.getObjectByName('rightLeg');
      const leftArm = ped.mesh.getObjectByName('leftArm');
      const rightArm = ped.mesh.getObjectByName('rightArm');

      const walkCycle = Math.sin(elapsedTime * 7.5 + ped.phase);
      if (leftLeg) leftLeg.rotation.x = walkCycle * 0.45;
      if (rightLeg) rightLeg.rotation.x = -walkCycle * 0.45;
      if (leftArm) leftArm.rotation.x = -walkCycle * 0.38;
      if (rightArm) rightArm.rotation.x = walkCycle * 0.38;
      if (root) root.position.y = Math.abs(Math.sin(elapsedTime * 15 + ped.phase)) * 0.04;

      // Billboard overhead nameplate
      const nameplate = ped.mesh.getObjectByName('nameplate');
      if (nameplate) {
        nameplate.quaternion.copy(ped.mesh.quaternion).invert().multiply(this.camera.quaternion);
      }
    }
  }

  private updateParkVehicles(delta: number) {
    for (const v of this.parkVehicles) {
      v.distance += v.speed * delta;
      const tf = EnvironmentBuilder.getRingRoadCarTransform(v.distance, v.laneRadius, v.clockwise);
      v.mesh.position.set(tf.x, 0, tf.z);
      v.mesh.rotation.y = tf.heading;
    }
  }

  // Getters
  public getScore(): number {
    return this.score;
  }

  public getStats() {
    return {
      score: this.score,
      correctCount: this.correctCount,
      mistakeCount: this.mistakeCount,
      missionsCompleted: (this.schoolTrashCleaned >= this.totalSchoolTrash ? 1 : 0) +
        (this.parkTrashCleaned >= this.totalParkTrash ? 1 : 0)
    };
  }

  public resetGame() {
    this.score = 0;
    this.scoreSekolah = 0;
    this.scoreRumah = 0;
    this.scorePasar = 0;
    this.correctCount = 0;
    this.mistakeCount = 0;
    this.currentSekolahIndex = 0;
    this.currentRumahIndex = 0;
    this.activeSekolahQuestions = getRandomizedSekolahQuestions(4);
    this.activeRumahQuestions = getRandomizedRumahQuestions(3);
    this.activePasarTransactions = getRandomizedPasarTransactions();
    this.shoppingList = JSON.parse(JSON.stringify(INITIAL_SHOPPING_LIST));
    this.heldTrash = null;
    this.hasWateringCan = false;
    this.callbacks.onHeldItemChange(null);
    this.startArea('sekolah', true);
  }

  // =========================================================================
  // CENTRALIZED UNIFIED LOW-POLY NPC FACTORY
  // Single shared low-poly geometry & uniform material set (Zero random variation)
  // =========================================================================
  private static npcGeometries: {
    pelvis?: THREE.BoxGeometry;
    skirt?: THREE.CylinderGeometry;
    dasterSkirt?: THREE.CylinderGeometry;
    sarung?: THREE.CylinderGeometry;
    belt?: THREE.BoxGeometry;
    buckle?: THREE.BoxGeometry;
    torso?: THREE.BoxGeometry;
    torsoFemale?: THREE.BoxGeometry;
    tieKnot?: THREE.BoxGeometry;
    tieBody?: THREE.ConeGeometry;
    tieClip?: THREE.BoxGeometry;
    bowKnot?: THREE.SphereGeometry;
    bowWing?: THREE.ConeGeometry;
    badge?: THREE.CylinderGeometry;
    teacherBadge?: THREE.BoxGeometry;
    pocket?: THREE.BoxGeometry;
    pen?: THREE.CylinderGeometry;
    collar?: THREE.BoxGeometry;
    backpack?: THREE.BoxGeometry;
    pouch?: THREE.BoxGeometry;
    clipboard?: THREE.BoxGeometry;
    clipboardPaper?: THREE.BoxGeometry;
    clipboardClip?: THREE.BoxGeometry;
    caneStick?: THREE.CylinderGeometry;
    caneHandle?: THREE.TorusGeometry;
    lanyardBadge?: THREE.BoxGeometry;
    neck?: THREE.CylinderGeometry;
    head?: THREE.BoxGeometry;
    hairTop?: THREE.BoxGeometry;
    hairBack?: THREE.BoxGeometry;
    hairFringe?: THREE.BoxGeometry;
    hairSide?: THREE.BoxGeometry;
    pigtail?: THREE.CylinderGeometry;
    ponytail?: THREE.CylinderGeometry;
    hairBun?: THREE.SphereGeometry;
    hairPin?: THREE.CylinderGeometry;
    peci?: THREE.CylinderGeometry;
    headband?: THREE.BoxGeometry;
    ear?: THREE.CylinderGeometry;
    sleeve?: THREE.CylinderGeometry;
    wristband?: THREE.CylinderGeometry;
    arm?: THREE.CylinderGeometry;
    hand?: THREE.BoxGeometry;
    thigh?: THREE.CylinderGeometry;
    shin?: THREE.CylinderGeometry;
    leg?: THREE.CylinderGeometry;
    kidPants?: THREE.BoxGeometry;
    sock?: THREE.CylinderGeometry;
    sole?: THREE.BoxGeometry;
    shoeUpper?: THREE.BoxGeometry;
    shoeToe?: THREE.BoxGeometry;
    shadowDecal?: THREE.CircleGeometry;
    nameplate?: THREE.PlaneGeometry;
  } = {};

  private static npcMaterialsCache: Map<string, Record<string, THREE.Material | THREE.Material[]>> = new Map();

  public static getNPCArchetype(
    name: string,
    role: string
  ):
    | 'student_boy'
    | 'student_girl'
    | 'teacher_male'
    | 'volunteer_female'
    | 'senior_male'
    | 'mother'
    | 'father_home'
    | 'kid_sibling'
    | 'merchant_female'
    | 'merchant_male' {
    const n = name.toLowerCase();
    const r = role.toLowerCase();

    // 1. Ibu Rumah Tangga (Housewife clothes)
    if (n.includes('ibu') || r.includes('ibu')) {
      return 'mother';
    }
    // 2. Bapak Rumahan (Home relaxed clothes + sarung)
    if (n.includes('bapak') || n.includes('ayah') || r.includes('bapak') || r.includes('ayah')) {
      return 'father_home';
    }
    // 3. Adik / Adhik (Baju Anak Kecil santai)
    if (n.includes('adhik') || n.includes('adik') || r.includes('adhik') || r.includes('adik') || n.includes('anak')) {
      return 'kid_sibling';
    }
    // 4. Pedagang Pasar & Warga Pasar
    if (n.includes('darmi') || n.includes('minah') || r.includes('endhog')) {
      return 'merchant_female';
    }
    if (n.includes('slamet') || n.includes('tejo') || n.includes('dirjo') || r.includes('gula') || r.includes('lenga') || r.includes('kelontong') || r.includes('sembako') || r.includes('bakul') || r.includes('warga')) {
      return 'merchant_male';
    }
    // 5. Sekolah & Taman
    if (n.includes('tiara') || n.includes('siswi') || n.includes('siti') || n.includes('maya') || r.includes('duta adiwiyata') || n.includes('putri')) {
      return 'student_girl';
    }
    if (n.includes('dina') || n.includes('relawan') || r.includes('relawan')) {
      return 'volunteer_female';
    }
    if (n.includes('budi') || n.includes('guru') || r.includes('guru')) {
      return 'teacher_male';
    }
    if (n.includes('danu') || n.includes('kakek') || r.includes('senior') || n.includes('opa')) {
      return 'senior_male';
    }
    return 'student_boy';
  }

  private static initNPCGeometries(): void {
    if (this.npcGeometries.pelvis) return;
    this.npcGeometries = {
      pelvis: new THREE.BoxGeometry(0.42, 0.22, 0.26),
      skirt: new THREE.CylinderGeometry(0.24, 0.38, 0.38, 16),
      dasterSkirt: new THREE.CylinderGeometry(0.24, 0.38, 0.65, 16),
      sarung: new THREE.CylinderGeometry(0.25, 0.28, 0.76, 16),
      belt: new THREE.BoxGeometry(0.43, 0.06, 0.27),
      buckle: new THREE.BoxGeometry(0.08, 0.07, 0.02),
      torso: new THREE.BoxGeometry(0.46, 0.52, 0.28),
      torsoFemale: new THREE.BoxGeometry(0.42, 0.50, 0.26),
      tieKnot: new THREE.BoxGeometry(0.08, 0.08, 0.03),
      tieBody: new THREE.ConeGeometry(0.06, 0.32, 4),
      tieClip: new THREE.BoxGeometry(0.08, 0.02, 0.02),
      bowKnot: new THREE.SphereGeometry(0.035, 8, 8),
      bowWing: new THREE.ConeGeometry(0.045, 0.09, 4),
      badge: new THREE.CylinderGeometry(0.04, 0.04, 0.02, 6),
      teacherBadge: new THREE.BoxGeometry(0.12, 0.04, 0.015),
      pocket: new THREE.BoxGeometry(0.1, 0.1, 0.02),
      pen: new THREE.CylinderGeometry(0.012, 0.012, 0.09, 6),
      collar: new THREE.BoxGeometry(0.14, 0.07, 0.03),
      backpack: new THREE.BoxGeometry(0.38, 0.44, 0.18),
      pouch: new THREE.BoxGeometry(0.3, 0.24, 0.08),
      clipboard: new THREE.BoxGeometry(0.24, 0.34, 0.03),
      clipboardPaper: new THREE.BoxGeometry(0.20, 0.30, 0.01),
      clipboardClip: new THREE.BoxGeometry(0.07, 0.03, 0.02),
      caneStick: new THREE.CylinderGeometry(0.014, 0.012, 0.88, 8),
      caneHandle: new THREE.TorusGeometry(0.05, 0.016, 8, 16, Math.PI),
      lanyardBadge: new THREE.BoxGeometry(0.08, 0.11, 0.01),
      neck: new THREE.CylinderGeometry(0.1, 0.11, 0.12, 8),
      head: new THREE.BoxGeometry(0.32, 0.34, 0.32),
      hairTop: new THREE.BoxGeometry(0.34, 0.14, 0.35),
      hairBack: new THREE.BoxGeometry(0.34, 0.28, 0.12),
      hairFringe: new THREE.BoxGeometry(0.34, 0.11, 0.12),
      hairSide: new THREE.BoxGeometry(0.05, 0.22, 0.16),
      pigtail: new THREE.CylinderGeometry(0.045, 0.02, 0.24, 8),
      ponytail: new THREE.CylinderGeometry(0.05, 0.025, 0.28, 8),
      hairBun: new THREE.SphereGeometry(0.10, 10, 10),
      hairPin: new THREE.CylinderGeometry(0.015, 0.015, 0.18, 6),
      peci: new THREE.CylinderGeometry(0.18, 0.185, 0.12, 16),
      headband: new THREE.BoxGeometry(0.36, 0.045, 0.36),
      ear: new THREE.CylinderGeometry(0.04, 0.04, 0.02, 6),
      sleeve: new THREE.CylinderGeometry(0.1, 0.1, 0.16, 8),
      wristband: new THREE.CylinderGeometry(0.08, 0.08, 0.05, 8),
      arm: new THREE.CylinderGeometry(0.075, 0.065, 0.44, 8),
      hand: new THREE.BoxGeometry(0.09, 0.12, 0.06),
      thigh: new THREE.CylinderGeometry(0.095, 0.088, 0.38, 8),
      shin: new THREE.CylinderGeometry(0.088, 0.082, 0.38, 8),
      leg: new THREE.CylinderGeometry(0.095, 0.085, 0.72, 8),
      kidPants: new THREE.BoxGeometry(0.38, 0.20, 0.24),
      sock: new THREE.CylinderGeometry(0.098, 0.09, 0.24, 8),
      sole: new THREE.BoxGeometry(0.16, 0.05, 0.32),
      shoeUpper: new THREE.BoxGeometry(0.15, 0.09, 0.28),
      shoeToe: new THREE.BoxGeometry(0.155, 0.07, 0.1),
      shadowDecal: new THREE.CircleGeometry(0.45, 12),
      nameplate: new THREE.PlaneGeometry(0.9, 0.28)
    };
  }

  private static getNPCMaterials(archetype: string): Record<string, THREE.Material | THREE.Material[]> {
    if (this.npcMaterialsCache.has(archetype)) {
      return this.npcMaterialsCache.get(archetype)!;
    }

    const skinTone = archetype === 'senior_male' ? '#edd3b6' : '#f5c697';
    const skinMat = new THREE.MeshStandardMaterial({ color: skinTone, roughness: 0.65 });
    const hairColor = archetype === 'senior_male' ? 0xcbd5e1 : 0x18181b;
    const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.85 });
    const shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35 });

    let faceType: 'boy' | 'girl' | 'teacher' | 'grandpa' | 'mother' | 'father' | 'kid' = 'boy';
    if (archetype === 'student_girl' || archetype === 'volunteer_female') faceType = 'girl';
    else if (archetype === 'mother' || archetype === 'merchant_female') faceType = 'mother';
    else if (archetype === 'father_home' || archetype === 'merchant_male') faceType = 'father';
    else if (archetype === 'kid_sibling') faceType = 'kid';
    else if (archetype === 'teacher_male') faceType = 'teacher';
    else if (archetype === 'senior_male') faceType = 'grandpa';

    const faceMat = new THREE.MeshStandardMaterial({
      map: ProceduralTextures.getFaceTexture(skinTone, faceType),
      roughness: 0.65
    });

    const headMaterials: THREE.Material[] = [
      skinMat, // Right (+X)
      skinMat, // Left (-X)
      hairMat, // Top (+Y)
      skinMat, // Bottom (-Y)
      faceMat, // Single Front Face (+Z)
      hairMat  // Back (-Z)
    ];

    const mats: Record<string, THREE.Material | THREE.Material[]> = {
      skin: skinMat,
      hair: hairMat,
      shadow: shadowMat,
      face: faceMat,
      headMaterials
    };

    switch (archetype) {
      case 'mother': {
        // Ibu Rumah Tangga: Daster Batik rumahan motif bunga, sandal selop santai
        const dasterMat = new THREE.MeshStandardMaterial({
          map: ProceduralTextures.getDasterIbuPattern(),
          roughness: 0.75
        });
        mats.shirt = dasterMat;
        mats.skirt = dasterMat;
        mats.hairPin = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.85, roughness: 0.2 });
        mats.shoeUpper = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 });
        mats.shoeSole = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.8 });
        break;
      }
      case 'father_home': {
        // Bapak Rumahan: Kaos oblong santai rumah, sarung tenun kotak-kotak, peci hitam santai
        mats.shirt = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85 });
        const sarungMat = new THREE.MeshStandardMaterial({
          map: ProceduralTextures.getSarungBapakPattern(),
          roughness: 0.75
        });
        mats.pants = sarungMat;
        mats.sarung = sarungMat;
        mats.peci = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.95 });
        mats.shoeUpper = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.8 });
        mats.shoeSole = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.8 });
        break;
      }
      case 'kid_sibling': {
        // Adhik: Kaos anak kecil ceria bergambar bintang/matahari, celana pendek santai anak
        mats.shirt = new THREE.MeshStandardMaterial({
          map: ProceduralTextures.getKaosAnakPattern(),
          roughness: 0.65
        });
        mats.pants = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.8 });
        mats.shoeUpper = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 });
        mats.shoeSole = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
        break;
      }
      case 'merchant_female': {
        // Bu Darmi: Kebaya lurik bakul pasar tradisional, jarik batik
        mats.shirt = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.7 });
        mats.skirt = new THREE.MeshStandardMaterial({ map: ProceduralTextures.getBatikPattern(), roughness: 0.75 });
        mats.shoeUpper = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.6 });
        mats.shoeSole = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.8 });
        break;
      }
      case 'merchant_male': {
        // Pak Slamet / Pak Tejo: Kaos polo santai pedagang sembako
        mats.shirt = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.7 });
        mats.pants = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.75 });
        mats.shoeUpper = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });
        mats.shoeSole = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 });
        break;
      }
      case 'student_girl': {
        // Siswi SMK/SMA: Kemeja putih, rok rempel abu-abu SMA/SMK, dasi abu-abu, badge OSIS SMA/SMK, kaos kaki putih, sepatu hitam
        mats.shirt = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 });
        mats.skirt = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.65 }); // Abu-abu seragam SMA/SMK
        mats.bow = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 }); // Dasi abu-abu SMA/SMK
        mats.ribbon = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 }); // Ikat rambut gelap rapi
        mats.badge = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3, metalness: 0.4 }); // Badge OSIS SMA/SMK
        mats.pack = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.6 }); // Tas ransel navy SMA/SMK
        mats.sock = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 });
        mats.wristband = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.4 });
        mats.shoeUpper = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.3 });
        mats.shoeSole = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.8 });
        break;
      }
      case 'teacher_male': {
        // Pak Budi: Indonesian Teacher Khaki PNS uniform, formal trousers, gold Korpri badge, black nametag, clipboard
        mats.shirt = new THREE.MeshStandardMaterial({ color: 0xa8885c, roughness: 0.65 });
        mats.pants = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75 });
        mats.belt = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });
        mats.buckle = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.8, roughness: 0.25 });
        mats.badge = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.85, roughness: 0.2 });
        mats.teacherBadge = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.4 });
        mats.pen = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.2 });
        mats.clipboardWood = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 });
        mats.clipboardPaper = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8 });
        mats.clipboardClip = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.2 });
        mats.shoeUpper = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.4 });
        mats.shoeSole = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
        break;
      }
      case 'volunteer_female': {
        // Dina: Emerald green polo, outdoor navy cargo skirt, volunteer lanyard badge, green headband, white sneakers
        mats.shirt = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.6 });
        mats.collar = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
        mats.skirt = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.7 });
        mats.badge = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.3, metalness: 0.4 });
        mats.lanyard = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.5 });
        mats.lanyardBadge = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
        mats.headband = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.5 });
        mats.wristband = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.4 });
        mats.pouch = new THREE.MeshStandardMaterial({ color: 0x047857, roughness: 0.7 });
        mats.shoeUpper = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
        mats.shoeSole = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.8 });
        break;
      }
      case 'senior_male': {
        // Kakek Danu: Indonesian Batik shirt, earth trousers, walking cane, silver hair, brown loafers
        mats.shirt = new THREE.MeshStandardMaterial({
          map: ProceduralTextures.getBatikPattern(),
          roughness: 0.75
        });
        mats.pants = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.8 });
        mats.belt = new THREE.MeshStandardMaterial({ color: 0x3d2714, roughness: 0.8 });
        mats.buckle = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.6, roughness: 0.4 });
        mats.caneWood = new THREE.MeshStandardMaterial({ color: 0x5a2d0c, roughness: 0.5 });
        mats.caneHandle = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.85, roughness: 0.25 });
        mats.shoeUpper = new THREE.MeshStandardMaterial({ color: 0x382414, roughness: 0.7 });
        mats.shoeSole = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.8 });
        break;
      }
      case 'student_boy':
      default: {
        // Siswa SMK/SMA: Kemeja putih, celana panjang abu-abu SMA/SMK, dasi abu-abu, sabuk hitam, badge OSIS SMA/SMK, sneakers hitam putih
        mats.shirt = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
        mats.pants = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.65 }); // Celana panjang abu-abu SMA/SMK
        mats.belt = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.8 }); // Sabuk hitam kulit
        mats.buckle = new THREE.MeshStandardMaterial({ color: 0xcfd8dc, metalness: 0.8, roughness: 0.25 }); // Gesper perak
        mats.tie = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 }); // Dasi abu-abu khas SMA/SMK
        mats.tieClip = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 }); // Jepit dasi perak
        mats.badge = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3, metalness: 0.4 }); // Badge OSIS SMA/SMK
        mats.pen = new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.8, roughness: 0.2 });
        mats.wristband = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.4 });
        mats.pack = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 }); // Tas ransel hitam SMA/SMK
        mats.shoeUpper = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });
        mats.shoeSole = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.8 });
        break;
      }
    }

    this.npcMaterialsCache.set(archetype, mats);
    return mats;
  }

  public static createNPC(
    name: string,
    role: string,
    x: number,
    z: number,
    speed: number = 1.1
  ): THREE.Group {
    this.initNPCGeometries();
    const archetype = this.getNPCArchetype(name, role);
    const geos = this.npcGeometries;
    const mats = this.getNPCMaterials(archetype);

    const isFemale = archetype === 'student_girl' || archetype === 'volunteer_female' || archetype === 'mother' || archetype === 'merchant_female';

    const npc = new THREE.Group();
    npc.name = `npc_${name}`;
    npc.position.set(x, 0, z);

    const root = new THREE.Group();
    root.name = 'npcRoot';
    npc.add(root);

    // 1. Pelvis / Hips & Lower Attire
    if (archetype === 'mother') {
      // Ibu Rumah Tangga: Daster batik long dress
      const pelvis = new THREE.Mesh(geos.pelvis!, (mats.skirt as THREE.Material));
      pelvis.name = 'pelvis';
      pelvis.position.y = 0.86;
      pelvis.castShadow = true;
      root.add(pelvis);

      const daster = new THREE.Mesh(geos.dasterSkirt || geos.skirt!, (mats.skirt as THREE.Material));
      daster.position.y = 0.68;
      daster.castShadow = true;
      root.add(daster);
    } else if (archetype === 'father_home') {
      // Bapak Rumahan: Traditional Sarung Tenun Kotak-Kotak
      const pelvis = new THREE.Mesh(geos.pelvis!, (mats.sarung as THREE.Material));
      pelvis.name = 'pelvis';
      pelvis.position.y = 0.86;
      pelvis.castShadow = true;
      root.add(pelvis);

      const sarung = new THREE.Mesh(geos.sarung || geos.skirt!, (mats.sarung as THREE.Material));
      sarung.position.y = 0.58;
      sarung.castShadow = true;
      root.add(sarung);

      // Sarung waist fold (gulungan sarung di pinggang)
      const waist = new THREE.Mesh(geos.belt!, (mats.sarung as THREE.Material));
      waist.position.y = 0.95;
      root.add(waist);
    } else if (archetype === 'kid_sibling') {
      // Adhik: Celana pendek anak-anak santai
      const pelvis = new THREE.Mesh(geos.kidPants || geos.pelvis!, (mats.pants as THREE.Material));
      pelvis.name = 'pelvis';
      pelvis.position.y = 0.86;
      pelvis.castShadow = true;
      root.add(pelvis);
    } else if (isFemale) {
      // Female Pelvis & Flared Skirt
      const pelvis = new THREE.Mesh(geos.pelvis!, (mats.skirt as THREE.Material));
      pelvis.name = 'pelvis';
      pelvis.position.y = 0.86;
      pelvis.castShadow = true;
      root.add(pelvis);

      const skirt = new THREE.Mesh(geos.skirt!, (mats.skirt as THREE.Material));
      skirt.name = 'skirt';
      skirt.position.y = 0.80;
      skirt.castShadow = true;
      root.add(skirt);
    } else {
      // Male Pelvis & Trousers
      const pelvis = new THREE.Mesh(geos.pelvis!, (mats.pants as THREE.Material));
      pelvis.name = 'pelvis';
      pelvis.position.y = 0.86;
      pelvis.castShadow = true;
      root.add(pelvis);

      const belt = new THREE.Mesh(geos.belt!, (mats.belt as THREE.Material));
      belt.position.y = 0.95;
      const buckle = new THREE.Mesh(geos.buckle!, (mats.buckle as THREE.Material));
      buckle.position.set(0, 0.95, 0.14);
      root.add(belt, buckle);
    }

    // 2. Torso - Tailored Shirt per Gender and Role
    const torsoGeo = isFemale ? geos.torsoFemale! : geos.torso!;
    const torso = new THREE.Mesh(torsoGeo, (mats.shirt as THREE.Material));
    torso.name = 'torso';
    torso.position.y = 1.24;
    torso.castShadow = true;
    root.add(torso);

    // Character-Specific Torso Accessories
    if (archetype === 'student_boy') {
      // Red SD Necktie with Gold Clip
      const tieKnot = new THREE.Mesh(geos.tieKnot!, (mats.tie as THREE.Material));
      tieKnot.position.set(0, 1.45, 0.15);
      const tieBody = new THREE.Mesh(geos.tieBody!, (mats.tie as THREE.Material));
      tieBody.rotateZ(Math.PI);
      tieBody.position.set(0, 1.3, 0.15);
      root.add(tieKnot, tieBody);

      const tieClip = new THREE.Mesh(geos.tieClip!, (mats.tieClip as THREE.Material));
      tieClip.position.set(0, 1.33, 0.16);
      root.add(tieClip);

      // Red SD Emblem & Pocket with Pen
      const badge = new THREE.Mesh(geos.badge!, (mats.badge as THREE.Material));
      badge.rotateX(Math.PI / 2);
      badge.position.set(0.13, 1.38, 0.15);
      root.add(badge);

      const pocket = new THREE.Mesh(geos.pocket!, (mats.shirt as THREE.Material));
      pocket.position.set(-0.13, 1.33, 0.145);
      const pen = new THREE.Mesh(geos.pen!, (mats.pen as THREE.Material));
      pen.position.set(-0.13, 1.38, 0.155);
      root.add(pocket, pen);

      // Shirt Collar Flaps
      const collarL = new THREE.Mesh(geos.collar!, (mats.shirt as THREE.Material));
      collarL.position.set(-0.1, 1.48, 0.14);
      collarL.rotateZ(-0.25);
      const collarR = new THREE.Mesh(geos.collar!, (mats.shirt as THREE.Material));
      collarR.position.set(0.1, 1.48, 0.14);
      collarR.rotateZ(0.25);
      root.add(collarL, collarR);

      // Backpack
      const backpack = new THREE.Mesh(geos.backpack!, (mats.pack as THREE.Material));
      backpack.name = 'backpack';
      backpack.position.set(0, 1.22, -0.22);
      backpack.castShadow = true;
      const pouch = new THREE.Mesh(geos.pouch!, (mats.pack as THREE.Material));
      pouch.name = 'pouch';
      pouch.position.set(0, 1.15, -0.32);
      root.add(backpack, pouch);
    } else if (archetype === 'student_girl') {
      // Cute Red Girl Bow Tie
      const bowKnot = new THREE.Mesh(geos.bowKnot!, (mats.bow as THREE.Material));
      bowKnot.position.set(0, 1.43, 0.14);
      const bowWingL = new THREE.Mesh(geos.bowWing!, (mats.bow as THREE.Material));
      bowWingL.position.set(-0.06, 1.43, 0.14);
      bowWingL.rotateZ(Math.PI / 2);
      const bowWingR = new THREE.Mesh(geos.bowWing!, (mats.bow as THREE.Material));
      bowWingR.position.set(0.06, 1.43, 0.14);
      bowWingR.rotateZ(-Math.PI / 2);
      root.add(bowKnot, bowWingL, bowWingR);

      // Green Adiwiyata Ambassador Medal
      const badge = new THREE.Mesh(geos.badge!, (mats.badge as THREE.Material));
      badge.rotateX(Math.PI / 2);
      badge.position.set(-0.12, 1.37, 0.14);
      root.add(badge);

      // Delicate Blouse Collar
      const collarL = new THREE.Mesh(geos.collar!, (mats.shirt as THREE.Material));
      collarL.position.set(-0.09, 1.47, 0.135);
      collarL.rotateZ(-0.3);
      const collarR = new THREE.Mesh(geos.collar!, (mats.shirt as THREE.Material));
      collarR.position.set(0.09, 1.47, 0.135);
      collarR.rotateZ(0.3);
      root.add(collarL, collarR);

      // Cute Pink Backpack
      const backpack = new THREE.Mesh(geos.backpack!, (mats.pack as THREE.Material));
      backpack.name = 'backpack';
      backpack.position.set(0, 1.22, -0.21);
      backpack.castShadow = true;
      const pouch = new THREE.Mesh(geos.pouch!, (mats.pack as THREE.Material));
      pouch.name = 'pouch';
      pouch.position.set(0, 1.15, -0.31);
      root.add(backpack, pouch);
    } else if (archetype === 'teacher_male') {
      // Indonesian Teacher Khaki Safari Details
      const collarL = new THREE.Mesh(geos.collar!, (mats.shirt as THREE.Material));
      collarL.position.set(-0.1, 1.48, 0.14);
      collarL.rotateZ(-0.22);
      const collarR = new THREE.Mesh(geos.collar!, (mats.shirt as THREE.Material));
      collarR.position.set(0.1, 1.48, 0.14);
      collarR.rotateZ(0.22);
      root.add(collarL, collarR);

      // Gold Korpri Badge on left chest
      const korpriBadge = new THREE.Mesh(geos.badge!, (mats.badge as THREE.Material));
      korpriBadge.rotateX(Math.PI / 2);
      korpriBadge.position.set(-0.12, 1.38, 0.15);
      root.add(korpriBadge);

      // Black Teacher Nametag on right chest
      const nameTag = new THREE.Mesh(geos.teacherBadge!, (mats.teacherBadge as THREE.Material));
      nameTag.position.set(0.12, 1.38, 0.15);
      root.add(nameTag);

      // Breast Pocket with gold pen
      const pocket = new THREE.Mesh(geos.pocket!, (mats.shirt as THREE.Material));
      pocket.position.set(-0.12, 1.30, 0.145);
      const pen = new THREE.Mesh(geos.pen!, (mats.pen as THREE.Material));
      pen.position.set(-0.12, 1.35, 0.155);
      root.add(pocket, pen);
    } else if (archetype === 'volunteer_female') {
      // White Polo Collar
      const collarL = new THREE.Mesh(geos.collar!, (mats.collar as THREE.Material));
      collarL.position.set(-0.09, 1.47, 0.135);
      collarL.rotateZ(-0.25);
      const collarR = new THREE.Mesh(geos.collar!, (mats.collar as THREE.Material));
      collarR.position.set(0.09, 1.47, 0.135);
      collarR.rotateZ(0.25);
      root.add(collarL, collarR);

      // Eco Green Emblem
      const badge = new THREE.Mesh(geos.badge!, (mats.badge as THREE.Material));
      badge.rotateX(Math.PI / 2);
      badge.position.set(-0.12, 1.37, 0.14);
      root.add(badge);

      // Volunteer ID Lanyard
      const lanyardBadge = new THREE.Mesh(geos.lanyardBadge!, (mats.lanyardBadge as THREE.Material));
      lanyardBadge.position.set(0, 1.28, 0.145);
      root.add(lanyardBadge);

      // Volunteer Utility Pouch on right hip
      const pouch = new THREE.Mesh(geos.pouch!, (mats.pouch as THREE.Material));
      pouch.scale.set(0.5, 0.5, 0.8);
      pouch.position.set(0.22, 0.88, 0);
      root.add(pouch);
    } else if (archetype === 'senior_male') {
      // Relaxed Batik Open Collar
      const collarL = new THREE.Mesh(geos.collar!, (mats.shirt as THREE.Material));
      collarL.position.set(-0.1, 1.48, 0.14);
      collarL.rotateZ(-0.35);
      const collarR = new THREE.Mesh(geos.collar!, (mats.shirt as THREE.Material));
      collarR.position.set(0.1, 1.48, 0.14);
      collarR.rotateZ(0.35);
      root.add(collarL, collarR);
    }

    // 3. Neck & Head
    const neck = new THREE.Mesh(geos.neck!, (mats.skin as THREE.Material));
    neck.position.y = 1.54;
    root.add(neck);

    const headGroup = new THREE.Group();
    headGroup.name = 'headGroup';
    headGroup.position.y = 1.74;

    const head = new THREE.Mesh(geos.head!, (mats.headMaterials as THREE.Material[]));
    head.castShadow = true;
    headGroup.add(head);

    // Contoured Hair Base
    const hairTop = new THREE.Mesh(geos.hairTop!, (mats.hair as THREE.Material));
    hairTop.position.set(0, 0.15, -0.01);
    const hairBack = new THREE.Mesh(geos.hairBack!, (mats.hair as THREE.Material));
    hairBack.position.set(0, 0.03, -0.13);
    const hairFringe = new THREE.Mesh(geos.hairFringe!, (mats.hair as THREE.Material));
    hairFringe.position.set(0, 0.13, 0.13);
    hairFringe.rotateX(0.18);
    const hairSideL = new THREE.Mesh(geos.hairSide!, (mats.hair as THREE.Material));
    hairSideL.position.set(-0.165, 0.04, 0.02);
    const hairSideR = new THREE.Mesh(geos.hairSide!, (mats.hair as THREE.Material));
    hairSideR.position.set(0.165, 0.04, 0.02);
    headGroup.add(hairTop, hairBack, hairFringe, hairSideL, hairSideR);

    // Hairstyle Customizations
    if (archetype === 'student_girl') {
      // Elegant Teenage Ponytail with dark scrunchie for SMA/SMK Siswi
      const ponytail = new THREE.Mesh(geos.ponytail!, (mats.hair as THREE.Material));
      ponytail.position.set(0, 0.12, -0.19);
      ponytail.rotation.set(-0.45, 0, 0);

      const scrunchie = new THREE.Mesh(geos.bowKnot!, (mats.ribbon as THREE.Material));
      scrunchie.position.set(0, 0.14, -0.17);

      headGroup.add(ponytail, scrunchie);
    } else if (archetype === 'volunteer_female') {
      // High Sporty Ponytail with Green Headband
      const ponytail = new THREE.Mesh(geos.ponytail!, (mats.hair as THREE.Material));
      ponytail.position.set(0, 0.16, -0.19);
      ponytail.rotation.set(-0.55, 0, 0);

      const headband = new THREE.Mesh(geos.headband!, (mats.headband as THREE.Material));
      headband.position.set(0, 0.12, 0.02);
      headGroup.add(ponytail, headband);
    } else if (archetype === 'mother') {
      // Indonesian Housewife Hair Bun (Sanggul Rumahan) & Gold Hairpin
      const hairBun = new THREE.Mesh(geos.hairBun!, (mats.hair as THREE.Material));
      hairBun.position.set(0, 0.02, -0.19);
      hairBun.castShadow = true;

      const hairPin = new THREE.Mesh(geos.hairPin!, (mats.hairPin as THREE.Material));
      hairPin.rotation.set(0, 0, Math.PI / 3);
      hairPin.position.set(0, 0.04, -0.19);

      headGroup.add(hairBun, hairPin);
    } else if (archetype === 'father_home') {
      // Indonesian Velvet Black Peci / Songkok on top of head
      const peci = new THREE.Mesh(geos.peci!, (mats.peci as THREE.Material));
      peci.position.set(0, 0.22, 0);
      peci.castShadow = true;
      headGroup.add(peci);
    }

    // Ears
    const rightEar = new THREE.Mesh(geos.ear!, (mats.skin as THREE.Material));
    rightEar.rotateZ(Math.PI / 2);
    rightEar.position.set(0.165, -0.02, 0);
    const leftEar = new THREE.Mesh(geos.ear!, (mats.skin as THREE.Material));
    leftEar.rotateZ(Math.PI / 2);
    leftEar.position.set(-0.165, -0.02, 0);
    headGroup.add(rightEar, leftEar);

    root.add(headGroup);

    // 4. Articulated Arms & Hand-held Accessories
    [-0.32, 0.32].forEach(ax => {
      const isLeft = ax < 0;
      const armGroup = new THREE.Group();
      armGroup.name = isLeft ? 'leftArm' : 'rightArm';
      armGroup.position.set(ax, 1.45, 0);

      const sleeve = new THREE.Mesh(geos.sleeve!, (mats.shirt as THREE.Material));
      sleeve.position.y = -0.08;
      armGroup.add(sleeve);

      const arm = new THREE.Mesh(geos.arm!, (mats.skin as THREE.Material));
      arm.position.y = -0.28;
      arm.castShadow = true;
      armGroup.add(arm);

      if (mats.wristband) {
        const wristband = new THREE.Mesh(geos.wristband!, (mats.wristband as THREE.Material));
        wristband.position.y = -0.46;
        armGroup.add(wristband);
      }

      const hand = new THREE.Mesh(geos.hand!, (mats.skin as THREE.Material));
      hand.position.y = -0.54;
      armGroup.add(hand);

      // Handheld items
      if (isLeft && archetype === 'teacher_male') {
        // Teacher Clipboard held under left arm
        const clipboardGroup = new THREE.Group();
        clipboardGroup.position.set(0.06, -0.42, 0.08);
        clipboardGroup.rotation.set(0.2, 0.2, 0.1);

        const board = new THREE.Mesh(geos.clipboard!, (mats.clipboardWood as THREE.Material));
        const paper = new THREE.Mesh(geos.clipboardPaper!, (mats.clipboardPaper as THREE.Material));
        paper.position.z = 0.018;
        const clip = new THREE.Mesh(geos.clipboardClip!, (mats.clipboardClip as THREE.Material));
        clip.position.set(0, 0.16, 0.025);
        clipboardGroup.add(board, paper, clip);
        armGroup.add(clipboardGroup);
      } else if (!isLeft && archetype === 'senior_male') {
        // Handcrafted Walking Cane in right hand
        const caneGroup = new THREE.Group();
        caneGroup.position.set(0.04, -0.48, 0.06);

        const stick = new THREE.Mesh(geos.caneStick!, (mats.caneWood as THREE.Material));
        stick.position.y = -0.24;
        const handle = new THREE.Mesh(geos.caneHandle!, (mats.caneHandle as THREE.Material));
        handle.rotation.set(0, 0, Math.PI / 2);
        handle.position.set(0, 0.16, 0);
        caneGroup.add(stick, handle);
        armGroup.add(caneGroup);
      }

      root.add(armGroup);
    });

    // 5. Articulated Legs & Footwear
    [-0.13, 0.13].forEach(lx => {
      const isLeft = lx < 0;
      const legGroup = new THREE.Group();
      legGroup.name = isLeft ? 'leftLeg' : 'rightLeg';
      legGroup.position.set(lx, 0.86, 0);

      const thighGroup = new THREE.Group();
      thighGroup.name = isLeft ? 'leftThigh' : 'rightThigh';

      const legMat = (archetype === 'student_girl' || archetype === 'volunteer_female' || archetype === 'mother' || archetype === 'kid_sibling')
        ? (mats.skin as THREE.Material)
        : (mats.pants as THREE.Material);

      // Thigh mesh (hinges at hip)
      const thighMesh = new THREE.Mesh(geos.thigh || geos.leg!, legMat);
      thighMesh.position.y = -0.19;
      thighMesh.castShadow = true;
      thighGroup.add(thighMesh);

      // Shin group (hinges at knee y = -0.38)
      const shinGroup = new THREE.Group();
      shinGroup.name = isLeft ? 'leftShin' : 'rightShin';
      shinGroup.position.set(0, -0.38, 0);

      const shinMesh = new THREE.Mesh(geos.shin || geos.leg!, legMat);
      shinMesh.position.y = -0.19;
      shinMesh.castShadow = true;
      shinGroup.add(shinMesh);

      if (archetype === 'student_girl') {
        const sock = new THREE.Mesh(geos.sock!, (mats.sock as THREE.Material));
        sock.position.y = -0.28;
        shinGroup.add(sock);
      }

      // Shoes planted at ground level
      const shoeGroup = new THREE.Group();
      shoeGroup.position.y = -0.44;

      const sole = new THREE.Mesh(geos.sole!, (mats.shoeSole as THREE.Material));
      sole.position.set(0, 0.025, 0.04);
      shoeGroup.add(sole);

      const shoeUpper = new THREE.Mesh(geos.shoeUpper!, (mats.shoeUpper as THREE.Material));
      shoeUpper.position.set(0, 0.09, 0.03);
      shoeGroup.add(shoeUpper);

      const shoeToe = new THREE.Mesh(geos.shoeToe!, (mats.shoeSole as THREE.Material));
      shoeToe.position.set(0, 0.065, 0.13);
      shoeGroup.add(shoeToe);

      shinGroup.add(shoeGroup);
      thighGroup.add(shinGroup);
      legGroup.add(thighGroup);
      root.add(legGroup);
    });

    // 6. Ground Shadow Decal
    const shadowDecal = new THREE.Mesh(geos.shadowDecal!, (mats.shadow as THREE.Material));
    shadowDecal.rotateX(-Math.PI / 2);
    shadowDecal.position.y = 0.005;
    npc.add(shadowDecal);

    // 7. Overhead Billboard Nameplate (FrontSide to strictly prevent mirrored text from behind)
    const nameplateTex = ProceduralTextures.getNameplate(name, role);
    const nameplateMat = new THREE.MeshBasicMaterial({
      map: nameplateTex,
      transparent: true,
      side: THREE.FrontSide
    });
    const nameplateMesh = new THREE.Mesh(geos.nameplate!, nameplateMat);
    nameplateMesh.name = 'nameplate';
    nameplateMesh.position.set(0, 2.22, 0);
    npc.add(nameplateMesh);

    // UserData & Interaction Metadata
    npc.userData = {
      interactable: true,
      type: 'npc',
      title: name,
      name,
      role,
      archetype,
      details: { name, role },
      prompt: `Bicara dengan ${name} (${role})`,
      speed
    };

    return npc;
  }

  public createNPC(
    name: string,
    role: string,
    x: number,
    z: number,
    speed: number = 1.1
  ): THREE.Group {
    return GameEngine.createNPC(name, role, x, z, speed);
  }

  public destroy() {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }
    window.removeEventListener('resize', this.onWindowResize);
    this.renderer.dispose();
    if (this.container && this.renderer.domElement) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
