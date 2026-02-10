import { useState, useEffect, useRef, useCallback } from 'react';

interface UseTimerReturn {
  seconds: number;
  isRunning: boolean;
  start: () => void;
  pause: () => void;
  reset: (newSeconds?: number) => void;
}

export function useCountdown(initialSeconds: number): UseTimerReturn {
  const [seconds, setSeconds] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const [restartKey, setRestartKey] = useState(0);
  const intervalRef = useRef<number | null>(null);

  const clear = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const start = useCallback(() => {
    setIsRunning(true);
    setRestartKey((k) => k + 1);
  }, []);

  const pause = useCallback(() => {
    setIsRunning(false);
    clear();
  }, [clear]);

  const reset = useCallback(
    (newSeconds?: number) => {
      clear();
      setIsRunning(false);
      setSeconds(newSeconds ?? initialSeconds);
    },
    [clear, initialSeconds]
  );

  useEffect(() => {
    if (!isRunning) return;

    intervalRef.current = window.setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return clear;
  }, [isRunning, restartKey, clear]);

  // Stop the timer when seconds reaches 0
  useEffect(() => {
    if (isRunning && seconds === 0) {
      clear();
      setIsRunning(false);
    }
  }, [seconds, isRunning, clear]);

  return { seconds, isRunning, start, pause, reset };
}

export function useStopwatch(): UseTimerReturn {
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<number | null>(null);

  const clear = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const start = useCallback(() => setIsRunning(true), []);
  const pause = useCallback(() => {
    setIsRunning(false);
    clear();
  }, [clear]);
  const reset = useCallback(() => {
    clear();
    setIsRunning(false);
    setSeconds(0);
  }, [clear]);

  useEffect(() => {
    if (!isRunning) return;

    intervalRef.current = window.setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);

    return clear;
  }, [isRunning, clear]);

  return { seconds, isRunning, start, pause, reset };
}

export function formatTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
