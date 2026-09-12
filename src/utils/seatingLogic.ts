import { Seat, Student, GridConfig } from '../types/seating';

export function createDefaultStudents(count: number): Student[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    number: i + 1,
    name: `${i + 1}번`,
  }));
}

export function createInitialSeats(rows: number, cols: number, students: Student[]): Seat[] {
  const seats: Seat[] = [];
  let studentIdx = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const student = studentIdx < students.length ? students[studentIdx] : null;
      studentIdx++;

      seats.push({
        id: `seat-${r}-${c}`,
        row: r,
        col: c,
        studentId: student ? student.id : null,
        isLocked: false,
        isAisle: false,
      });
    }
  }

  return seats;
}

/**
 * Fisher-Yates shuffle that preserves locked seats and aisle seats.
 */
export function shuffleSeats(seats: Seat[], students: Student[]): Seat[] {
  // 1. Identify locked assignments
  const lockedStudentIds = new Set<number>();
  const lockedSeatIds = new Set<string>();

  seats.forEach((seat) => {
    if (seat.isLocked && seat.studentId !== null && !seat.isAisle) {
      lockedStudentIds.add(seat.studentId);
      lockedSeatIds.add(seat.id);
    }
  });

  // 2. Identify students available for random placement
  const availableStudents = students.filter(
    (s) => !lockedStudentIds.has(s.id)
  );

  // 3. Shuffle available students with Fisher-Yates
  const shuffledStudents = [...availableStudents];
  for (let i = shuffledStudents.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffledStudents[i], shuffledStudents[j]] = [shuffledStudents[j], shuffledStudents[i]];
  }

  // 4. Fill assignable seats (not locked, not aisle)
  let studentCursor = 0;

  return seats.map((seat) => {
    if (seat.isAisle) {
      return { ...seat, studentId: null, isLocked: false };
    }
    if (seat.isLocked) {
      return seat; // Keep locked position unchanged
    }

    // Assign next available shuffled student
    if (studentCursor < shuffledStudents.length) {
      const assigned = shuffledStudents[studentCursor];
      studentCursor++;
      return { ...seat, studentId: assigned.id };
    }

    // Remaining empty seats
    return { ...seat, studentId: null };
  });
}

/**
 * Swap two seats by their IDs
 */
export function swapSeats(seats: Seat[], seatAId: string, seatBId: string): Seat[] {
  const seatA = seats.find((s) => s.id === seatAId);
  const seatB = seats.find((s) => s.id === seatBId);

  if (!seatA || !seatB || seatA.isAisle || seatB.isAisle) return seats;

  return seats.map((seat) => {
    if (seat.id === seatAId) {
      return { ...seat, studentId: seatB.studentId };
    }
    if (seat.id === seatBId) {
      return { ...seat, studentId: seatA.studentId };
    }
    return seat;
  });
}

/**
 * Reconcile seats and students when grid dimensions or student count change
 */
export function updateClassroomDimensions(
  currentSeats: Seat[],
  currentStudents: Student[],
  newConfig: GridConfig
): { seats: Seat[]; students: Student[] } {
  // Update students list
  const existingMap = new Map<number, Student>();
  currentStudents.forEach((s) => existingMap.set(s.id, s));

  const updatedStudents: Student[] = [];
  for (let i = 1; i <= newConfig.totalStudents; i++) {
    if (existingMap.has(i)) {
      updatedStudents.push(existingMap.get(i)!);
    } else {
      updatedStudents.push({
        id: i,
        number: i,
        name: `${i}번`,
      });
    }
  }

  const validStudentIds = new Set(updatedStudents.map((s) => s.id));

  // Build existing seat map by row,col
  const seatMap = new Map<string, Seat>();
  currentSeats.forEach((s) => seatMap.set(`${s.row},${s.col}`, s));

  const newSeats: Seat[] = [];
  const assignedStudentIds = new Set<number>();

  // 1. Re-map seats, preserving valid assignments
  for (let r = 0; r < newConfig.rows; r++) {
    for (let c = 0; c < newConfig.cols; c++) {
      const existing = seatMap.get(`${r},${c}`);
      if (existing) {
        const studentIdValid = existing.studentId && validStudentIds.has(existing.studentId);
        const studentId = studentIdValid ? existing.studentId : null;
        if (studentId) assignedStudentIds.add(studentId);

        newSeats.push({
          id: `seat-${r}-${c}`,
          row: r,
          col: c,
          studentId: studentId,
          isLocked: existing.isLocked && !!studentId,
          isAisle: existing.isAisle,
        });
      } else {
        newSeats.push({
          id: `seat-${r}-${c}`,
          row: r,
          col: c,
          studentId: null,
          isLocked: false,
          isAisle: false,
        });
      }
    }
  }

  // 2. Fill unassigned students into empty non-aisle seats
  const unassigned = updatedStudents.filter((s) => !assignedStudentIds.has(s.id));
  let unassignedIdx = 0;

  const finalSeats = newSeats.map((seat) => {
    if (seat.isAisle || seat.studentId !== null) return seat;
    if (unassignedIdx < unassigned.length) {
      const st = unassigned[unassignedIdx++];
      return { ...seat, studentId: st.id };
    }
    return seat;
  });

  return { seats: finalSeats, students: updatedStudents };
}
