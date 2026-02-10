import {
  Workout,
  WorkoutBlock,
  BlockType,
  MovementPattern,
  MuscleGroup,
  EquipmentId,
} from '../types';
import { allBlockTemplates } from '../data/blockTemplates';
import { equipment as allEquipment } from '../data/equipment';
import { buildBlock } from './blockBuilder';
import { getRecentExerciseIds } from './exerciseSelector';

const STRENGTH_BLOCK_TYPES: BlockType[] = [
  'strength-superset',
  'strength-tri-set',
  'strength-giant-set',
];

const HIIT_BLOCK_TYPES: BlockType[] = [
  'tabata',
  'emom',
  'amrap',
  'intervals',
  'density-circuit',
];

interface WorkoutStructure {
  blockTypes: BlockType[];
  totalEstimatedMinutes: number;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function determineBlockCount(minutes: number): number {
  if (minutes <= 20) return 2 + Math.round(Math.random());      // 2-3
  if (minutes <= 30) return 3 + Math.round(Math.random());      // 3-4
  if (minutes <= 40) return 4 + Math.round(Math.random());      // 4-5
  if (minutes <= 50) return 5 + Math.round(Math.random());      // 5-6
  return 6 + Math.round(Math.random());                          // 6-7
}

function planBlockTypes(targetMinutes: number): WorkoutStructure {
  const numBlocks = determineBlockCount(targetMinutes);

  // Aim for 50/50 strength vs HIIT
  const numStrength = Math.ceil(numBlocks / 2);
  const numHiit = numBlocks - numStrength;

  // Select specific block types, avoiding too many of the same
  const strengthTypes: BlockType[] = [];
  const hiitTypes: BlockType[] = [];

  const availableStrength = shuffle(STRENGTH_BLOCK_TYPES);
  const availableHiit = shuffle(HIIT_BLOCK_TYPES);

  for (let i = 0; i < numStrength; i++) {
    strengthTypes.push(availableStrength[i % availableStrength.length]);
  }

  for (let i = 0; i < numHiit; i++) {
    hiitTypes.push(availableHiit[i % availableHiit.length]);
  }

  // Interleave strength and HIIT blocks for variety
  const blockTypes: BlockType[] = [];
  let si = 0, hi = 0;

  // Choose pattern: alternating, strength-first, or hiit-sandwich
  const pattern = pickRandom(['alternating', 'strength-first', 'hiit-sandwich']);

  switch (pattern) {
    case 'strength-first':
      // All strength first, then HIIT
      blockTypes.push(...strengthTypes, ...hiitTypes);
      break;
    case 'hiit-sandwich':
      // HIIT - Strength - Strength - HIIT
      if (hiitTypes.length > 0) blockTypes.push(hiitTypes[hi++]);
      blockTypes.push(...strengthTypes);
      while (hi < hiitTypes.length) blockTypes.push(hiitTypes[hi++]);
      break;
    case 'alternating':
    default:
      // Alternate S-H-S-H
      while (si < strengthTypes.length || hi < hiitTypes.length) {
        if (si < strengthTypes.length) blockTypes.push(strengthTypes[si++]);
        if (hi < hiitTypes.length) blockTypes.push(hiitTypes[hi++]);
      }
      break;
  }

  const totalEstimatedMinutes = blockTypes.reduce((sum, bt) => {
    return sum + (allBlockTemplates[bt]?.estimatedMinutes || 8);
  }, 0);

  return { blockTypes, totalEstimatedMinutes };
}

export function generateWorkout(targetMinutes: number): Workout {
  const { blockTypes } = planBlockTypes(targetMinutes);

  const availableEquipment: EquipmentId[] = allEquipment
    .filter((e) => e.available)
    .map((e) => e.id);

  const recentExerciseIds = getRecentExerciseIds();
  const usedInWorkout: string[] = [];
  const usedMovementPatterns: MovementPattern[] = [];
  const usedMuscleGroups: MuscleGroup[] = [];

  const blocks: WorkoutBlock[] = [];
  for (const blockType of blockTypes) {
    const block = buildBlock(
      blockType,
      recentExerciseIds,
      usedInWorkout,
      usedMovementPatterns,
      usedMuscleGroups,
      availableEquipment
    );

    if (block) {
      blocks.push(block);
      // Track what's been used
      for (const ex of block.exercises) {
        usedInWorkout.push(ex.exerciseId);
      }
    }
  }

  return {
    id: `workout-${Date.now()}`,
    createdAt: Date.now(),
    targetDuration: targetMinutes,
    blocks,
    status: 'generated',
  };
}
