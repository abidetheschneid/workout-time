import { Exercise, BlockType, MovementPattern, MuscleGroup, EquipmentId } from '../types';
import { exercises } from '../data/exercises';
import { getWorkoutHistory } from '../services/storage';

interface SelectionOptions {
  blockType: BlockType;
  count: number;
  recentExerciseIds: string[];
  usedInWorkout: string[];
  usedMovementPatterns: MovementPattern[];
  usedMuscleGroups: MuscleGroup[];
  availableEquipment: EquipmentId[];
}


function scoreExercise(
  exercise: Exercise,
  opts: SelectionOptions
): number {
  let score = 100;

  // Penalize recently used exercises heavily
  if (opts.recentExerciseIds.includes(exercise.id)) {
    score -= 80;
  }

  // Penalize exercises already used in this workout
  if (opts.usedInWorkout.includes(exercise.id)) {
    return -1000; // effectively exclude
  }

  // Bonus for movement patterns not yet used in this workout
  if (!opts.usedMovementPatterns.includes(exercise.movementPattern)) {
    score += 20;
  }

  // Bonus for muscle groups not yet covered
  const uncoveredMuscles = exercise.muscleGroups.filter(
    (mg) => !opts.usedMuscleGroups.includes(mg)
  );
  score += uncoveredMuscles.length * 10;

  // Small random factor for variety
  score += Math.random() * 15;

  return score;
}

export function selectExercises(opts: SelectionOptions): Exercise[] {
  // Filter to exercises that match block type and available equipment
  const candidates = exercises.filter((ex) => {
    if (!ex.suitableBlockTypes.includes(opts.blockType)) return false;
    // Check that user has at least one of the required equipment pieces
    const hasEquipment = ex.equipment.every((eq) =>
      opts.availableEquipment.includes(eq)
    );
    return hasEquipment;
  });

  if (candidates.length === 0) return [];

  const selected: Exercise[] = [];
  const currentUsedPatterns = [...opts.usedMovementPatterns];
  const currentUsedMuscles = [...opts.usedMuscleGroups];

  for (let i = 0; i < opts.count && candidates.length > 0; i++) {
    // Score all remaining candidates
    const scored = candidates.map((ex) => ({
      exercise: ex,
      score: scoreExercise(ex, {
        ...opts,
        usedMovementPatterns: currentUsedPatterns,
        usedMuscleGroups: currentUsedMuscles,
        usedInWorkout: [...opts.usedInWorkout, ...selected.map((s) => s.id)],
      }),
    }));

    // Sort by score descending, take from top candidates with some randomness
    scored.sort((a, b) => b.score - a.score);

    // Pick from top 3 candidates randomly for variety
    const topN = Math.min(3, scored.filter((s) => s.score > 0).length);
    if (topN === 0) break;

    const pick = scored[Math.floor(Math.random() * topN)];
    selected.push(pick.exercise);

    // Update tracking
    currentUsedPatterns.push(pick.exercise.movementPattern);
    currentUsedMuscles.push(...pick.exercise.muscleGroups);

    // Remove from candidates
    const idx = candidates.indexOf(pick.exercise);
    if (idx !== -1) candidates.splice(idx, 1);
  }

  return selected;
}

export function getRecentExerciseIds(): string[] {
  try {
    const history = getWorkoutHistory();
    // Get exercise IDs from the last 3 workouts
    const recent = history.slice(-3);
    const ids = new Set<string>();
    for (const workout of recent) {
      for (const fb of workout.exerciseFeedbacks || []) {
        ids.add(fb.exerciseId);
      }
    }
    return Array.from(ids);
  } catch {
    return [];
  }
}
