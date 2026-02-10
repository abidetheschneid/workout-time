// ─── Equipment ───
export type EquipmentId =
  | 'adjustable-dumbbells'
  | 'kettlebell-45'
  | 'trx'
  | 'adjustable-bench'
  | 'resistance-bands'
  | 'exercise-ball'
  | 'yoga-mat'
  | 'treadmill'
  | 'bodyweight';

export interface Equipment {
  id: EquipmentId;
  name: string;
  available: boolean;
}

// ─── Movement Patterns ───
export type MovementPattern =
  | 'horizontal-push'
  | 'horizontal-pull'
  | 'vertical-push'
  | 'vertical-pull'
  | 'hip-hinge'
  | 'squat'
  | 'lunge'
  | 'carry'
  | 'rotation'
  | 'core-anti-rotation'
  | 'core-flexion'
  | 'core-isometric'
  | 'plyometric'
  | 'cardio';

export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'core'
  | 'full-body';

export type BlockType =
  | 'strength-superset'
  | 'strength-tri-set'
  | 'strength-giant-set'
  | 'tabata'
  | 'emom'
  | 'amrap'
  | 'intervals'
  | 'density-circuit';

export function isStrengthBlock(type: BlockType): boolean {
  return type.startsWith('strength-');
}

export function isHiitBlock(type: BlockType): boolean {
  return !type.startsWith('strength-');
}

// ─── Exercises ───
export interface Exercise {
  id: string;
  name: string;
  equipment: EquipmentId[];
  movementPattern: MovementPattern;
  muscleGroups: MuscleGroup[];
  suitableBlockTypes: BlockType[];
  isUnilateral: boolean;
  defaultWeight?: number;
  weightIncrement?: number;
  defaultReps?: number;
}

// ─── Workout Structure ───
export interface BlockExercise {
  exerciseId: string;
  name: string;
  equipment: EquipmentId;
  targetReps?: number;
  targetTime?: number; // seconds
  recommendedWeight?: number;
  actualWeight?: number;
  setsCompleted: boolean[];
  feedbackRating?: FeedbackRating;
}

export interface WorkoutBlock {
  id: string;
  type: BlockType;
  label: string;
  exercises: BlockExercise[];
  // Strength-specific
  sets?: number;
  restBetweenSets?: number; // seconds
  // HIIT-specific
  workInterval?: number; // seconds
  restInterval?: number; // seconds
  rounds?: number;
  timeCap?: number; // seconds (for AMRAP / density-circuit)
  estimatedMinutes: number;
}

export interface Workout {
  id: string;
  createdAt: number;
  targetDuration: number; // minutes
  actualDuration?: number;
  blocks: WorkoutBlock[];
  status: 'generated' | 'in-progress' | 'completed' | 'abandoned';
}

// ─── Feedback & History ───
export type FeedbackRating = 'too-easy' | 'just-right' | 'too-hard';

export interface ExerciseFeedback {
  exerciseId: string;
  weight?: number;
  rating: FeedbackRating;
}

export interface WorkoutHistory {
  workoutId: string;
  completedAt: number;
  targetDuration: number;
  exerciseFeedbacks: ExerciseFeedback[];
}

export interface ExerciseHistoryEntry {
  exerciseId: string;
  lastPerformed: number;
  lastWeight?: number;
  lastRating?: FeedbackRating;
  performanceCount: number;
}

// ─── Block Templates ───
export interface StrengthBlockTemplate {
  type: BlockType;
  exerciseCount: number;
  sets: number;
  restBetweenSets: number;
  estimatedMinutes: number;
  repRange: [number, number];
}

export interface HiitBlockTemplate {
  type: BlockType;
  exerciseCount: number;
  rounds: number;
  workInterval: number;
  restInterval: number;
  estimatedMinutes: number;
  timeCap?: number;
}

export type BlockTemplate = StrengthBlockTemplate | HiitBlockTemplate;
