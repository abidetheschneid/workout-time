import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Workout, WorkoutHistory, ExerciseFeedback } from '../types';
import { updateExerciseHistory } from '../engine/weightRecommender';
import {
  getActiveWorkout,
  appendWorkoutHistory,
  removeActiveWorkout,
} from '../services/storage';

export default function FeedbackPage() {
  const navigate = useNavigate();
  const [workout, setWorkout] = useState<Workout | null>(null);

  useEffect(() => {
    const w = getActiveWorkout();
    if (!w) {
      navigate('/');
      return;
    }
    setWorkout(w);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSave = () => {
    if (!workout) return;

    // Collect feedback from block exercises (already rated per-block)
    const exerciseFeedbacks: ExerciseFeedback[] = [];
    const seen = new Set<string>();
    for (const block of workout.blocks) {
      for (const ex of block.exercises) {
        if (!seen.has(ex.exerciseId)) {
          seen.add(ex.exerciseId);
          const rating = ex.feedbackRating || 'just-right';
          const weight = ex.actualWeight ?? ex.recommendedWeight;
          updateExerciseHistory(ex.exerciseId, weight, rating);
          exerciseFeedbacks.push({
            exerciseId: ex.exerciseId,
            weight,
            rating,
          });
        }
      }
    }

    // Save to workout history
    const historyEntry: WorkoutHistory = {
      workoutId: workout.id,
      completedAt: Date.now(),
      targetDuration: workout.targetDuration,
      exerciseFeedbacks,
    };

    appendWorkoutHistory(historyEntry);
    removeActiveWorkout();

    navigate('/');
  };

  if (!workout) return null;

  return (
    <div className="section feedback-section">
      <h1>Nice work!</h1>
      <p className="feedback-subtitle">
        {workout.actualDuration
          ? `${workout.actualDuration} minutes`
          : 'Great work!'}
      </p>
      <button className="save-feedback-btn" onClick={handleSave}>
        Save & Done
      </button>
    </div>
  );
}
