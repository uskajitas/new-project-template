// The icon vocabulary. Every event and message type has a glyph, a colour
// and a short name; every widget kind has a glyph. Learn the glyphs, hover
// for the words. Machines can override their glyph with an emoji or one of
// these names (Machines screen, or the widget title).

import React from 'react';

const S = (d: React.ReactNode, vb = '0 0 24 24') => (
  <svg
    viewBox={vb}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    width="1em"
    height="1em"
  >
    {d}
  </svg>
);

export const ICONS: Record<string, React.ReactNode> = {
  // events / messages
  heartbeat: S(<path d="M3 12h4l2-6 4 12 2-6h6" />), // ECG trace: the standard heartbeat
  'heartbeat.received': S(
    <>
      <path d="M3 12h4l2-6 4 12 2-6h6" />
      <path d="M17 4l2 2 3-3" strokeWidth="2.2" />
    </>,
  ),
  register: S(
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
      <path d="M19 5v6M16 8h6" />
    </>,
  ),
  'register.ack': S(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12.5l2.5 2.5L16 9.5" />
    </>,
  ),
  'machine.registered': S(
    <>
      <rect x="3" y="4" width="18" height="6" rx="1.5" />
      <rect x="3" y="14" width="18" height="6" rx="1.5" />
      <path d="M7 7h.01M7 17h.01" />
      <path d="M17 7l1.2 1.2L20.5 6" strokeWidth="2" />
    </>,
  ),
  'machine.online': S(
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M4.9 4.9a10 10 0 000 14.2M19.1 4.9a10 10 0 010 14.2M7.8 7.8a6 6 0 000 8.4M16.2 7.8a6 6 0 010 8.4" />
    </>,
  ),
  'machine.offline': S(
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M4.9 4.9a10 10 0 000 14.2M19.1 4.9a10 10 0 010 14.2" />
      <path d="M3 3l18 18" strokeWidth="2.2" />
    </>,
  ),
  'machine.degraded': S(
    <>
      <path d="M12 3l10 18H2z" />
      <path d="M12 9v5M12 17h.01" />
    </>,
  ),
  'machine.registering': S(
    <>
      <circle cx="12" cy="12" r="9" strokeDasharray="4 3" />
      <path d="M12 7v5l3 2" />
    </>,
  ),
  'machine.removed': S(
    <>
      <rect x="3" y="4" width="18" height="6" rx="1.5" />
      <rect x="3" y="14" width="18" height="6" rx="1.5" />
      <path d="M15 17h4" strokeWidth="2.2" />
    </>,
  ),
  'machine.key-created': S(
    <>
      <circle cx="8" cy="12" r="4" />
      <path d="M12 12h9M18 12v3M21 12v2" />
    </>,
  ),
  'service.advertised': S(
    <>
      <path d="M4 11a8 8 0 0116 0" />
      <path d="M8 11a4 4 0 018 0" />
      <circle cx="12" cy="11" r="1.2" fill="currentColor" />
      <path d="M12 12v9" />
    </>,
  ),
  'service.up': S(
    <>
      <path d="M12 3l9 5-9 5-9-5z" />
      <path d="M3 13l9 5 9-5" />
    </>,
  ),
  'service.down': S(
    <>
      <path d="M12 3l9 5-9 5-9-5z" />
      <path d="M3 13l9 5 9-5" />
      <path d="M3 3l18 18" strokeWidth="2.2" />
    </>,
  ),
  'job.queued': S(
    <>
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="M8 9h8M8 13h5" />
      <circle cx="17" cy="16" r="2.5" />
    </>,
  ),
  'job.claimed': S(
    <>
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="M8 9h8M8 13h5" />
      <path d="M15 16l2 2 3-3" />
    </>,
  ),
  'job.done': S(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12.5l2.5 2.5L16 9.5" />
    </>,
  ),
  'job.failed': S(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9 9l6 6M15 9l-6 6" />
    </>,
  ),
  'settings.changed': S(
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" />
    </>,
  ),
  'token.created': S(
    <>
      <circle cx="8" cy="12" r="4" />
      <path d="M12 12h9M18 12v3" />
    </>,
  ),
  'setup.machine-created': S(
    <>
      <path d="M14.7 6.3a4 4 0 00-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 005.4-5.4l-2.4 2.4-2.1-2.1z" />
    </>,
  ),
  // widget kinds
  'kind.control-plane': S(
    <>
      <circle cx="12" cy="12" r="3" />
      <circle cx="5" cy="5" r="2" />
      <circle cx="19" cy="5" r="2" />
      <circle cx="5" cy="19" r="2" />
      <circle cx="19" cy="19" r="2" />
      <path d="M6.5 6.5l3.4 3.4M17.5 6.5l-3.4 3.4M6.5 17.5l3.4-3.4M17.5 17.5l-3.4-3.4" />
    </>,
  ), // orchestrator hub
  'kind.machine': S(
    <>
      <rect x="3" y="3" width="18" height="7" rx="1.5" />
      <rect x="3" y="14" width="18" height="7" rx="1.5" />
      <path d="M7 6.5h.01M7 17.5h.01M11 6.5h5M11 17.5h5" />
    </>,
  ), // rack server
  'kind.machine.host': S(
    <>
      <rect x="3" y="3" width="18" height="7" rx="1.5" />
      <rect x="3" y="14" width="18" height="7" rx="1.5" />
      <path d="M7 6.5h.01M7 17.5h.01" />
      <path d="M12 10v4" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" />
    </>,
  ), // server that also hosts the control plane
  'kind.service': S(
    <>
      <path d="M12 3l9 5-9 5-9-5z" />
      <path d="M3 13l9 5 9-5" />
    </>,
  ),
  'kind.queue': S(
    <>
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="M8 9h8M8 13h8M8 17h4" />
    </>,
  ),
  // chrome
  'chevron.left': S(<path d="M15 6l-6 6 6 6" />),
  'chevron.right': S(<path d="M9 6l6 6-6 6" />),
  'chevron.up': S(<path d="M6 15l6-6 6 6" />),
  'chevron.down': S(<path d="M6 9l6 6 6-6" />),
  'chevrons.left': S(<path d="M11 6l-6 6 6 6M19 6l-6 6 6 6" />),
  'chevrons.right': S(<path d="M5 6l6 6-6 6M13 6l6 6-6 6" />),
  filter: S(<path d="M4 6h16M7 12h10M10 18h4" />),
  eye: S(
    <>
      <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </>,
  ),
  'eye.off': S(
    <>
      <path d="M3 3l18 18M10.6 10.6a3 3 0 004.2 4.2M9.9 5.1A10.4 10.4 0 0112 5c6.5 0 10 7 10 7a17 17 0 01-3.2 4M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 003.4-.6" />
    </>,
  ),
  // Projects
  'project.created': S(
    <>
      <path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
      <path d="M12 10v6M9 13h6" />
    </>,
  ),
  'project.edited': S(
    <>
      <path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
      <path d="M10 15l4-4 1.5 1.5-4 4H10z" />
    </>,
  ),
  'project.removed': S(
    <>
      <path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
      <path d="M9 13h6" />
    </>,
  ),
  'item.added': S(
    <>
      <path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z" />
      <path d="M14 3v6h6M12 12v6M9 15h6" />
    </>,
  ),
  'item.edited': S(
    <>
      <path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z" />
      <path d="M14 3v6h6M9 17l5-5 1.5 1.5-5 5H9z" />
    </>,
  ),
  'item.removed': S(
    <>
      <path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z" />
      <path d="M14 3v6h6M9 15h6" />
    </>,
  ),
  'feature.created': S(
    <>
      <path d="M12 2l2.6 6.3L21 9l-5 4.5L17.5 21 12 17.3 6.5 21 8 13.5 3 9l6.4-.7z" />
    </>,
  ),
  'feature.edited': S(
    <>
      <path d="M12 2l2.6 6.3L21 9l-5 4.5L17.5 21 12 17.3 6.5 21 8 13.5 3 9l6.4-.7z" />
      <circle cx="12" cy="12" r="1.5" />
    </>,
  ),
  'feature.state': S(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12l3 3 5-6" />
    </>,
  ),
  'feature.phase': S(
    <>
      <path d="M4 6h4v4H4zM10 14h4v4h-4zM16 6h4v4h-4z" />
      <path d="M8 8h8M12 10v4" />
    </>,
  ),
  'feature.removed': S(
    <>
      <path d="M12 2l2.6 6.3L21 9l-5 4.5L17.5 21 12 17.3 6.5 21 8 13.5 3 9l6.4-.7z" />
      <path d="M4 4l16 16" />
    </>,
  ),
  'task.created': S(
    <>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <path d="M12 8v8M8 12h8" />
    </>,
  ),
  'task.edited': S(
    <>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <path d="M9 15l5-5 1.5 1.5-5 5H9z" />
    </>,
  ),
  'task.assigned': S(
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
      <path d="M17 8l2 2 3-4" />
    </>,
  ),
  'task.removed': S(
    <>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <path d="M8 12h8" />
    </>,
  ),
  'task.start': S(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M10 8l6 4-6 4z" fill="currentColor" />
    </>,
  ),
  'task.submit': S(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v6M12 16v.5" />
    </>,
  ),
  'task.approve': S(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12l3 3 5-6" />
    </>,
  ),
  'task.reject': S(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M15 9l-6 6M9 9l6 6" />
    </>,
  ),
  'task.finish': S(
    <>
      <path d="M5 13l4 4L19 7" />
    </>,
  ),
  'task.block': S(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M6 6l12 12" />
    </>,
  ),
  'task.unblock': S(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9 12h6" />
    </>,
  ),
  'task.unresponsive': S(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
      <path d="M4 4l3 3" />
    </>,
  ),
  'task.resume': S(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M10 8l6 4-6 4z" />
    </>,
  ),
  'task.cancel': S(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 8l8 8" />
    </>,
  ),
  'task.reopen': S(
    <>
      <path d="M4 12a8 8 0 1 0 3-6.2" />
      <path d="M4 4v4h4" />
    </>,
  ),
  'task.ready': S(
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="3" fill="currentColor" />
    </>,
  ),
  'task.waiting': S(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9 9v6M15 9v6" />
    </>,
  ),
  'dependency.added': S(
    <>
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="12" r="2.5" />
      <path d="M8.5 12h7" />
      <path d="M13 9.5l2.5 2.5-2.5 2.5" />
    </>,
  ),
  'dependency.removed': S(
    <>
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="12" r="2.5" />
      <path d="M8.5 12h2M13.5 12h2" />
    </>,
  ),
  'task.tool': S(
    <>
      <path d="M14.7 6.3a4 4 0 00-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 005.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z" />
    </>,
  ),
  'task.scored': S(
    <>
      <path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z" />
    </>,
  ),
  'supervisor.checkin': S(
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
      <circle cx="12" cy="12" r="8" strokeDasharray="2 3" />
    </>,
  ),
  'supervisor.flag': S(
    <>
      <path d="M5 21V4h11l-2 4 2 4H5" />
    </>,
  ),
  'manager.reassign': S(
    <>
      <path d="M4 7h13l-3-3M20 17H7l3 3" />
    </>,
  ),
  'agent.joined': S(
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
      <path d="M19 8v6M16 11h6" />
    </>,
  ),
  'request.question': S(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 015 .5c0 1.7-2.5 2-2.5 4M12 17v.5" />
    </>,
  ),
  'request.escalation': S(
    <>
      <path d="M12 3l10 18H2z" />
      <path d="M12 10v5M12 18v.5" />
    </>,
  ),
  'request.answered': S(
    <>
      <path d="M4 5h16v11H8l-4 4z" />
      <path d="M9 11l2 2 4-4" />
    </>,
  ),
  // spare glyphs users can pick for machines
  tower: S(
    <>
      <rect x="7" y="2.5" width="10" height="19" rx="1.5" />
      <path d="M10 6.5h4M10 9.5h4" />
      <circle cx="12" cy="16.5" r="1.6" />
    </>,
  ),
  board: S(
    <>
      <rect x="3" y="5.5" width="18" height="14" rx="1.5" />
      <rect x="7.5" y="9.5" width="5.5" height="5.5" rx="0.5" />
      <path d="M6 5.5V3M9.5 5.5V3M13 5.5V3M16.5 5.5V3M16 11h2.5M16 14h2.5" />
    </>,
  ),
  nas: S(
    <>
      <rect x="4.5" y="2.5" width="15" height="19" rx="2" />
      <path d="M8 7h8M8 10.5h8M8 14h8" />
      <path d="M15.5 18h.01" />
    </>,
  ),
  gpu: S(
    <>
      <rect x="2.5" y="6.5" width="19" height="10" rx="1.5" />
      <circle cx="8" cy="11.5" r="2.7" />
      <circle cx="16" cy="11.5" r="2.7" />
      <path d="M5.5 16.5v3M9 16.5v3M12.5 16.5v3" />
    </>,
  ),
  laptop: S(
    <>
      <path d="M5 5h14a1 1 0 0 1 1 1v8.5H4V6a1 1 0 0 1 1-1z" />
      <path d="M2.5 18.5h19l-1.5-4h-16z" />
    </>,
  ),
  mac: S(
    <>
      <rect x="2.5" y="3.5" width="19" height="13" rx="2" />
      <path d="M12 16.5v4M8.5 20.5h7" />
    </>,
  ),
  mini: S(
    <>
      <rect x="3" y="7.5" width="18" height="9" rx="3" />
      <path d="M7 12h.01M14 12h4" />
    </>,
  ),
  cloud: S(<path d="M7 18.5a4.5 4.5 0 0 1-.7-8.95A6 6 0 0 1 17.8 9.7 4.4 4.4 0 0 1 17.4 18.5z" />),
  phone: S(
    <>
      <rect x="6.5" y="2" width="11" height="20" rx="2.5" />
      <path d="M10.5 18.5h3" />
    </>,
  ),
  brain: S(
    <>
      <path d="M9 4a3 3 0 00-3 3 3 3 0 00-2 5 3 3 0 002 5 3 3 0 003 3h1V4z" />
      <path d="M15 4a3 3 0 013 3 3 3 0 012 5 3 3 0 01-2 5 3 3 0 01-3 3h-1V4z" />
    </>,
  ),
};

export const NAMES: Record<string, string> = {
  heartbeat: 'heartbeat sent',
  'heartbeat.received': 'heartbeat received',
  register: 'register request',
  'register.ack': 'registered (ack)',
  'machine.registered': 'machine registered',
  'machine.online': 'machine online',
  'machine.offline': 'machine offline',
  'machine.degraded': 'machine degraded',
  'machine.registering': 'machine registering',
  'machine.removed': 'machine removed',
  'machine.key-created': 'machine key created',
  'service.advertised': 'service advertised',
  'service.up': 'service up',
  'service.down': 'service down',
  'job.queued': 'job queued',
  'job.claimed': 'job claimed',
  'job.done': 'job done',
  'job.failed': 'job failed',
  'settings.changed': 'settings changed',
  'token.created': 'token created',
  'setup.machine-created': 'setup: machine created',
  'project.created': 'project created',
  'project.edited': 'project edited',
  'project.removed': 'project removed',
  'item.added': 'information added',
  'item.edited': 'information edited',
  'item.removed': 'information removed',
  'feature.created': 'feature created',
  'feature.edited': 'feature edited',
  'feature.state': 'feature state changed',
  'feature.phase': 'feature phase changed',
  'feature.removed': 'feature removed',
  'task.created': 'task created',
  'task.edited': 'task edited',
  'task.assigned': 'task assigned',
  'task.removed': 'task removed',
  'task.start': 'task started',
  'task.submit': 'approval requested',
  'task.approve': 'task approved',
  'task.reject': 'task sent back',
  'task.finish': 'task finished',
  'task.block': 'task blocked',
  'task.unblock': 'task unblocked',
  'task.unresponsive': 'agent unresponsive',
  'task.resume': 'task resumed',
  'task.cancel': 'task cancelled',
  'task.reopen': 'task reopened',
  'task.ready': 'task ready',
  'task.waiting': 'task waiting',
  'dependency.added': 'dependency added',
  'dependency.removed': 'dependency removed',
  'task.tool': 'using a tool',
  'task.scored': 'scored',
  'supervisor.checkin': 'supervisor checks in',
  'supervisor.flag': 'supervisor flags',
  'manager.reassign': 'manager reassigns',
  'agent.joined': 'agent joins',
  'request.question': 'question for you',
  'request.escalation': 'escalated to you',
  'request.answered': 'you answered',
};

// Colour per type, on the theme variables. Sent and received heartbeats
// differ on purpose: sent is the machine's colour, received is the control
// plane's. Green is only for positive checks.
export const TONES: Record<string, string> = {
  heartbeat: 'info',
  'heartbeat.received': 'primary',
  register: 'info',
  'register.ack': 'ok',
  'machine.registered': 'ok',
  'machine.online': 'ok',
  'machine.offline': 'danger',
  'machine.degraded': 'warn',
  'machine.registering': 'warn',
  'machine.removed': 'danger',
  'machine.key-created': 'primary',
  'service.advertised': 'pink',
  'service.up': 'ok',
  'service.down': 'danger',
  'job.queued': 'warn',
  'job.claimed': 'info',
  'job.done': 'ok',
  'job.failed': 'danger',
  'settings.changed': 'warn',
  'token.created': 'warn',
  'setup.machine-created': 'primary',
  'project.created': 'primary',
  'project.edited': 'primary',
  'project.removed': 'danger',
  'item.added': 'info',
  'item.edited': 'info',
  'item.removed': 'danger',
  'feature.created': 'pink',
  'feature.edited': 'pink',
  'feature.state': 'pink',
  'feature.phase': 'pink',
  'feature.removed': 'danger',
  'task.created': 'info',
  'task.edited': 'info',
  'task.assigned': 'primary',
  'task.removed': 'danger',
  'task.start': 'primary',
  'task.submit': 'pink',
  'task.approve': 'ok',
  'task.reject': 'warn',
  'task.finish': 'ok',
  'task.block': 'warn',
  'task.unblock': 'info',
  'task.unresponsive': 'danger',
  'task.resume': 'info',
  'task.cancel': 'textDim',
  'task.reopen': 'info',
  'task.ready': 'info',
  'task.waiting': 'warn',
  'dependency.added': 'primary',
  'dependency.removed': 'warn',
  'task.tool': 'info',
  'task.scored': 'warn',
  'supervisor.checkin': 'primary',
  'supervisor.flag': 'danger',
  'manager.reassign': 'warn',
  'agent.joined': 'ok',
  'request.question': 'pink',
  'request.escalation': 'danger',
  'request.answered': 'ok',
};

export const toneOf = (type: string) => TONES[type] || 'textDim';
export const nameOf = (type: string) => NAMES[type] || type;
export const iconOf = (type: string) => ICONS[type] || ICONS['kind.machine'];
export const ICON_CHOICES = [
  'tower',
  'gpu',
  'kind.machine',
  'mac',
  'laptop',
  'mini',
  'board',
  'nas',
  'cloud',
  'phone',
];

/** A machine's glyph: its own override (emoji or icon name) or the kind default. */
export const MachineGlyph: React.FC<{
  icon?: string;
  host?: boolean;
  style?: React.CSSProperties;
}> = ({ icon, host, style }) => {
  if (icon && ICONS[icon]) return <span style={style}>{ICONS[icon]}</span>;
  if (icon) return <span style={{ ...style, fontSize: '1.1em', lineHeight: 1 }}>{icon}</span>;
  return <span style={style}>{ICONS[host ? 'kind.machine.host' : 'kind.machine']}</span>;
};
