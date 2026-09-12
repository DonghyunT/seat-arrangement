import { SeatingAppState, GridConfig } from '../types/seating';
import { createDefaultStudents, createInitialSeats } from './seatingLogic';

const STORAGE_KEY = 'classroom_seating_state_v1';

export const DEFAULT_CONFIG: GridConfig = {
  rows: 4,
  cols: 6,
  totalStudents: 24,
  layoutPreset: 'pair', // 2-2-2 pairing
};

export function getDefaultState(): SeatingAppState {
  const students = createDefaultStudents(DEFAULT_CONFIG.totalStudents);
  const seats = createInitialSeats(DEFAULT_CONFIG.rows, DEFAULT_CONFIG.cols, students);

  return {
    config: DEFAULT_CONFIG,
    students,
    seats,
    viewMode: 'teacher',
    soundEnabled: true,
  };
}

export function loadSavedState(): SeatingAppState {
  if (typeof window === 'undefined') return getDefaultState();

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();

    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.config || !Array.isArray(parsed.seats) || !Array.isArray(parsed.students)) {
      return getDefaultState();
    }

    return {
      config: {
        rows: parsed.config.rows || DEFAULT_CONFIG.rows,
        cols: parsed.config.cols || DEFAULT_CONFIG.cols,
        totalStudents: parsed.config.totalStudents || DEFAULT_CONFIG.totalStudents,
        layoutPreset: parsed.config.layoutPreset || 'pair',
      },
      students: parsed.students,
      seats: parsed.seats,
      viewMode: parsed.viewMode || 'teacher',
      soundEnabled: parsed.soundEnabled ?? true,
    };
  } catch (err) {
    console.error('Failed to load saved seating state:', err);
    return getDefaultState();
  }
}

export function saveStateToStorage(state: SeatingAppState) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Failed to save seating state:', err);
  }
}
