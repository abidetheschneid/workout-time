import { useState } from 'react';
import { WorkoutBlock, FeedbackRating } from '../../types';
import { useCountdown, formatTime } from '../../hooks/useTimer';

interface Props {
  block: WorkoutBlock;
  onComplete: (block: WorkoutBlock) => void;
}

export default function StrengthBlockPlayer({ block, onComplete }: Props) {
  const [currentSet, setCurrentSet] = useState(0);
  const [exercises, setExercises] = useState(block.exercises);
  const [resting, setResting] = useState(false);
  const restTimer = useCountdown(block.restBetweenSets || 60);

  const totalSets = block.sets || 3;
  const allSetsComplete = currentSet >= totalSets;

  const handleSetComplete = () => {
    // Mark this set as completed for all exercises in the superset
    const updated = exercises.map((ex) => {
      const newCompleted = [...ex.setsCompleted];
      newCompleted[currentSet] = true;
      return { ...ex, setsCompleted: newCompleted };
    });
    setExercises(updated);

    if (currentSet + 1 < totalSets) {
      // Start rest timer
      setResting(true);
      restTimer.reset(block.restBetweenSets || 60);
      restTimer.start();
    } else {
      // All sets done
      setCurrentSet(currentSet + 1);
    }
  };

  const handleRestSkip = () => {
    restTimer.pause();
    setResting(false);
    setCurrentSet(currentSet + 1);
  };

  const handleWeightChange = (exerciseIndex: number, newWeight: number) => {
    const updated = [...exercises];
    updated[exerciseIndex] = {
      ...updated[exerciseIndex],
      actualWeight: newWeight,
    };
    setExercises(updated);
  };

  // When rest timer hits 0, advance to next set
  if (resting && restTimer.seconds === 0) {
    setResting(false);
    setCurrentSet(currentSet + 1);
  }

  const ratingOptions: { value: FeedbackRating; label: string }[] = [
    { value: 'too-easy', label: 'Too Easy' },
    { value: 'just-right', label: 'Just Right' },
    { value: 'too-hard', label: 'Too Hard' },
  ];

  const handleRating = (exerciseIndex: number, rating: FeedbackRating) => {
    const updated = [...exercises];
    updated[exerciseIndex] = {
      ...updated[exerciseIndex],
      feedbackRating: rating,
    };
    setExercises(updated);
  };

  const handleBlockDone = () => {
    const withDefaults = exercises.map((ex) => ({
      ...ex,
      feedbackRating: ex.feedbackRating || ('just-right' as FeedbackRating),
    }));
    onComplete({ ...block, exercises: withDefaults });
  };

  const blockLabel = allSetsComplete ? 'How was it?' : block.label;
  const blockLabelClass = allSetsComplete
    ? 'block-header center'
    : 'block-header';

  return (
    <div className="strength-block">
      <div className={blockLabelClass}>
        <h2>{blockLabel}</h2>
        {!allSetsComplete && (
          <span className="set-counter">
            Set {Math.min(currentSet + 1, totalSets)} of {totalSets}
          </span>
        )}
      </div>

      {resting ? (
        <div className="timer-screen">
          <div className="timer-header">
            <div className="phase-indicator rest">Rest</div>
            <div className="rest-timer timer">
              {formatTime(restTimer.seconds)}
            </div>
          </div>
          <div className="timer-actions">
            <button className="skip-rest-btn" onClick={handleRestSkip}>
              Skip Rest
            </button>
          </div>
        </div>
      ) : allSetsComplete ? (
        <div className="block-complete-screen">
          <div className="block-feedback-list">
            {exercises.map((ex, i) => (
              <div key={ex.exerciseId} className="feedback-card">
                <div className="feedback-exercise-name">{ex.name}</div>
                <div className="feedback-buttons">
                  {ratingOptions.map((opt) => (
                    <button
                      key={opt.value}
                      className={`feedback-btn ${(ex.feedbackRating || 'just-right') === opt.value ? 'selected' : ''} feedback-${opt.value}`}
                      onClick={() => handleRating(i, opt.value)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <button className="next-block-btn" onClick={handleBlockDone}>
            Next Block
          </button>
        </div>
      ) : (
        <>
          <div className="exercise-list">
            {exercises.map((ex, i) => {
              const label =
                exercises.length > 1 ? `${String.fromCharCode(65 + i)}. ` : '';
              const weight = ex.actualWeight ?? ex.recommendedWeight;

              return (
                <div key={ex.exerciseId} className="exercise-card">
                  <div className="exercise-name">
                    {label}
                    {ex.name}
                  </div>
                  <div className="exercise-details">
                    {weight != null && (
                      <div className="weight-control">
                        <button
                          className="weight-adjust"
                          onClick={() =>
                            handleWeightChange(
                              i,
                              Math.max(0, (weight || 0) - 5),
                            )
                          }
                        >
                          -
                        </button>
                        <span className="weight-display">{weight} lbs</span>
                        <button
                          className="weight-adjust"
                          onClick={() =>
                            handleWeightChange(i, (weight || 0) + 5)
                          }
                        >
                          +
                        </button>
                      </div>
                    )}
                    <span className="rep-target">{ex.targetReps} reps</span>
                  </div>
                  <div className="set-dots">
                    {ex.setsCompleted.map((done, si) => (
                      <span
                        key={si}
                        className={`set-dot ${done ? 'done' : ''} ${si === currentSet ? 'current' : ''}`}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <button className="complete-set-btn" onClick={handleSetComplete}>
            Complete Set {currentSet + 1}
          </button>
        </>
      )}
    </div>
  );
}
