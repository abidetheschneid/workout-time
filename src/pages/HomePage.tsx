import { useState, useRef, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Workout } from '../types';
import { generateWorkout } from '../engine/generator';
import { setActiveWorkout } from '../services/storage';
import { useAuth } from '../contexts/AuthContext';
import { ArrowLongLeftIcon, ArrowPathIcon } from '@heroicons/react/24/outline';

const TIME_OPTIONS = [20, 30, 40, 50, 60];

export default function HomePage() {
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const [selectedTime, setSelectedTime] = useState(40);
  const [preview, setPreview] = useState<Workout | null>(null);

  const handleGenerate = () => {
    const workout = generateWorkout(selectedTime);
    setPreview(workout);
  };

  const handleBack = () => {
    setPreview(null);
  };

  const handleStart = () => {
    if (!preview) return;
    setActiveWorkout(preview);
    navigate('/workout');
  };

  const totalEstimated = preview
    ? preview.blocks.reduce((sum, b) => sum + b.estimatedMinutes, 0)
    : 0;

  const previewRef = useRef<HTMLElement>(null);
  const [oversetTop, setOversetTop] = useState(false);
  const [oversetBottom, setOversetBottom] = useState(false);

  const updateOverset = useCallback(() => {
    const el = previewRef.current;
    if (!el) return;
    setOversetTop(el.scrollTop > 0);
    setOversetBottom(el.scrollTop + el.clientHeight < el.scrollHeight - 1);
  }, []);

  useEffect(() => {
    if (!preview) return;
    // Double-rAF to ensure layout is fully settled before measuring
    const outer = requestAnimationFrame(() => {
      const inner = requestAnimationFrame(updateOverset);
      cleanupInner = inner;
    });
    let cleanupInner: number | undefined;
    return () => {
      cancelAnimationFrame(outer);
      if (cleanupInner !== undefined) cancelAnimationFrame(cleanupInner);
    };
  }, [preview, updateOverset]);

  // Step 2: Workout Preview
  if (preview) {
    return (
      <div className="home-page">
        <div className="home-header header">
          <button className="back-btn" onClick={handleBack}>
            <ArrowLongLeftIcon
              className="icon"
              style={{ width: 24, height: 24 }}
            />{' '}
            Back
          </button>
          <button className="sign-out-btn" onClick={signOut}>
            Sign Out
          </button>
        </div>

        <section
          ref={previewRef}
          className={`preview-section section${oversetTop ? ' overset-top' : ''}${oversetBottom ? ' overset-bottom' : ''}`}
          onScroll={updateOverset}
        >
          <h2>{totalEstimated} min Workout</h2>
          <div className="preview-blocks">
            {preview.blocks.map((block, i) => (
              <div key={block.id} className="preview-block">
                <div className="preview-block-header">
                  <span className="block-number">{i + 1}</span>
                  <span className="block-label">{block.label}</span>
                  <span className="block-time">
                    {block.estimatedMinutes} min
                  </span>
                </div>
                <ul className="preview-exercises">
                  {block.exercises.map((ex) => (
                    <li key={ex.exerciseId}>
                      {ex.name}
                      {ex.recommendedWeight
                        ? ` — ${ex.recommendedWeight} lbs`
                        : ''}
                      {ex.targetReps ? ` × ${ex.targetReps}` : ''}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
        <div className="preview-actions actions">
          <button className="regenerate-btn" onClick={handleGenerate}>
            <ArrowPathIcon className="icon" style={{ width: 24, height: 24 }} />
          </button>
          <button className="start-btn" onClick={handleStart}>
            Start Workout
          </button>
        </div>
      </div>
    );
  }

  // Step 1: Time Selection
  return (
    <div className="home-page">
      <div className="home-header header">
        <img
          src="assets/images/workout-time-logo-text.png"
          alt="Workout Time"
        />
        <button className="sign-out-btn" onClick={signOut}>
          Sign Out
        </button>
      </div>

      <section className="time-section section">
        <h2>How much time do you have?</h2>
        <div className="time-grid">
          {TIME_OPTIONS.map((time) => (
            <button
              key={time}
              className={`time-btn ${selectedTime === time ? 'selected' : ''}`}
              onClick={() => setSelectedTime(time)}
            >
              {time} min
            </button>
          ))}
        </div>
      </section>

      <div className="bottom-action actions">
        <button className="generate-btn" onClick={handleGenerate}>
          Generate Workout
        </button>
      </div>
    </div>
  );
}
