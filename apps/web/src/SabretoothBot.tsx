import { BotAvatar } from 'bot-avatars';
import { VoiceRing } from 'voice-ring';
import './bot.css';

export const looks = ['cat', 'hexagon', 'star', 'drop'] as const;
export type Look = (typeof looks)[number];
const colors: Record<Look, string> = {
  cat: '#FF962F',
  hexagon: '#A182FF',
  star: '#FFD343',
  drop: '#22D1BB',
};

// Keep the two fangs in the body outline so they turn and shade with the face.
const catOutline = [
  'M 12 46 Q 11 33 16 12 Q 18 5 25 9 L 39 18 Q 50 16 61 18 L 75 9',
  'Q 82 5 84 12 Q 89 33 88 46 C 93 62 83 74 76 77',
  'L 72 91 Q 69 99 65 92 L 59 81 Q 50 83 41 81 L 35 92 Q 31 99 28 91',
  'L 24 77 C 17 74 7 62 12 46 Z',
].join(' ');
export type VoiceActivity =
  | { state: 'listening'; stream: MediaStream }
  | { state: 'processing' }
  | { state: 'speaking'; level: number | (() => number) };
const labels = {
  idle: 'idle',
  queued: 'goal queued',
  planning: 'planning',
  executing: 'executing',
  waiting_async: 'waiting for a job',
  verifying: 'verifying results',
  iterating: 'preparing another iteration',
  completed: 'all required checks passed',
  paused: 'goal paused',
  escalated: 'decision needed',
  aborted: 'goal aborted',
  nudge: 'review requested',
  working: 'working',
  listening: 'listening',
  processing: 'processing voice',
  speaking: 'speaking',
};

export type Activity = VoiceActivity | { state: Exclude<keyof typeof labels, VoiceActivity['state']> };

export function isWorking({ state }: Activity) {
  return state === 'working' || state === 'planning' || state === 'executing' ||
    state === 'verifying' || state === 'iterating';
}

export type VibeWindow = 'visible' | 'minimized' | 'closed';
export function botHost(windowState: VibeWindow) {
  return windowState === 'visible' ? 'canvas' : 'hud';
}

type Props = {
  host: ReturnType<typeof botHost>;
  look?: Look;
  activity: Activity;
  onOpenCanvas?: () => void;
};

export function SabretoothBot({ host, look = 'cat', activity, onOpenCanvas }: Props) {
  const { state } = activity;
  const voice = state === 'listening' || state === 'processing' || state === 'speaking';
  const ring = host === 'hud' && voice;
  const label = 'Sabretooth, ' + labels[state];
  const visual = (
    <span className="sabretooth-bot" data-state={state} data-host={host} aria-hidden="true">
      {ring && (
        <VoiceRing
          size={144}
          state={state}
          stream={activity.state === 'listening' ? activity.stream : undefined}
          level={activity.state === 'speaking' ? activity.level : undefined}
          theme="auto"
        />
      )}
      <BotAvatar
        key={state === 'paused' ? 'asleep' : voice ? 'voice' : 'awake'}
        type={look}
        path={look === 'cat' ? catOutline : undefined}
        color={colors[look]}
        face="eyes"
        shading="plastic"
        size={host === 'canvas' ? 64 : ring ? 80 : 96}
        state={state === 'paused' ? 'sleeping' : isWorking(activity) ? 'working' : 'default'}
        paused={state === 'paused' || voice}
        jumpEvery={0}
        interactive={false}
      />
    </span>
  );

  return onOpenCanvas ? (
    <button type="button" className="sabretooth-target" aria-label={label + '. Open Vibe canvas'}
      onClick={onOpenCanvas}>
      {visual}
    </button>
  ) : (
    <span role="img" aria-label={label}>{visual}</span>
  );
}
