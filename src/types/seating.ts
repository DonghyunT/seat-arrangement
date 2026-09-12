export interface Student {
  id: number;
  number: number;
  name: string;
}

export interface Seat {
  id: string; // e.g. "seat-0-0"
  row: number;
  col: number;
  studentId: number | null;
  isLocked: boolean; // Position is pinned
  isAisle: boolean;  // Empty desk / walkway
}

export type LayoutPreset = 'pair' | 'single'; // 'pair' = 2-2-2, 'single' = 1-1-1-1-1-1
export type ViewMode = 'teacher' | 'student'; // 'teacher' = from desk, 'student' = looking at board

export interface GridConfig {
  rows: number;
  cols: number;
  totalStudents: number;
  layoutPreset: LayoutPreset;
}

export interface SeatingAppState {
  config: GridConfig;
  students: Student[];
  seats: Seat[];
  viewMode: ViewMode;
  soundEnabled: boolean;
}
