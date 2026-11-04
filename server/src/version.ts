import fs from 'node:fs';
import path from 'node:path';
import type { Request, Response } from 'express';

// GET /api/version — public, any origin: the project's version and the commit it runs, read from
// the checkout (its .git folder; no git needed). Projects that import this one compare it with the
// version they were built with.
const ROOT = path.join(__dirname, '..', '..');

function commit(): string {
  try {
    const git = path.join(ROOT, '.git');
    const head = fs.readFileSync(path.join(git, 'HEAD'), 'utf8').trim();
    if (!head.startsWith('ref: ')) return head.slice(0, 7);
    const ref = head.slice(5);
    const loose = path.join(git, ref);
    const sha = fs.existsSync(loose)
      ? fs.readFileSync(loose, 'utf8').trim()
      : fs
          .readFileSync(path.join(git, 'packed-refs'), 'utf8')
          .split(/\r?\n/)
          .find((line) => line.endsWith(` ${ref}`))
          ?.split(' ')[0] || '';
    return sha.slice(0, 7);
  } catch {
    return '';
  }
}

function packageVersion(): string {
  try {
    return JSON.parse(fs.readFileSync(path.join(ROOT, 'client', 'package.json'), 'utf8')).version;
  } catch {
    return '';
  }
}

export function versionRoute(name: string) {
  return (_req: Request, res: Response) => {
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Cache-Control', 'no-store');
    res.json({ name, version: packageVersion(), commit: commit() });
  };
}
