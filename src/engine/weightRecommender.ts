import { Exercise, FeedbackRating } from '../types';
import {
  getExerciseHistory,
  saveExerciseHistory,
} from '../services/storage';

export function updateExerciseHistory(
  exerciseId: string,
  weight: number | undefined,
  rating: FeedbackRating
): void {
  const history = getExerciseHistory();
  const existing = history[exerciseId];

  history[exerciseId] = {
    exerciseId,
    lastPerformed: Date.now(),
    lastWeight: weight ?? existing?.lastWeight,
    lastRating: rating,
    performanceCount: (existing?.performanceCount || 0) + 1,
  };

  saveExerciseHistory(history);
}

export function getRecommendedWeight(exercise: Exercise): number | undefined {
  if (!exercise.defaultWeight) return undefined;

  const history = getExerciseHistory();
  const entry = history[exercise.id];

  if (!entry || entry.lastWeight == null) {
    return exercise.defaultWeight;
  }

  const increment = exercise.weightIncrement || 5;

  switch (entry.lastRating) {
    case 'too-easy':
      return entry.lastWeight + increment;
    case 'too-hard':
      return Math.max(5, entry.lastWeight - increment);
    case 'just-right':
    default:
      return entry.lastWeight;
  }
}
