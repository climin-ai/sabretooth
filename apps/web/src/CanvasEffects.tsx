import { useEffect, useState, type ReactElement } from 'react';
import { ThinkingOrb } from 'thinking-orbs';
import { VoiceBeam } from 'voice-glow';
import { isWorking, type Activity } from './SabretoothBot';

// Attach only to Vibe's existing composer. The host owns capture and playback.
export function CanvasVoiceGlow({ activity, children }: {
  activity: Activity;
  children: ReactElement;
}) {
  const { state } = activity;
  const active = state === 'listening' || state === 'processing' || state === 'speaking';
  return (
    <VoiceBeam
      active={active}
      paused={!active}
      theme="auto"
      processing={state === 'processing'}
      stream={activity.state === 'listening' ? activity.stream : undefined}
      level={activity.state === 'speaking' ? activity.level : undefined}
    >
      {children}
    </VoiceBeam>
  );
}

// Mount in Vibe's existing status line, away from the bot and composer.
export function CanvasThinkingOrb({ activity }: { activity: Activity }) {
  const working = isWorking(activity);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!working) {
      setVisible(false);
      return;
    }
    const timer = window.setTimeout(() => setVisible(true), 2000);
    return () => window.clearTimeout(timer);
  }, [working]);

  return working && visible ? <ThinkingOrb size={20} state="working" aria-hidden /> : null;
}
