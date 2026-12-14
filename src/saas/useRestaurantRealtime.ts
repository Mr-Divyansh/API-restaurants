import { useEffect, useRef, useState } from 'react';

export function playAlertChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.26);
  } catch {
    // Browser autoplay policies may block sound before user interaction
  }
}

export function useRestaurantRealtime(params: {
  restaurantId: string | null;
  enabled: boolean;
  soundEnabled: boolean;
  onSyncEvent: () => void;
}): { connected: boolean } {
  const { restaurantId, enabled, soundEnabled, onSyncEvent } = params;
  const [connected, setConnected] = useState(false);
  const onSyncRef = useRef(onSyncEvent);
  const soundRef = useRef(soundEnabled);

  useEffect(() => {
    onSyncRef.current = onSyncEvent;
  }, [onSyncEvent]);

  useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  // Vercel Functions are request-based and cannot keep a WebSocket server alive.
  // Poll the authenticated snapshot endpoint instead of opening a reconnecting /ws socket.
  useEffect(() => {
    if (!enabled || !restaurantId) {
      setConnected(false);
      return;
    }

    let disposed = false;
    const sync = () => {
      if (disposed || document.visibilityState === 'hidden') return;
      onSyncRef.current();
      setConnected(true);
    };

    sync();
    const timer = window.setInterval(sync, 15000);

    return () => {
      disposed = true;
      window.clearInterval(timer);
      setConnected(false);
    };
  }, [restaurantId, enabled]);

  return { connected };
}
