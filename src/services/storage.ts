import {
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  collection,
  getDocs,
} from 'firebase/firestore';
import { db } from '../firebase';
import {
  Workout,
  WorkoutHistory,
  ExerciseHistoryEntry,
} from '../types';

let currentUid: string | null = null;

// Strips undefined values which Firestore rejects
function toFirestore<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

export function setCurrentUser(uid: string | null) {
  currentUid = uid;
}

// ─── Active Workout ───

export function getActiveWorkout(): Workout | null {
  try {
    const raw = localStorage.getItem('activeWorkout');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setActiveWorkout(workout: Workout): void {
  localStorage.setItem('activeWorkout', JSON.stringify(workout));
  if (currentUid) {
    setDoc(doc(db, 'users', currentUid, 'activeWorkout', 'current'), toFirestore(workout))
      .catch(console.error);
  }
}

export function removeActiveWorkout(): void {
  localStorage.removeItem('activeWorkout');
  if (currentUid) {
    deleteDoc(doc(db, 'users', currentUid, 'activeWorkout', 'current'))
      .catch(console.error);
  }
}

// ─── Workout History ───

export function getWorkoutHistory(): WorkoutHistory[] {
  try {
    return JSON.parse(localStorage.getItem('workoutHistory') || '[]');
  } catch {
    return [];
  }
}

export function appendWorkoutHistory(entry: WorkoutHistory): void {
  const history = getWorkoutHistory();
  history.push(entry);
  localStorage.setItem('workoutHistory', JSON.stringify(history));
  if (currentUid) {
    setDoc(
      doc(db, 'users', currentUid, 'workoutHistory', entry.workoutId),
      toFirestore(entry)
    ).catch(console.error);
  }
}

// ─── Exercise History ───

export function getExerciseHistory(): Record<string, ExerciseHistoryEntry> {
  try {
    return JSON.parse(localStorage.getItem('exerciseHistory') || '{}');
  } catch {
    return {};
  }
}

export function saveExerciseHistory(
  history: Record<string, ExerciseHistoryEntry>
): void {
  localStorage.setItem('exerciseHistory', JSON.stringify(history));
  if (currentUid) {
    for (const [id, entry] of Object.entries(history)) {
      setDoc(
        doc(db, 'users', currentUid, 'exerciseHistory', id),
        toFirestore(entry)
      ).catch(console.error);
    }
  }
}

// ─── Hydration: Firestore → localStorage on login ───

export async function hydrateFromFirestore(uid: string): Promise<void> {
  setCurrentUser(uid);

  const hasLocal =
    localStorage.getItem('workoutHistory') ||
    localStorage.getItem('exerciseHistory');

  if (hasLocal) {
    // Existing localStorage data — push to Firestore (idempotent via setDoc)
    await migrateLocalToFirestore(uid);
    return;
  }

  // No local data — pull from Firestore
  const histSnap = await getDocs(
    collection(db, 'users', uid, 'workoutHistory')
  );
  if (!histSnap.empty) {
    const entries: WorkoutHistory[] = [];
    histSnap.forEach((d) => entries.push(d.data() as WorkoutHistory));
    entries.sort((a, b) => a.completedAt - b.completedAt);
    localStorage.setItem('workoutHistory', JSON.stringify(entries));
  }

  const exSnap = await getDocs(
    collection(db, 'users', uid, 'exerciseHistory')
  );
  if (!exSnap.empty) {
    const map: Record<string, ExerciseHistoryEntry> = {};
    exSnap.forEach((d) => {
      map[d.id] = d.data() as ExerciseHistoryEntry;
    });
    localStorage.setItem('exerciseHistory', JSON.stringify(map));
  }

  const awSnap = await getDoc(
    doc(db, 'users', uid, 'activeWorkout', 'current')
  );
  if (awSnap.exists()) {
    localStorage.setItem('activeWorkout', JSON.stringify(awSnap.data()));
  }
}

async function migrateLocalToFirestore(uid: string): Promise<void> {
  const history = getWorkoutHistory();
  for (const entry of history) {
    await setDoc(
      doc(db, 'users', uid, 'workoutHistory', entry.workoutId),
      toFirestore(entry)
    ).catch(console.error);
  }

  const exHistory = getExerciseHistory();
  for (const [id, entry] of Object.entries(exHistory)) {
    await setDoc(
      doc(db, 'users', uid, 'exerciseHistory', id),
      toFirestore(entry)
    ).catch(console.error);
  }
}
