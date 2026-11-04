import { idToken, wsUrl } from '../../api';
import { perf } from '@widget_manager/utils/perf';
/** What the server pushes (server/src/bus.ts). */
export type Frame =
  | { kind: 'pipeline'; pipelineId: string }
  | { kind: 'hello' }
  | { kind: string; [k: string]: any };

// The one live socket of the tab. Every frame the server sends reaches every subscriber;
// nobody else opens a socket. Reconnects with backoff; never calls a subscriber back
// with an error of its own.

type Sub = (f: Frame) => void;
const subs = new Set<Sub>();
let ws: WebSocket | null = null;
let started = false;
let attempt = 0;

async function connect() {
  const token = await idToken();
  if (!token) {
    setTimeout(connect, 3000);
    return;
  }
  ws = new WebSocket(wsUrl(token));
  ws.onopen = () => {
    attempt = 0;
  };
  ws.onmessage = (ev) => {
    let f: Frame | null = null;
    try {
      const msg = JSON.parse(ev.data);
      if (msg && msg.jsonrpc === '2.0' && typeof msg.method === 'string')
        f = { kind: msg.method, ...(msg.params || {}) } as Frame;
      else if (msg && msg.kind) f = msg as Frame;
    } catch {
      return;
    }
    if (!f) return;
    perf.countFrame(f.kind);
    for (const s of subs) {
      try {
        s(f);
      } catch (e) {
        console.warn('[feed] subscriber:', (e as any)?.message || e);
      }
    }
  };
  ws.onclose = () => {
    attempt += 1;
    setTimeout(connect, Math.min(1000 * 2 ** attempt, 15000));
  };
  ws.onerror = () => {
    ws?.close();
  };
}

/** Hears every frame. The socket opens on the first subscriber and stays for the tab. */
export function subscribeFeed(fn: Sub): () => void {
  subs.add(fn);
  if (!started) {
    started = true;
    connect();
  }
  return () => {
    subs.delete(fn);
  };
}
