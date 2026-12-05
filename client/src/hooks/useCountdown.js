import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Định dạng giây thành chuỗi đồng hồ đếm ngược MM:SS (hoặc HH:MM:SS nếu >= 1 giờ).
 */
export function formatClock(totalSeconds) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;

  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');

  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${mm}:${ss}`;
  }
  return `${mm}:${ss}`;
}

/**
 * Phát âm thanh báo hết giờ bằng Web Audio API (không cần file âm thanh ngoài).
 */
export function playTimerBeep() {
  if (typeof window === 'undefined') return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    [0, 0.25, 0.5].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx === 2 ? 1046.5 : 880, ctx.currentTime + offset);
      gain.gain.setValueAtTime(0.001, ctx.currentTime + offset);
      gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.2);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + offset);
      osc.stop(ctx.currentTime + offset + 0.22);
    });

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1200);
  } catch {
    // Bỏ qua nếu trình duyệt chặn phát âm thanh
  }
}

/**
 * Custom hook hẹn giờ đếm ngược cho chế độ nấu từng bước (Người 5).
 * Dùng mốc thời gian Date.now() để đồng hồ không bị lệch khi trình duyệt chạy nền.
 */
export default function useCountdown(initialSeconds = 0, options = {}) {
  const { onFinish } = options;
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  const initial = Math.max(0, Math.round(initialSeconds));
  const [baseSeconds, setBaseSeconds] = useState(initial);
  const [secondsLeft, setSecondsLeft] = useState(initial);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  const secondsLeftRef = useRef(initial);
  const endTimeRef = useRef(null);

  const updateSeconds = useCallback((nextValue) => {
    secondsLeftRef.current = nextValue;
    setSecondsLeft(nextValue);
  }, []);

  useEffect(() => {
    if (!isRunning) return undefined;

    const timerId = window.setInterval(() => {
      if (endTimeRef.current === null) return;
      const remaining = Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000));
      updateSeconds(remaining);

      if (remaining === 0) {
        endTimeRef.current = null;
        setIsRunning(false);
        setIsFinished(true);
        if (typeof onFinishRef.current === 'function') {
          onFinishRef.current();
        }
      }
    }, 250);

    return () => window.clearInterval(timerId);
  }, [isRunning, updateSeconds]);

  const start = useCallback(() => {
    const target = secondsLeftRef.current > 0 ? secondsLeftRef.current : baseSeconds;
    if (target <= 0) return;
    endTimeRef.current = Date.now() + target * 1000;
    updateSeconds(target);
    setIsFinished(false);
    setIsRunning(true);
  }, [baseSeconds, updateSeconds]);

  const pause = useCallback(() => {
    if (endTimeRef.current !== null) {
      const remaining = Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000));
      updateSeconds(remaining);
    }
    endTimeRef.current = null;
    setIsRunning(false);
  }, [updateSeconds]);

  const reset = useCallback(
    (newSeconds) => {
      const target =
        newSeconds !== undefined ? Math.max(0, Math.round(newSeconds)) : baseSeconds;
      if (newSeconds !== undefined) {
        setBaseSeconds(target);
      }
      endTimeRef.current = null;
      setIsRunning(false);
      setIsFinished(false);
      updateSeconds(target);
    },
    [baseSeconds, updateSeconds]
  );

  const setDuration = useCallback(
    (newSeconds) => {
      const target = Math.max(0, Math.round(newSeconds));
      endTimeRef.current = null;
      setIsRunning(false);
      setIsFinished(false);
      setBaseSeconds(target);
      updateSeconds(target);
    },
    [updateSeconds]
  );

  const addSeconds = useCallback(
    (delta) => {
      const next = Math.max(0, secondsLeftRef.current + Math.round(delta));
      if (endTimeRef.current !== null) {
        if (next === 0) {
          endTimeRef.current = null;
          setIsRunning(false);
        } else {
          endTimeRef.current = Date.now() + next * 1000;
        }
      }
      setIsFinished(false);
      setBaseSeconds((b) => Math.max(b, next));
      updateSeconds(next);
    },
    [updateSeconds]
  );

  return {
    secondsLeft,
    baseSeconds,
    isRunning,
    isFinished,
    start,
    pause,
    reset,
    setDuration,
    addSeconds,
  };
}
