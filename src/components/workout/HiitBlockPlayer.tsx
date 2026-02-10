import { useState, useEffect, useCallback } from 'react';
import { WorkoutBlock, FeedbackRating } from '../../types';
import { useCountdown, formatTime } from '../../hooks/useTimer';

interface Props {
  block: WorkoutBlock;
  onComplete: (block: WorkoutBlock) => void;
}

type HiitPhase = 'ready' | 'work' | 'rest' | 'done';

export default function HiitBlockPlayer({ block, onComplete }: Props) {
  const [phase, setPhase] = useState<HiitPhase>('ready');
  const [currentRound, setCurrentRound] = useState(0);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);

  const workTime = block.workInterval || 30;
  const restTime = block.restInterval ?? 15;
  const totalRounds = block.rounds || 8;

  const timer = useCountdown(workTime);

  const isAmrap = block.type === 'amrap';
  const isDensity = block.type === 'density-circuit';
  const isTabata = block.type === 'tabata';
  const isTimeCapped = isAmrap || isDensity;

  // For AMRAP/density, use the time cap as a single countdown
  const amrapTimer = useCountdown(block.timeCap || 480);
  const [amrapRounds, setAmrapRounds] = useState(0);

  const totalExercises = block.exercises.length;

  const advanceRound = useCallback((): boolean => {
    // For tabata/emom/intervals: cycle through exercises and rounds
    const nextExercise = (currentExerciseIndex + 1) % totalExercises;
    const roundIncrement = nextExercise === 0 ? 1 : 0;
    const nextRound = currentRound + roundIncrement;

    if (nextRound >= totalRounds) {
      setPhase('done');
      timer.pause();
      return true;
    }

    setCurrentExerciseIndex(nextExercise);
    setCurrentRound(nextRound);
    return false;
  }, [currentExerciseIndex, currentRound, totalExercises, totalRounds, timer]);

  // Handle timer reaching 0
  useEffect(() => {
    if (timer.seconds === 0 && phase === 'work' && !isTimeCapped) {
      if (restTime > 0) {
        setPhase('rest');
        timer.reset(restTime);
        timer.start();
      } else {
        const done = advanceRound();
        if (!done) {
          timer.reset(workTime);
          timer.start();
        }
      }
    } else if (timer.seconds === 0 && phase === 'rest' && !isTimeCapped) {
      const done = advanceRound();
      if (!done) {
        setPhase('work');
        timer.reset(workTime);
        timer.start();
      }
    }
  }, [
    timer.seconds,
    phase,
    restTime,
    workTime,
    advanceRound,
    timer,
    isTimeCapped,
  ]);

  // Handle AMRAP timer reaching 0
  useEffect(() => {
    if (isTimeCapped && amrapTimer.seconds === 0 && phase === 'work') {
      setPhase('done');
      amrapTimer.pause();
    }
  }, [amrapTimer.seconds, phase, isTimeCapped, amrapTimer]);

  const handleStart = () => {
    setPhase('work');
    if (isTimeCapped) {
      amrapTimer.reset(block.timeCap || 480);
      amrapTimer.start();
    } else {
      timer.reset(workTime);
      timer.start();
    }
  };

  const handleAmrapRoundComplete = () => {
    setAmrapRounds((prev) => prev + 1);
    setCurrentExerciseIndex((currentExerciseIndex + 1) % totalExercises);
  };

  const [exerciseFeedbacks, setExerciseFeedbacks] = useState<
    Record<string, FeedbackRating>
  >({});

  const ratingOptions: { value: FeedbackRating; label: string }[] = [
    { value: 'too-easy', label: 'Too Easy' },
    { value: 'just-right', label: 'Just Right' },
    { value: 'too-hard', label: 'Too Hard' },
  ];

  const handleRating = (exerciseId: string, rating: FeedbackRating) => {
    setExerciseFeedbacks((prev) => ({ ...prev, [exerciseId]: rating }));
  };

  const handleBlockDone = () => {
    const updatedExercises = block.exercises.map((ex) => ({
      ...ex,
      feedbackRating:
        exerciseFeedbacks[ex.exerciseId] || ('just-right' as FeedbackRating),
    }));
    onComplete({ ...block, exercises: updatedExercises });
  };

  const currentExercise = block.exercises[currentExerciseIndex];

  if (phase === 'ready') {
    return (
      <div className="hiit-block">
        <div className="block-header">
          <h2>{block.label}</h2>
          <span className="hiit-info">
            {isTimeCapped
              ? `${Math.floor((block.timeCap || 480) / 60)} min`
              : `${totalRounds} rounds`}
          </span>
        </div>
        <div className="hiit-exercises-preview">
          {block.exercises.map((ex, i) => (
            <div key={ex.exerciseId} className="hiit-exercise-preview">
              <span>
                {String.fromCharCode(65 + i)}. {ex.name}
              </span>
              {!isTabata && ex.targetReps && <span>{ex.targetReps} reps</span>}
              {ex.recommendedWeight && <span>{ex.recommendedWeight} lbs</span>}
            </div>
          ))}
        </div>
        <button className="start-hiit-btn" onClick={handleStart}>
          Start
        </button>
      </div>
    );
  }

  if (phase === 'done') {
    return (
      <div className="hiit-block">
        <div className="block-header center">
          <h2>How was it?</h2>
        </div>
        <div className="hiit-done">
          <div className="block-feedback-list">
            {block.exercises.map((ex) => (
              <div key={ex.exerciseId} className="feedback-card">
                <div className="feedback-exercise-name">{ex.name}</div>
                <div className="feedback-buttons">
                  {ratingOptions.map((opt) => (
                    <button
                      key={opt.value}
                      className={`feedback-btn ${(exerciseFeedbacks[ex.exerciseId] || 'just-right') === opt.value ? 'selected' : ''} feedback-${opt.value}`}
                      onClick={() => handleRating(ex.exerciseId, opt.value)}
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
      </div>
    );
  }

  return (
    <div className={`hiit-block phase-${phase}`}>
      <div className="block-header">
        <h2>{block.label}</h2>
        {!isTimeCapped && (
          <span className="round-counter">
            Round {currentRound + 1} / {totalRounds}
          </span>
        )}
        {isTimeCapped && (
          <span className="round-counter">{amrapRounds} rounds</span>
        )}
      </div>

      <div className="timer-screen">
        <div className="timer-header">
          <div className={`phase-indicator ${phase}`}>
            {phase === 'work' ? 'WORK' : 'REST'}
          </div>

          {!isTimeCapped && (
            <div className="hiit-timer timer">{formatTime(timer.seconds)}</div>
          )}
          {isTimeCapped && (
            <div className="hiit-timer timer">
              {formatTime(amrapTimer.seconds)}
            </div>
          )}

          {phase === 'work' && (
            <div className="timer-subhead work">
              <div className="hiit-current-exercise">
                <h3>{currentExercise.name}</h3>
                {!isTabata && currentExercise.targetReps && (
                  <p className="target-reps">
                    {currentExercise.targetReps} reps{' '}
                    {currentExercise.recommendedWeight &&
                      ` x ${currentExercise.recommendedWeight} lbs`}
                  </p>
                )}
              </div>
            </div>
          )}

          {phase === 'rest' && (
            <div className="timer-subhead">
              <div className="hiit-current-exercise">
                <p className="up-next-label">
                  Next:{' '}
                  {
                    block.exercises[(currentExerciseIndex + 1) % totalExercises]
                      .name
                  }
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="timer-actions">
          {isTimeCapped && phase === 'work' && (
            <>
              <button
                className="amrap-round-btn"
                onClick={handleAmrapRoundComplete}
              >
                Exercise Done — Next
              </button>
              <button
                className="skip-btn"
                onClick={() => {
                  amrapTimer.pause();
                  setPhase('done');
                }}
              >
                Finish Block
              </button>
            </>
          )}
        </div>

        {!isTimeCapped && (
          <button
            className="skip-btn"
            onClick={() => {
              timer.pause();
              if (phase === 'work') {
                if (restTime > 0) {
                  setPhase('rest');
                  timer.reset(restTime);
                  timer.start();
                } else {
                  const done = advanceRound();
                  if (!done) {
                    timer.reset(workTime);
                    timer.start();
                  }
                }
              } else if (phase === 'rest') {
                const done = advanceRound();
                if (!done) {
                  setPhase('work');
                  timer.reset(workTime);
                  timer.start();
                }
              }
            }}
          >
            Skip {phase === 'work' ? 'Work' : 'Rest'}
          </button>
        )}
      </div>

      {!isTimeCapped && totalExercises > 1 && (
        <div className="next-exercise-hint">
          Next:{' '}
          {block.exercises[(currentExerciseIndex + 1) % totalExercises].name}
        </div>
      )}
    </div>
  );
}
