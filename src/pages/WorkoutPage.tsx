import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Workout, WorkoutBlock, isStrengthBlock } from '../types';
import StrengthBlockPlayer from '../components/workout/StrengthBlockPlayer';
import HiitBlockPlayer from '../components/workout/HiitBlockPlayer';
import { useStopwatch, formatTime } from '../hooks/useTimer';
import { getActiveWorkout, setActiveWorkout } from '../services/storage';
import { PauseIcon, XMarkIcon } from '@heroicons/react/24/outline';

export default function WorkoutPage() {
  const navigate = useNavigate();
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [currentBlockIndex, setCurrentBlockIndex] = useState(0);
  const stopwatch = useStopwatch();

  useEffect(() => {
    const w = getActiveWorkout();
    if (!w) {
      navigate('/');
      return;
    }
    w.status = 'in-progress';
    setWorkout(w);
    stopwatch.start();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const blockRef = useRef<HTMLDivElement>(null);
  const [oversetTop, setOversetTop] = useState(false);
  const [oversetBottom, setOversetBottom] = useState(false);

  const updateOverset = useCallback(() => {
    const el = blockRef.current;
    if (!el) return;
    setOversetTop(el.scrollTop > 0);
    setOversetBottom(el.scrollTop + el.clientHeight < el.scrollHeight - 1);
  }, []);

  useEffect(() => {
    if (!workout) return;
    const outer = requestAnimationFrame(() => {
      const inner = requestAnimationFrame(updateOverset);
      cleanupInner = inner;
    });
    let cleanupInner: number | undefined;
    return () => {
      cancelAnimationFrame(outer);
      if (cleanupInner !== undefined) cancelAnimationFrame(cleanupInner);
    };
  }, [workout, currentBlockIndex, updateOverset]);

  if (!workout) return null;

  const currentBlock = workout.blocks[currentBlockIndex];
  const totalBlocks = workout.blocks.length;
  const progress = (currentBlockIndex / totalBlocks) * 100;

  const handleBlockComplete = (updatedBlock: WorkoutBlock) => {
    const updatedWorkout = { ...workout };
    updatedWorkout.blocks[currentBlockIndex] = updatedBlock;
    setWorkout(updatedWorkout);

    if (currentBlockIndex < totalBlocks - 1) {
      setCurrentBlockIndex(currentBlockIndex + 1);
    } else {
      // Workout complete
      stopwatch.pause();
      updatedWorkout.status = 'completed';
      updatedWorkout.actualDuration = Math.round(stopwatch.seconds / 60);
      setActiveWorkout(updatedWorkout);
      navigate('/feedback');
    }
  };

  const handleQuit = () => {
    stopwatch.pause();
    workout.status = 'abandoned';
    workout.actualDuration = Math.round(stopwatch.seconds / 60);
    setActiveWorkout(workout);
    navigate('/feedback');
  };

  return (
    <div className="workout-page">
      <div className="workout-header header">
        <div className="workout-progress">
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <div className="progress-info">
            <div>
              <span className="block-count">
                Block {currentBlockIndex + 1} of {totalBlocks}
              </span>
              {currentBlockIndex < totalBlocks - 1 && (
                <span className="next-up">
                  Next: {workout.blocks[currentBlockIndex + 1].label}
                </span>
              )}
            </div>
            <span className="total-time">{formatTime(stopwatch.seconds)}</span>
          </div>
        </div>
      </div>

      <div
        ref={blockRef}
        className={`block-section section${oversetTop ? ' overset-top' : ''}${oversetBottom ? ' overset-bottom' : ''}`}
        onScroll={updateOverset}
      >
        {isStrengthBlock(currentBlock.type) ? (
          <StrengthBlockPlayer
            key={currentBlockIndex}
            block={currentBlock}
            onComplete={handleBlockComplete}
          />
        ) : (
          <HiitBlockPlayer
            key={currentBlockIndex}
            block={currentBlock}
            onComplete={handleBlockComplete}
          />
        )}
      </div>

      <div className="workout-actions actions">
        <button className="quit-btn" onClick={handleQuit}>
          <XMarkIcon className="icon" style={{ width: 20, height: 20 }} /> End
        </button>
        <button className="pause-btn" onClick={handleQuit}>
          <PauseIcon className="icon" style={{ width: 20, height: 20 }} /> Pause
        </button>
      </div>
    </div>
  );
}
