import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { GameScoreResult } from '../types/game';

// Configuration variables: Replace these with your Supabase project credentials
// You can also place them in a .env file as:
// VITE_SUPABASE_URL=https://your-project-id.supabase.co
// VITE_SUPABASE_ANON_KEY=your-anon-public-key
export const SUPABASE_URL: string = (
  import.meta.env.VITE_SUPABASE_URL || 'https://demo-peduli-lingkungan.supabase.co'
).trim().replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');

export const SUPABASE_ANON_KEY: string = (
  import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.demo-anon-key'
).trim();

const LOCAL_STORAGE_KEY = 'peduli_lingkungan_game_results_v1';

// Check if credentials are placeholders or valid URL
export const isSupabaseConfigured = (): boolean => {
  return (
    Boolean(SUPABASE_URL) &&
    !SUPABASE_URL.includes('demo-peduli-lingkungan') &&
    SUPABASE_URL.startsWith('https://') &&
    Boolean(SUPABASE_ANON_KEY) &&
    !SUPABASE_ANON_KEY.includes('demo-anon-key')
  );
};

let supabaseClient: SupabaseClient | null = null;

export const getSupabaseClient = (): SupabaseClient | null => {
  if (isSupabaseConfigured()) {
    if (!supabaseClient) {
      try {
        supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      } catch (err) {
        console.warn('Supabase initialization failed, falling back to LocalStorage', err);
        return null;
      }
    }
    return supabaseClient;
  }
  return null;
};

// Seed sample data for teacher preview if local storage is empty
const getInitialMockData = (): GameScoreResult[] => [
  {
    id: 'res-sample-1',
    nama: 'Budi Santoso',
    kelas: 'Kelas 10 SMA/SMK',
    nomor_absen: 5,
    skor: 90,
    skor_sekolah: 40,
    skor_rumah: 25,
    skor_pasar: 25,
    jumlah_misi: 3,
    jawaban_benar: 9,
    jawaban_salah: 1,
    waktu_bermain: '04:12',
    waktu_detik: 252,
    nilai_akhir: 'A (Pinter & Trep)',
    tanggal: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
    status_selesai: true,
    catatan: 'Sekolah: 40/40 | Rumah: 25/30 | Pasar: 25/30 — Lancar maca aksara Jawa lan sopan marang Ibu'
  },
  {
    id: 'res-sample-2',
    nama: 'Siti Rahmawati',
    kelas: 'Kelas 11 SMA/SMK',
    nomor_absen: 14,
    skor: 80,
    skor_sekolah: 30,
    skor_rumah: 25,
    skor_pasar: 25,
    jumlah_misi: 3,
    jawaban_benar: 8,
    jawaban_salah: 2,
    waktu_bermain: '05:30',
    waktu_detik: 330,
    nilai_akhir: 'B+ (Prigel)',
    tanggal: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
    status_selesai: true,
    catatan: 'Sekolah: 30/40 | Rumah: 25/30 | Pasar: 25/30 — Sandhangan aksara Jawa wis apik, susuk blanja trep'
  },
  {
    id: 'res-sample-3',
    nama: 'Ahmad Faiz',
    kelas: 'Kelas 12 SMA/SMK',
    nomor_absen: 2,
    skor: 100,
    skor_sekolah: 40,
    skor_rumah: 30,
    skor_pasar: 30,
    jumlah_misi: 3,
    jawaban_benar: 10,
    jawaban_salah: 0,
    waktu_bermain: '03:45',
    waktu_detik: 225,
    nilai_akhir: 'A+ (Wasista & Wicaksana)',
    tanggal: new Date(Date.now() - 3600 * 1000 * 24).toISOString(),
    status_selesai: true,
    catatan: 'Sekolah: 40/40 | Rumah: 30/30 | Pasar: 30/30 — Sempurna! Kabeh wangsulan bener lan trep subasitane'
  }
];

// Helper: Deduplicate results by ID or by student identity + score + close timestamp
export function deduplicateResults(list: GameScoreResult[]): GameScoreResult[] {
  if (!Array.isArray(list)) return [];
  const cleanList: GameScoreResult[] = [];

  for (const item of list) {
    if (!item) continue;
    const normName = (item.nama || '').trim().toLowerCase();
    const normClass = (item.kelas || '').trim().toUpperCase();
    const absen = Number(item.nomor_absen);
    const score = Number(item.skor);
    const playTime = (item.waktu_bermain || '').trim();
    const itemDate = new Date(item.tanggal);
    const itemTimestamp = !isNaN(itemDate.getTime()) ? itemDate.getTime() : 0;

    // Check if item is already represented in cleanList
    const isDup = cleanList.some((existing) => {
      // Direct ID match
      if (item.id && existing.id && item.id === existing.id) {
        return true;
      }

      // Check student identity
      const existName = (existing.nama || '').trim().toLowerCase();
      const existClass = (existing.kelas || '').trim().toUpperCase();
      const existAbsen = Number(existing.nomor_absen);

      if (normName !== existName || normClass !== existClass || absen !== existAbsen) {
        return false;
      }

      // If same student, check score & playtime & timestamp
      if (existing.skor === score && (existing.waktu_bermain || '').trim() === playTime) {
        // Timestamps within 10 minutes of each other are considered duplicate submissions
        const existDate = new Date(existing.tanggal);
        const existTimestamp = !isNaN(existDate.getTime()) ? existDate.getTime() : 0;
        if (itemTimestamp === 0 || existTimestamp === 0) return true;
        if (Math.abs(itemTimestamp - existTimestamp) < 10 * 60 * 1000) {
          return true;
        }
      }

      return false;
    });

    if (!isDup) {
      cleanList.push(item);
    }
  }

  return cleanList;
}

export async function saveGameResult(result: GameScoreResult): Promise<{ success: boolean; source: 'supabase' | 'local'; error?: string }> {
  const resultWithId: GameScoreResult = {
    ...result,
    id: result.id || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'res-' + Date.now())
  };

  // Always save locally first as safe backup, ensuring no duplicates
  try {
    const localExisting = getLocalResults();
    const combined = deduplicateResults([resultWithId, ...localExisting]);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(combined));
  } catch (e) {
    console.error('Failed saving to localStorage', e);
  }

  // Attempt Supabase if configured
  const client = getSupabaseClient();
  if (client) {
    try {
      // Check if duplicate already in Supabase before inserting
      const { data: existingCheck } = await client
        .from('game_results')
        .select('id, tanggal, skor')
        .eq('nama', resultWithId.nama)
        .eq('kelas', resultWithId.kelas)
        .eq('nomor_absen', resultWithId.nomor_absen)
        .eq('skor', resultWithId.skor)
        .order('tanggal', { ascending: false })
        .limit(1);

      if (existingCheck && existingCheck.length > 0) {
        const lastEntry = existingCheck[0];
        const lastTime = new Date(lastEntry.tanggal).getTime();
        const thisTime = new Date(resultWithId.tanggal).getTime();
        if (Math.abs(thisTime - lastTime) < 5 * 60 * 1000) {
          // Already saved in Supabase!
          return { success: true, source: 'supabase' };
        }
      }

      const { error } = await client.from('game_results').insert([
        {
          id: resultWithId.id,
          nama: resultWithId.nama,
          kelas: resultWithId.kelas,
          nomor_absen: resultWithId.nomor_absen,
          skor: resultWithId.skor,
          jumlah_misi: resultWithId.jumlah_misi,
          jawaban_benar: resultWithId.jawaban_benar,
          jawaban_salah: resultWithId.jawaban_salah,
          waktu_bermain: resultWithId.waktu_bermain,
          waktu_detik: resultWithId.waktu_detik,
          nilai_akhir: resultWithId.nilai_akhir,
          tanggal: resultWithId.tanggal,
          status_selesai: resultWithId.status_selesai,
          catatan: resultWithId.catatan
        }
      ]);

      if (error) {
        console.warn('Supabase insert failed, record kept in local database:', error.message);
        return { success: true, source: 'local', error: error.message };
      }
      return { success: true, source: 'supabase' };
    } catch (err: any) {
      console.warn('Supabase network error, saved locally:', err.message);
      return { success: true, source: 'local', error: err.message };
    }
  }

  return { success: true, source: 'local' };
}

const INITIALIZED_FLAG = 'peduli_lingkungan_initialized_flag';

export function getLocalResults(): GameScoreResult[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    const hasInitialized = localStorage.getItem(INITIALIZED_FLAG);

    // Only populate initial mock data once on first fresh run if never initialized
    if (raw === null && !hasInitialized) {
      localStorage.setItem(INITIALIZED_FLAG, 'true');
      const initial = deduplicateResults(getInitialMockData());
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }

    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    const cleaned = deduplicateResults(parsed);
    // If duplicates existed in storage, heal and rewrite storage
    if (cleaned.length !== parsed.length) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(cleaned));
    }
    return cleaned;
  } catch (err) {
    console.error('Error reading local results', err);
    return [];
  }
}

export async function fetchAllResults(): Promise<{ results: GameScoreResult[]; source: 'supabase' | 'local' }> {
  const client = getSupabaseClient();
  if (client) {
    try {
      const { data, error } = await client
        .from('game_results')
        .select('*')
        .order('tanggal', { ascending: false });

      if (!error && Array.isArray(data)) {
        return { results: deduplicateResults(data as GameScoreResult[]), source: 'supabase' };
      }
    } catch (e) {
      console.warn('Supabase fetch failed, displaying local cache:', e);
    }
  }

  return { results: deduplicateResults(getLocalResults()), source: 'local' };
}

export function deleteLocalResult(id: string): void {
  try {
    const list = getLocalResults();
    const updated = list.filter((r) => r.id !== id);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
    localStorage.setItem(INITIALIZED_FLAG, 'true');
  } catch (e) {
    console.error('Failed to delete local result', e);
  }
}

export function clearLocalResults(): void {
  try {
    // Explicitly write empty array so it is preserved as empty
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify([]));
    localStorage.setItem(INITIALIZED_FLAG, 'true');
  } catch (e) {
    console.error(e);
  }
}

export function restoreMockData(): GameScoreResult[] {
  try {
    const initial = deduplicateResults(getInitialMockData());
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(initial));
    localStorage.setItem(INITIALIZED_FLAG, 'true');
    return initial;
  } catch (e) {
    console.error('Failed to restore mock data', e);
    return [];
  }
}

// SQL Schema script for teacher reference
export const SUPABASE_SQL_SCHEMA = `
-- Script SQL Pembuatan Tabel untuk Supabase (Jalankan di Supabase SQL Editor)
CREATE TABLE IF NOT EXISTS public.game_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nama TEXT NOT NULL,
    kelas TEXT NOT NULL,
    nomor_absen INTEGER NOT NULL,
    skor INTEGER NOT NULL DEFAULT 0,
    jumlah_misi INTEGER NOT NULL DEFAULT 0,
    jawaban_benar INTEGER NOT NULL DEFAULT 0,
    jawaban_salah INTEGER NOT NULL DEFAULT 0,
    waktu_bermain TEXT NOT NULL,
    waktu_detik INTEGER NOT NULL DEFAULT 0,
    nilai_akhir TEXT NOT NULL,
    tanggal TIMESTAMPTZ DEFAULT NOW(),
    status_selesai BOOLEAN DEFAULT true,
    catatan TEXT
);

-- Kebijakan Akses Keamanan (Row Level Security / RLS)
ALTER TABLE public.game_results ENABLE ROW LEVEL SECURITY;

-- Izinkan input hasil permainan secara anonim untuk siswa
CREATE POLICY "Allow public insert" ON public.game_results
    FOR INSERT WITH CHECK (true);

-- Izinkan pembacaan hasil oleh dashboard guru
CREATE POLICY "Allow public select" ON public.game_results
    FOR SELECT USING (true);
`;
