import { useEffect, useRef, useState } from 'react';
import { getOptionalFirebaseIdToken } from '../lib/firebase';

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

  useEffect(() => {
    if (!enabled || !restaurantId) {
      setConnected(false);
      return;
    }

    let ws: WebSocket | null = null;
    let reconnectTimer: number | null = null;
    let disposed = false;
    let attempt = 0;

    const connect = async () => {
      if (disposed) return;
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const url = new URL(`${proto}//${window.location.host}/ws`);
      url.searchParams.set('restaurantId', restaurantId);

      try {
        const token = await getOptionalFirebaseIdToken();
        if (token) {
          url.searchParams.set('token', token);
        }
      } catch {
        // Session cookie is sent automatically on same-origin WebSocket upgrade
      }

      if (disposed) return;
      ws = new WebSocket(url.toString());

      ws.onopen = () => {
        attempt = 0;
        setConnected(true);
        // Reconcile state on reconnect
        onSyncRef.current();
      };

      ws.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data);
          if (parsed?.type && parsed.type !== 'ws:connected') {
            if (
              soundRef.current &&
              ['order:created', 'order:updated', 'service_request:created'].includes(
                parsed.type,
              )
            ) {
              playAlertChime();
            }
            onSyncRef.current();
          }
        } catch {
          // Ignore malformed frame
        }
      };

      ws.onclose = () => {
        setConnected(false);
        if (!disposed) {
          const delay = Math.min(10000, 1000 * Math.pow(1.6, attempt));
          attempt += 1;
          reconnectTimer = window.setTimeout(connect, delay);
        }
      };

      ws.onerror = () => {
        ws?.close();
      };
    };

    connect();

    return () => {
      disposed = true;
      if (reconnectTimer !== null) {
        window.clearTimeout(reconnectTimer);
      }
      ws?.close();
    };
  }, [restaurantId, enabled]);

  return { connected };
}
