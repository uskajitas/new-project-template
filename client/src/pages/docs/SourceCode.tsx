import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import styled from 'styled-components';
import { api } from '../../api';
import { Card, ErrorLine, PageTitle, errMsg } from '../../ui/components/primitives';
import { Input } from '../../ui/components/field';
import { Tabs } from '../../ui/master_detail/Tabs';
import { branchesOf, TreeView, type LoadBranch, type TreeNode } from '../../ui/code/TreeView';
import { highlightLines } from '../../ui/code/highlight';
import { Stack } from '../../ui/master_detail/detail';
import { useApi } from '../../ui/data/useApi';
import { FilesStats, PartsStats, type Sizes } from './SourceStats';

interface Part {
  id: string;
  name: string;
  kind: 'component' | 'hook' | 'value';
  file: string;
  line: number;
  usedBy: { file: string; line: number }[];
}
/** A node of a tree at hand: it gives its children. */
type Node = TreeNode & { kids(): Node[] };
interface Hit {
  key: string;
  label: string;
  sub: string;
  path: string[];
}

const Search = styled.div`
  position: relative;
  margin-bottom: 12px;
  max-width: 560px;
  ul {
    position: absolute;
    z-index: 20;
    left: 0;
    right: 0;
    top: calc(100% + 4px);
    margin: 0;
    padding: 4px;
    list-style: none;
    border-radius: 10px;
    background: #141a2b;
    box-shadow:
      0 10px 30px rgba(0, 0, 0, 0.5),
      inset 0 0 0 1px rgba(255, 255, 255, 0.12);
    max-height: 60vh;
    overflow: auto;
  }
  li {
    display: flex;
    gap: 8px;
    align-items: baseline;
    padding: 6px 10px;
    border-radius: 7px;
    cursor: pointer;
    font-size: 0.84rem;
  }
  li.on,
  li:hover {
    background: rgba(var(--c-primary-rgb), 0.22);
  }
  li b {
    color: #fff;
    font-weight: 600;
    white-space: nowrap;
  }
  li span {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    opacity: 0.5;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

const Layout = styled.div<{ $treeWidth: number }>`
  display: grid;
  grid-template-columns: minmax(220px, min(${({ $treeWidth }) => $treeWidth}px, 65%)) 14px minmax(
      0,
      1fr
    );
  align-items: start;
  > .tree {
    max-height: calc(100vh - 190px);
    overflow: auto;
  }
  @media (max-width: 1000px) {
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
    > .tree {
      max-height: 45vh;
    }
  }
`;
const Splitter = styled.div`
  align-self: stretch;
  min-height: 180px;
  cursor: col-resize;
  touch-action: none;
  position: relative;
  &::before {
    content: '';
    position: absolute;
    top: 0;
    bottom: 0;
    left: 6px;
    width: 2px;
    border-radius: 2px;
    background: var(--g-widget-border);
  }
  &:hover::before,
  &:focus-visible::before,
  &[data-dragging='true']::before {
    background: rgb(var(--c-primary-rgb));
  }
  &:focus-visible {
    outline: 2px solid rgb(var(--c-primary-rgb));
    outline-offset: -2px;
  }
  @media (max-width: 1000px) {
    display: none;
  }
`;
const TREE_WIDTH_KEY = 'source-code:tree-width';
const readTreeWidth = () => {
  try {
    const saved = Number(window.localStorage.getItem(TREE_WIDTH_KEY));
    return saved >= 220 && saved <= 1200 ? saved : 380;
  } catch {
    return 380;
  }
};
const Code = styled.div`
  border-radius: 10px;
  background: rgba(0, 0, 0, 0.3);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.08);
  overflow: hidden;
  min-width: 0;
  .f {
    font-family: var(--font-mono);
    font-size: 0.74rem;
    font-weight: 700;
    color: #fff;
    padding: 8px 12px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    display: flex;
    gap: 10px;
  }
  .f span {
    color: rgba(230, 235, 255, 0.5);
    font-weight: 400;
  }
  .body {
    max-height: calc(100vh - 230px);
    overflow: auto;
    font-family: var(--font-mono);
    font-size: 0.76rem;
    line-height: 1.5;
    padding: 6px 0;
  }
  .l {
    display: flex;
    white-space: pre;
  }
  .l.on {
    background: rgba(var(--c-primary-rgb), 0.22);
  }
  .n {
    flex: none;
    width: 4.2em;
    padding-right: 12px;
    text-align: right;
    color: rgba(230, 235, 255, 0.3);
    user-select: none;
  }
  .t {
    padding-right: 16px;
    color: #d4d4d4;
  }
  .hljs-keyword,
  .hljs-built_in,
  .hljs-literal,
  .hljs-tag,
  .hljs-name {
    color: #569cd6;
  }
  .hljs-string,
  .hljs-regexp {
    color: #ce9178;
  }
  .hljs-number {
    color: #b5cea8;
  }
  .hljs-comment {
    color: #6a9955;
    font-style: italic;
  }
  .hljs-title,
  .hljs-title.function_ {
    color: #dcdcaa;
  }
  .hljs-title.class_,
  .hljs-type {
    color: #4ec9b0;
  }
  .hljs-attr,
  .hljs-variable,
  .hljs-params,
  .hljs-property {
    color: #9cdcfe;
  }
  .hljs-attribute,
  .hljs-selector-class,
  .hljs-selector-tag {
    color: #d7ba7d;
  }
  .hljs-meta,
  .hljs-subst {
    color: #c586c0;
  }
  .hljs-section,
  .hljs-bullet {
    color: #569cd6;
    font-weight: 700;
  }
  @media (max-width: 1000px) {
    .body {
      max-height: none;
    }
  }
`;
const files = new Map<string, Promise<string>>();
const load = (file: string) => {
  if (!files.has(file))
    files.set(
      file,
      api
        .get<{ text: string }>(`/api/source/file?path=${encodeURIComponent(file)}`)
        .then((r) => r.text)
        .catch((e) => {
          files.delete(file);
          throw e;
        }),
    );
  return files.get(file)!;
};

/** The file's lines, the given one marked and scrolled to. */
const CodeView: React.FC<{ file: string; line?: number }> = ({ file, line }) => {
  const [text, setText] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setText(null);
    setErr('');
    load(file)
      .then(setText)
      .catch((e) => setErr(errMsg(e)));
  }, [file]);
  useEffect(() => {
    const b = body.current;
    if (!b || text === null) return;
    const el = line ? b.querySelector<HTMLElement>(`[data-n="${line}"]`) : null;
    b.scrollTop = el ? Math.max(0, el.offsetTop - b.clientHeight / 3) : 0;
  }, [text, line]);
  const lines = useMemo(() => (text === null ? [] : highlightLines(file, text)), [file, text]);
  return (
    <Code>
      <div className="f">
        {file}
        {text !== null && <span>{lines.length} lines</span>}
      </div>
      {err && <ErrorLine>{err}</ErrorLine>}
      {text === null && !err && <p style={{ opacity: 0.6, padding: '0 12px' }}>Loading…</p>}
      <div className="body" ref={body}>
        {lines.map((l, i) => (
          <div key={i} data-n={i + 1} className={`l${line === i + 1 ? ' on' : ''}`}>
            <span className="n">{i + 1}</span>
            <span className="t" dangerouslySetInnerHTML={{ __html: l || ' ' }} />
          </div>
        ))}
      </div>
    </Code>
  );
};

const kb = (n: number) => (n < 1024 ? `${n} B` : `${(n / 1024).toFixed(1)} kB`);

const KIND_ICON = { component: 'x.tsx', hook: 'x.ts', value: 'x.ts' };
const short = (f: string) => f.replace(/^client\/src\//, '');

/** What the client exports, by folder and file, each with the files that use it. Keys: folders end in /, a file is its path, a part is file#name, a use is file#name>user. */
function partsTree(list: Part[]): { roots: Node[]; hits: Hit[] } {
  type Dir = { dirs: Map<string, Dir>; files: Map<string, Part[]> };
  const top: Dir = { dirs: new Map(), files: new Map() };
  for (const x of list) {
    const parts = short(x.file).split('/');
    let d = top;
    for (const q of parts.slice(0, -1)) {
      if (!d.dirs.has(q)) d.dirs.set(q, { dirs: new Map(), files: new Map() });
      d = d.dirs.get(q)!;
    }
    if (!d.files.has(x.file)) d.files.set(x.file, []);
    d.files.get(x.file)!.push(x);
  }
  const count = (d: Dir): number =>
    [...d.files.values()].reduce((a, l) => a + l.length, 0) +
    [...d.dirs.values()].reduce((a, x) => a + count(x), 0);
  const uses = (n: number) => (n ? `used in ${n}` : 'not used elsewhere');
  const part = (x: Part): Node => ({
    key: x.id,
    label: x.name,
    icon: 'file',
    iconFor: KIND_ICON[x.kind],
    tip: `${x.kind} · ${short(x.file)}:${x.line}`,
    val: uses(x.usedBy.length),
    count: x.usedBy.length,
    kids: () =>
      x.usedBy.map((u) => ({
        key: `${x.id}>${u.file}`,
        label: u.file.split('/').pop()!,
        icon: 'file',
        tip: `${u.file}:${u.line}`,
        val: short(u.file).split('/').slice(0, -1).join('/'),
        count: 0,
        kids: () => [],
      })),
  });
  const nodes = (d: Dir, at: string): Node[] => [
    ...[...d.dirs.entries()]
      .sort(([x], [y]) => x.localeCompare(y))
      .map(([name, x]) => ({
        key: `${at}${name}/`,
        label: name,
        icon: 'folder' as const,
        count: count(x),
        kids: () => nodes(x, `${at}${name}/`),
      })),
    ...[...d.files.entries()]
      .sort(([x], [y]) => x.localeCompare(y))
      .map(([file, list]) => ({
        key: file,
        label: file.split('/').pop()!,
        icon: 'file' as const,
        tip: short(file),
        count: list.length,
        kids: () => list.sort((x, y) => x.line - y.line).map(part),
      })),
  ];
  const hits = list.map((x) => {
    const dirs = short(x.file).split('/').slice(0, -1);
    return {
      key: x.id,
      label: x.name,
      sub: `${short(x.file)} · ${uses(x.usedBy.length)}`,
      path: [...dirs.map((_, i) => dirs.slice(0, i + 1).join('/') + '/'), x.file],
    };
  });
  return { roots: nodes(top, ''), hits };
}

/** Finds in what is at hand: names starting with the words first, then the rest that hold them. */
const findIn =
  (hits: Hit[]) =>
  async (q: string): Promise<Hit[]> => {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    const starts = hits.filter((h) => h.label.toLowerCase().startsWith(t));
    const rest = hits.filter(
      (h) => !h.label.toLowerCase().startsWith(t) && h.sub.toLowerCase().includes(t),
    );
    return [...starts, ...rest].slice(0, 15);
  };

/** The folders above a path, each a key ending in "/". */
const foldersOf = (file: string) => {
  const parts = file.split('/');
  return parts.slice(0, -1).map((_, i) => parts.slice(0, i + 1).join('/') + '/');
};

/** The keys above a node in a tree at hand. */
function ancestorsIn(roots: Node[], key: string): string[] {
  const walk = (nodes: Node[], above: string[]): string[] | null => {
    for (const n of nodes) {
      if (n.key === key) return above;
      const found = n.count ? walk(n.kids(), [...above, n.key]) : null;
      if (found) return found;
    }
    return null;
  };
  return walk(roots, []) || [];
}

const Find: React.FC<{
  search(q: string): Promise<Hit[]>;
  placeholder: string;
  onPick(h: Hit): void;
}> = ({ search, placeholder, onPick }) => {
  const [q, setQ] = useState('');
  const [at, setAt] = useState(0);
  const [show, setShow] = useState(false);
  const [list, setList] = useState<Hit[]>([]);
  useEffect(() => {
    let alive = true;
    const t = setTimeout(
      () =>
        search(q)
          .then((l) => alive && setList(l))
          .catch(() => {}),
      120,
    );
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [q, search]);
  const choose = (h: Hit) => {
    onPick(h);
    setQ(h.label);
    setShow(false);
  };
  return (
    <Search>
      <Input
        value={q}
        placeholder={placeholder}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
          setQ(e.target.value);
          setAt(0);
          setShow(true);
        }}
        onFocus={() => setShow(true)}
        onBlur={() => setTimeout(() => setShow(false), 150)}
        onKeyDown={(e: React.KeyboardEvent) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setAt((a) => Math.min(a + 1, list.length - 1));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setAt((a) => Math.max(a - 1, 0));
          } else if (e.key === 'Enter' && list[at]) choose(list[at]);
          else if (e.key === 'Escape') setShow(false);
        }}
      />
      {show && list.length > 0 && (
        <ul>
          {list.map((h, i) => (
            <li key={h.key} className={i === at ? 'on' : ''} onMouseDown={() => choose(h)}>
              <b>{h.label}</b>
              <span>{h.sub}</span>
            </li>
          ))}
        </ul>
      )}
    </Search>
  );
};

/** A tree and the file picked in it. The picked row is in the address (?at=), so coming back or
 * refreshing opens the tree where it was. */
const Browser: React.FC<{
  id: string;
  load: LoadBranch;
  search(q: string): Promise<Hit[]>;
  /** The branches above a key, opened to show it. */
  above(key: string): string[];
  placeholder: string;
  at(key: string): { file: string; line?: number } | null;
}> = ({ id, load, search, above, placeholder, at }) => {
  const [params, setParams] = useSearchParams();
  const sel = params.get('at');
  const pick = (key: string) =>
    setParams(
      (p) => {
        const n = new URLSearchParams(p);
        n.set('at', key);
        return n;
      },
      { replace: true },
    );
  const [open, setOpen] = useState<Set<string>>(() => new Set(sel ? above(sel) : []));
  const show = sel ? at(sel) : null;
  const box = useRef<HTMLDivElement>(null);
  const layout = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const [treeWidth, setTreeWidth] = useState(readTreeWidth);
  const [isDragging, setIsDragging] = useState(false);
  const resizeTree = (clientX: number) => {
    const bounds = layout.current?.getBoundingClientRect();
    if (!bounds) return;
    setTreeWidth(Math.round(Math.max(220, Math.min(clientX - bounds.left, bounds.width * 0.65))));
  };
  useEffect(() => {
    try {
      window.localStorage.setItem(TREE_WIDTH_KEY, String(treeWidth));
    } catch {
      // The splitter still works when browser storage is unavailable.
    }
  }, [treeWidth]);
  const toggle = (k: string) =>
    setOpen((o) => {
      const n = new Set(o);
      if (n.has(k)) n.delete(k);
      else n.add(k);
      return n;
    });
  const [placed, setPlaced] = useState<string | null>(null);
  useEffect(() => {
    if (!sel || placed === sel) return;
    const b = box.current;
    const el = b?.querySelector<HTMLElement>(`[data-key="${CSS.escape(sel)}"]`);
    if (!b || !el) return;
    const r = el.getBoundingClientRect(),
      br = b.getBoundingClientRect();
    if (r.top < br.top || r.bottom > br.bottom) b.scrollTop += r.top - br.top - b.clientHeight / 3;
    setPlaced(sel);
  });
  return (
    <Card key={id}>
      <Find
        search={search}
        placeholder={placeholder}
        onPick={(h) => {
          setOpen((o) => new Set([...o, ...h.path]));
          setPlaced(null);
          pick(h.key);
        }}
      />
      <Layout ref={layout} $treeWidth={treeWidth}>
        <div className="tree" ref={box}>
          <TreeView load={load} open={open} toggle={toggle} sel={sel} pick={pick} />
        </div>
        <Splitter
          role="separator"
          aria-label="Resize file list and code content"
          aria-orientation="vertical"
          aria-valuenow={treeWidth}
          aria-valuemin={220}
          aria-valuemax={Math.round((layout.current?.clientWidth || 1000) * 0.65)}
          tabIndex={0}
          data-dragging={isDragging}
          data-tip="Drag to resize · arrow keys to adjust"
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            event.preventDefault();
            dragging.current = true;
            setIsDragging(true);
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            if (dragging.current) resizeTree(event.clientX);
          }}
          onPointerUp={(event) => {
            dragging.current = false;
            setIsDragging(false);
            event.currentTarget.releasePointerCapture(event.pointerId);
          }}
          onPointerCancel={() => {
            dragging.current = false;
            setIsDragging(false);
          }}
          onLostPointerCapture={() => {
            dragging.current = false;
            setIsDragging(false);
          }}
          onKeyDown={(event) => {
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
            event.preventDefault();
            const max = (layout.current?.clientWidth || 1000) * 0.65;
            setTreeWidth((width) =>
              Math.round(
                Math.max(220, Math.min(max, width + (event.key === 'ArrowRight' ? 20 : -20))),
              ),
            );
          }}
        />
        {show ? (
          <CodeView file={show.file} line={show.line} />
        ) : (
          <Code>
            <div className="f">
              <span>Pick a file</span>
            </div>
          </Code>
        )}
      </Layout>
    </Card>
  );
};

/** The repository's folders, a folder at a time from the server. */
const loadFolder: LoadBranch = (key) =>
  api
    .get<
      { name: string; path: string; folder: boolean; files: number; bytes: number }[]
    >(`/api/source/dir?path=${encodeURIComponent(key)}`)
    .then((list) =>
      list.map((e) => ({
        key: e.path,
        label: e.name,
        icon: e.folder ? ('folder' as const) : ('file' as const),
        val: kb(e.bytes),
        count: e.files,
      })),
    );

const findFile = (q: string): Promise<Hit[]> =>
  q.trim()
    ? api
        .get<string[]>(`/api/source/find?q=${encodeURIComponent(q)}`)
        .then((files) =>
          files.map((f) => ({ key: f, label: f.split('/').pop()!, sub: f, path: foldersOf(f) })),
        )
    : Promise.resolve([]);

const FilesTab: React.FC = () => (
  <Browser
    id="files"
    load={loadFolder}
    search={findFile}
    above={foldersOf}
    placeholder="Find a file"
    at={(k) => (k.endsWith('/') ? null : { file: k })}
  />
);

const ComponentsTab: React.FC = () => {
  const { data: parts, error } = useApi<Part[]>('/api/source/parts');
  const tree = useMemo(() => {
    if (!parts) return null;
    const t = partsTree(parts);
    return { ...t, load: branchesOf(t.roots), search: findIn(t.hits) };
  }, [parts]);
  const byId = useMemo(() => new Map((parts || []).map((x) => [x.id, x])), [parts]);
  if (error) return <ErrorLine>{error}</ErrorLine>;
  if (!tree) return <p style={{ opacity: 0.6 }}>Loading…</p>;
  const at = (k: string) => {
    const [id, user] = k.split('>');
    const x = byId.get(id);
    if (x && user) {
      const u = x.usedBy.find((v) => v.file === user);
      return u ? { file: u.file, line: u.line } : null;
    }
    if (x) return { file: x.file, line: x.line };
    return k.endsWith('/') ? null : { file: k };
  };
  return (
    <Browser
      id="components"
      load={tree.load}
      search={tree.search}
      above={(k) => ancestorsIn(tree.roots, k)}
      placeholder="Find a component, hook or helper"
      at={at}
    />
  );
};

const StatsTab: React.FC = () => {
  const { data: s, error } = useApi<{ files: string[]; sizes: Sizes }>('/api/source/stats');
  const { data: parts, error: partsError } = useApi<Part[]>('/api/source/parts');
  return (
    <Stack>
      {(error || partsError) && <ErrorLine>{error || partsError}</ErrorLine>}
      {s ? (
        <FilesStats files={s.files} sizes={s.sizes} />
      ) : (
        <p style={{ opacity: 0.6 }}>Loading…</p>
      )}
      {parts && <PartsStats parts={parts} />}
    </Stack>
  );
};

const TABS = [
  { id: 'files', label: 'Files', Tab: FilesTab },
  { id: 'components', label: 'Components', Tab: ComponentsTab },
  { id: 'stats', label: 'Stats', Tab: StatsTab },
];

export default function SourceCode() {
  const { tab = 'files' } = useParams<{ tab: string }>();
  const go = useNavigate();
  const on = TABS.find((t) => t.id === tab) || TABS[0];
  return (
    <>
      <PageTitle>Source code</PageTitle>
      <Tabs>
        {TABS.map((t) => (
          <button
            key={t.id}
            className={t === on ? 'on' : ''}
            onClick={() => go(t.id === 'files' ? '/source-code' : `/source-code/${t.id}`)}
          >
            {t.label}
          </button>
        ))}
      </Tabs>
      <on.Tab key={on.id} />
    </>
  );
}
