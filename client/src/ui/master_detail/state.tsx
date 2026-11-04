import React from 'react';

export const STATE_C: Record<string, string> = {
  online: '#34d399',
  available: '#34d399',
  busy: '#fbbf24',
  full: '#fb923c',
  degraded: '#fbbf24',
  registering: '#fbbf24',
  offline: '#f87171',
  error: '#f87171',
  done: '#34d399',
  passed: '#34d399',
  running: '#fbbf24',
  queued: '#8ec5ff',
  dead: '#f87171',
  failed: '#f87171',
  cancelled: '#94a3b8',
  'cancel-requested': '#fb923c',
  ready: '#34d399',
  planned: '#94a3b8',
  experimental: '#fbbf24',
  unavailable: '#64748b',
  untested: '#fbbf24',
};
Object.assign(STATE_C, {
  completed: '#34d399',
  ok: '#34d399',
  blocked: '#fb7185',
  waiting: '#fbbf24',
  'in-progress': '#8ec5ff',
  new: '#94a3b8',
  idle: '#94a3b8',
});
export const stateColour = (s?: string | null) => STATE_C[s || ''] || '#94a3b8';
/** A state as a dot in its standard colour; the name is in the tooltip, never written. */
export const StateDot: React.FC<{
  state?: string | null;
  colour?: string;
  title?: string;
  size?: number;
}> = ({ state, colour, title, size = 8 }) => (
  <i
    title={title || state || ''}
    style={{
      display: 'inline-block',
      flex: 'none',
      width: size,
      height: size,
      borderRadius: '50%',
      background: colour || stateColour(state),
      boxShadow: `0 0 6px ${colour || stateColour(state)}`,
    }}
  />
);
