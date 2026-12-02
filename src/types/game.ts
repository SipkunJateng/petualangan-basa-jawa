export type TrashCategory = 'organik' | 'plastik' | 'kertas' | 'anorganik';

export interface TrashItemData {
  id: string;
  name: string;
  category: TrashCategory;
  description: string;
  points: number;
  position: [number, number, number];
  collected: boolean;
  modelType: 'paper' | 'bottle' | 'can' | 'snack_pack' | 'apple_core' | 'leaf' | 'plastic_cup';
}

export interface WasteBinData {
  id: string;
  category: TrashCategory;
  name: string;
  color: string;
  position: [number, number, number];
  rotation: number;
}

export interface PlantData {
  id: string;
  position: [number, number, number];
  watered: boolean;
  name: string;
  flowerColor: string;
}

export interface BenchRepairData {
  id: string;
  position: [number, number, number];
  repaired: boolean;
  name: string;
}

export type AreaId = 'sekolah' | 'rumah' | 'pasar' | 'jalan_transisi' | 'taman' | 'sungai';

export interface StudentProfile {
  nama: string;
  kelas: string;
  nomor_absen: number;
}

export interface GameScoreResult {
  id?: string;
  nama: string;
  kelas: string;
  nomor_absen: number;
  skor: number; // 0 - 100
  skor_sekolah?: number; // max 40
  skor_rumah?: number;   // max 30
  skor_pasar?: number;   // max 30
  jumlah_misi: number;
  jawaban_benar: number;
  jawaban_salah: number;
  waktu_bermain: string;
  waktu_detik: number;
  nilai_akhir: string;
  tanggal: string;
  status_selesai: boolean;
  catatan?: string;
}

export interface CutsceneStep {
  title?: string;
  narration: string;
  speaker?: string;
  duration: number; // in seconds
  cameraStart: { pos: [number, number, number]; lookAt: [number, number, number] };
  cameraEnd: { pos: [number, number, number]; lookAt: [number, number, number] };
  onStart?: () => void;
  onEnd?: () => void;
}

export type GraphicsQuality = 'ringan' | 'seimbang' | 'tinggi';

export type GameMode = 
  | 'menu' 
  | 'cutscene' 
  | 'gameplay' 
  | 'minigame_action' 
  | 'paused' 
  | 'game_over' 
  | 'teacher_dashboard';

export interface InteractionTarget {
  type: 'blackboard' | 'mother' | 'merchant' | 'npc' | 'gate' | 'chair' | 'trash' | 'bin' | 'plant' | 'watering_can' | 'bench';
  id: string;
  title: string;
  prompt: string;
  distance: number;
  details?: Record<string, any>;
}

export interface ShoppingItemState {
  id: 'gula' | 'endhog' | 'lenga';
  nameJawa: string;
  nameIndo: string;
  pricePerUnit: number;
  quantityStr: string;
  totalPrice: number;
  merchantName: string;
  collected: boolean;
  paid: boolean;
}
