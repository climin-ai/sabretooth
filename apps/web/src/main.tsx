import { createRoot } from 'react-dom/client';
import { SabretoothBot, botHost, looks, type Activity } from './index';

// Standalone visual preview only. Never request media or open a Vibe session.
const params = new URLSearchParams(location.search);
const look = looks.find((item) => item === params.get('look'));
const host = botHost(params.get('host') === 'canvas' ? 'visible' : 'closed');
function previewActivity(): Activity {
  const state = params.get('state');
  switch (state) {
    case 'queued':
    case 'planning':
    case 'executing':
    case 'waiting_async':
    case 'verifying':
    case 'iterating':
    case 'completed':
    case 'escalated':
    case 'aborted':
    case 'working':
    case 'nudge':
    case 'paused':
    case 'processing':
      return { state };
    case 'speaking':
      return { state, level: () => 0.35 + 0.25 * Math.sin(performance.now() / 130) };
    default:
      return { state: 'idle' };
  }
}

const root = document.getElementById('root')!;
root.dataset.theme = 'dark';
root.style.cssText = 'display:grid;place-items:center;min-height:100dvh;background:#171717;color-scheme:dark';
createRoot(root).render(
  <SabretoothBot host={host} look={look} activity={previewActivity()} />,
);
