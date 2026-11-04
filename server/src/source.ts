import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import type * as TS from 'typescript';

// The parser is loaded when the page first asks, never at startup.
let ts: typeof TS;

const REPO = path.resolve(__dirname, '..', '..');
const SKIP = new Set(['node_modules', '.git', 'dist', '.dist-next', 'build', 'coverage']);

/** Something the client's code exports (a component, a hook or any other value) and where it is used. */
export interface Part {
  id: string;
  name: string;
  kind: 'component' | 'hook' | 'value';
  file: string;
  line: number;
  usedBy: { file: string; line: number }[];
}
export interface Source {
  files: string[];
  /** Each file's size in bytes and its number of lines (0 for a binary or a very big file). */
  sizes: Record<string, [bytes: number, lines: number]>;
}

/** A file's size and lines, read from disk. */
function measure(file: string): [number, number] {
  try {
    const full = path.join(REPO, file);
    const bytes = fs.statSync(full).size;
    if (bytes > 1_000_000) return [bytes, 0];
    const text = fs.readFileSync(full, 'utf8');
    if (text.includes(String.fromCharCode(0))) return [bytes, 0];
    return [bytes, text.split(String.fromCharCode(10)).length];
  } catch {
    return [0, 0];
  }
}

function listFiles(): string[] {
  try {
    return execFileSync('git', ['ls-files'], { cwd: REPO, encoding: 'utf8', maxBuffer: 32 << 20 })
      .split('\n')
      .filter(Boolean);
  } catch {
    const out: string[] = [];
    const walk = (dir: string) => {
      for (const e of fs.readdirSync(path.join(REPO, dir), { withFileTypes: true })) {
        if (SKIP.has(e.name) || e.name.startsWith('.')) continue;
        const rel = dir ? `${dir}/${e.name}` : e.name;
        if (e.isDirectory()) walk(rel);
        else out.push(rel);
      }
    };
    walk('');
    return out;
  }
}

/** Where an import path lands, as a repo file, trying the usual endings. */
function resolveImport(from: string, spec: string, set: Set<string>): string | null {
  if (!spec.startsWith('.')) return null;
  const base = path.posix.normalize(path.posix.join(path.posix.dirname(from), spec));
  for (const end of ['', '.tsx', '.ts', '/index.tsx', '/index.ts'])
    if (set.has(base + end)) return base + end;
  return null;
}

const isExported = (n: TS.Node) =>
  !!ts.getModifiers(n as TS.HasModifiers)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
const isDefault = (n: TS.Node) =>
  !!ts.getModifiers(n as TS.HasModifiers)?.some((m) => m.kind === ts.SyntaxKind.DefaultKeyword);

/** Every value the client exports, and every file that imports it (a re-export counts too). */
function parts(files: string[]): Part[] {
  ts ||= require('typescript');
  const set = new Set(files);
  const own = files.filter(
    (f) => f.startsWith('client/') && /\.tsx?$/.test(f) && !f.endsWith('.d.ts'),
  );
  const byId = new Map<string, Part>();
  const dflt = new Map<string, string>();
  const uses: { file: string; line: number; to: string; name: string }[] = [];
  for (const f of own) {
    let src: TS.SourceFile;
    try {
      const text = fs.readFileSync(path.join(REPO, f), 'utf8');
      src = ts.createSourceFile(f, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    } catch {
      continue;
    }
    const line = (n: TS.Node) => src.getLineAndCharacterOfPosition(n.getStart(src)).line + 1;
    const add = (name: string, n: TS.Node) => {
      const kind = /^use[A-Z]/.test(name)
        ? 'hook'
        : /^[A-Z]/.test(name) && f.endsWith('.tsx')
          ? 'component'
          : 'value';
      byId.set(`${f}#${name}`, {
        id: `${f}#${name}`,
        name,
        kind,
        file: f,
        line: line(n),
        usedBy: [],
      });
    };
    for (const st of src.statements) {
      if ((ts.isFunctionDeclaration(st) || ts.isClassDeclaration(st)) && st.name) {
        if (isExported(st)) add(st.name.text, st);
        if (isDefault(st)) dflt.set(f, st.name.text);
      } else if (ts.isVariableStatement(st)) {
        for (const d of st.declarationList.declarations)
          if (ts.isIdentifier(d.name) && (isExported(st) || dflt.get(f) === d.name.text))
            add(d.name.text, d);
      } else if (ts.isExportAssignment(st) && !st.isExportEquals) {
        const m = st.expression.getText().match(/^(?:React\.)?(?:memo\()?([A-Za-z_]\w*)/);
        if (m) dflt.set(f, m[1]);
      } else if (ts.isImportDeclaration(st) && ts.isStringLiteral(st.moduleSpecifier)) {
        const to = resolveImport(f, st.moduleSpecifier.text, set);
        const c = st.importClause;
        if (!to || !c || c.isTypeOnly) continue;
        if (c.name) uses.push({ file: f, line: line(st), to, name: 'default' });
        if (c.namedBindings && ts.isNamedImports(c.namedBindings))
          for (const el of c.namedBindings.elements)
            if (!el.isTypeOnly)
              uses.push({ file: f, line: line(st), to, name: (el.propertyName || el.name).text });
      } else if (
        ts.isExportDeclaration(st) &&
        st.moduleSpecifier &&
        ts.isStringLiteral(st.moduleSpecifier) &&
        st.exportClause &&
        ts.isNamedExports(st.exportClause)
      ) {
        const to = resolveImport(f, st.moduleSpecifier.text, set);
        if (to)
          for (const el of st.exportClause.elements)
            uses.push({ file: f, line: line(st), to, name: (el.propertyName || el.name).text });
      }
    }
    // A default export declared above its `export default X` line.
    const d = dflt.get(f);
    if (d && !byId.has(`${f}#${d}`))
      for (const st of src.statements)
        if (ts.isVariableStatement(st))
          for (const v of st.declarationList.declarations)
            if (ts.isIdentifier(v.name) && v.name.text === d) add(d, v);
  }
  for (const u of uses) {
    const name = u.name === 'default' ? dflt.get(u.to) : u.name;
    const p = name && byId.get(`${u.to}#${name}`);
    if (p && !p.usedBy.some((x) => x.file === u.file))
      p.usedBy.push({ file: u.file, line: u.line });
  }
  return [...byId.values()];
}

const MINUTE = 60_000;
let listed: { at: number; files: string[]; sizes: Source['sizes'] } | null = null;
/** The repo's files with their sizes and lines: read from disk, kept a minute. */
function listing() {
  if (listed && Date.now() - listed.at < MINUTE) return listed;
  const files = listFiles().sort();
  const sizes = Object.fromEntries(files.map((f) => [f, measure(f)]));
  listed = { at: Date.now(), files, sizes };
  return listed;
}

let parsed: { at: number; parts: Part[] } | null = null;
/** What the client's code exports, with who uses each: parsed on demand, kept a minute. */
export function sourceParts(): Part[] {
  if (parsed && Date.now() - parsed.at < MINUTE) return parsed.parts;
  parsed = { at: Date.now(), parts: parts(listing().files) };
  return parsed.parts;
}

/** The numbers of the repository: every file with its size and lines. */
export function sourceStats(): Pick<Source, 'files' | 'sizes'> {
  const { files, sizes } = listing();
  return { files, sizes };
}

/** One entry of a folder: a sub-folder (with how many files it holds) or a file. */
export interface DirEntry {
  name: string;
  /** The repo path; a folder's ends with "/". */
  path: string;
  folder: boolean;
  files: number;
  bytes: number;
}

/** What a folder holds, folders first, each by name. The root is "". */
export function sourceDir(dir: string): DirEntry[] {
  const { files, sizes } = listing();
  const folders = new Map<string, DirEntry>();
  const own: DirEntry[] = [];
  for (const f of files) {
    if (!f.startsWith(dir)) continue;
    const rest = f.slice(dir.length);
    const cut = rest.indexOf('/');
    const bytes = sizes[f]?.[0] || 0;
    if (cut < 0) {
      own.push({ name: rest, path: f, folder: false, files: 0, bytes });
      continue;
    }
    const name = rest.slice(0, cut);
    const entry = folders.get(name) || {
      name,
      path: dir + name + '/',
      folder: true,
      files: 0,
      bytes: 0,
    };
    entry.files += 1;
    entry.bytes += bytes;
    folders.set(name, entry);
  }
  const byName = (x: DirEntry, y: DirEntry) => x.name.localeCompare(y.name);
  return [...[...folders.values()].sort(byName), ...own.sort(byName)];
}

/** Files whose name starts with the words first, then those whose path holds them. */
export function sourceFind(q: string, limit = 15): string[] {
  const t = q.trim().toLowerCase();
  if (!t) return [];
  const { files } = listing();
  const name = (f: string) => f.slice(f.lastIndexOf('/') + 1).toLowerCase();
  const starts = files.filter((f) => name(f).startsWith(t));
  const rest = files.filter((f) => !name(f).startsWith(t) && f.toLowerCase().includes(t));
  return [...starts, ...rest].slice(0, limit);
}

/** One file's text, only if it is one of the listed files. */
export function sourceFile(file: string): { file: string; text: string } | null {
  if (!listing().files.includes(file)) return null;
  const full = path.join(REPO, file);
  try {
    if (fs.statSync(full).size > 1_000_000) return { file, text: '(too big to show)' };
    const text = fs.readFileSync(full, 'utf8');
    return { file, text: text.includes('\u0000') ? '(binary file)' : text.replace(/\r\n/g, '\n') };
  } catch {
    return null;
  }
}
