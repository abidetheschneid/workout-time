import {
  WorkoutBlock,
  BlockType,
  BlockExercise,
  Exercise,
  MovementPattern,
  MuscleGroup,
  EquipmentId,
  isStrengthBlock,
} from '../types';
import { allBlockTemplates } from '../data/blockTemplates';
import { selectExercises } from './exerciseSelector';
import { getRecommendedWeight } from './weightRecommender';

let blockCounter = 0;

function generateBlockId(): string {
  return `block-${Date.now()}-${++blockCounter}`;
}

function getBlockLabel(type: BlockType): string {
  const labels: Record<BlockType, string> = {
    'strength-superset': 'Strength Superset',
    'strength-tri-set': 'Strength Tri-Set',
    'strength-giant-set': 'Strength Giant Set',
    tabata: 'TABATA',
    emom: 'EMOM',
    amrap: 'AMRAP',
    intervals: 'Intervals',
    'density-circuit': 'Density Circuit',
  };
  return labels[type];
}

export function buildBlock(
  type: BlockType,
  recentExerciseIds: string[],
  usedInWorkout: string[],
  usedMovementPatterns: MovementPattern[],
  usedMuscleGroups: MuscleGroup[],
  availableEquipment: EquipmentId[]
): WorkoutBlock | null {
  const template = allBlockTemplates[type];
  if (!template) return null;

  const selectedExercises = selectExercises({
    blockType: type,
    count: template.exerciseCount,
    recentExerciseIds,
    usedInWorkout,
    usedMovementPatterns,
    usedMuscleGroups,
    availableEquipment,
  });

  if (selectedExercises.length === 0) return null;

  const blockExercises: BlockExercise[] = selectedExercises.map(
    (exercise: Exercise) => {
      const weight = getRecommendedWeight(exercise);
      const reps = isStrengthBlock(type)
        ? randomInRange(
            (template as { repRange: [number, number] }).repRange[0],
            (template as { repRange: [number, number] }).repRange[1]
          )
        : exercise.defaultReps || 10;

      const sets = isStrengthBlock(type)
        ? (template as { sets: number }).sets
        : 1;

      return {
        exerciseId: exercise.id,
        name: exercise.name,
        equipment: exercise.equipment[0],
        targetReps: reps,
        recommendedWeight: weight,
        setsCompleted: Array(sets).fill(false),
      };
    }
  );

  const block: WorkoutBlock = {
    id: generateBlockId(),
    type,
    label: getBlockLabel(type),
    exercises: blockExercises,
    estimatedMinutes: template.estimatedMinutes,
  };

  if (isStrengthBlock(type)) {
    const st = template as { sets: number; restBetweenSets: number };
    block.sets = st.sets;
    block.restBetweenSets = st.restBetweenSets;
  } else {
    const ht = template as {
      rounds: number;
      workInterval: number;
      restInterval: number;
      timeCap?: number;
    };
    block.rounds = ht.rounds;
    block.workInterval = ht.workInterval;
    block.restInterval = ht.restInterval;
    if (ht.timeCap) block.timeCap = ht.timeCap;
  }

  return block;
}

function randomInRange(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
