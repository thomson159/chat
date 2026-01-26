import { useEffect, useState } from 'react';
import type { Message } from '../../../ChatContactsView';

export function useMessageTimers(
  messages: Message[],
  onExpire: (expiredIds: string[]) => void
) {
  const [timers, setTimers] = useState<Record<string, number>>({});

  useEffect(() => {
    const next: Record<string, number> = {};

    messages.forEach((msg) => {
      if (msg.selfDestructTime && msg.createdAt) {
        const expiresAt = msg.createdAt + msg.selfDestructTime;
        const timeLeft = expiresAt - Date.now();
        if (timeLeft > 0) next[msg.id] = timeLeft;
      }
    });

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTimers(next);
  }, [messages]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimers((prev) => {
        const updated: Record<string, number> = {};
        Object.entries(prev).forEach(([id, time]) => {
          const next = time - 1000;
          if (next > 0) updated[id] = next;
        });
        return updated;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const expired = Object.entries(timers)
      .filter(([, time]) => time <= 0)
      .map(([id]) => id);

    if (expired.length) onExpire(expired);
  }, [timers, onExpire]);

  return timers;
}
