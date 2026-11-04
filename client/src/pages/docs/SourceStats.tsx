import React from 'react';
import styled from 'styled-components';
import { Card } from '../../ui/components/primitives';
import { Figure, Figures } from '../../ui/master_detail/detail';
import { Table, TableWrap } from '../../ui/master_detail/Table';

// The numbers of the source code, for the Files and Components tabs of Source code: how many files,
// how big, how many lines, where the code is, of which kind, the biggest files; and for the
// components: how many of each kind, the most used, the unused.

export type Sizes = Record<string, [bytes: number, lines: number]>;

interface Part {
  id: string;
  name: string;
  kind: 'component' | 'hook' | 'value';
  file: string;
  usedBy: { file: string }[];
}

export const kb = (n: number) =>
  n < 1024
    ? `${n} B`
    : n < 1024 * 1024
      ? `${(n / 1024).toFixed(1)} kB`
      : `${(n / 1048576).toFixed(2)} MB`;
const num = (n: number) => n.toLocaleString();

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 14px;
  margin-top: 14px;
  h3 {
    margin: 0 0 8px;
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    opacity: 0.7;
  }
  td.n {
    text-align: right;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  td.name {
    font-family: var(--font-mono, monospace);
    font-size: 0.78rem;
    word-break: break-all;
  }
`;

const Share = styled.i<{ $w: number }>`
  display: inline-block;
  height: 6px;
  width: ${({ $w }) => Math.max(2, Math.round($w * 80))}px;
  border-radius: 3px;
  background: rgb(var(--c-primary-rgb));
  opacity: 0.8;
`;

/** Where a file belongs: a top-level folder, or a feature folder inside client/src or server/src. */
function areaOf(file: string) {
  const p = file.split('/');
  if (p[1] === 'src' && p[2] === 'features' && p.length > 4) return p.slice(0, 4).join('/');
  if ((p[0] === 'client' || p[0] === 'server') && p[1] === 'src' && p.length > 3)
    return `${p[0]}/src/${p[2]}`;
  if ((p[0] === 'client' || p[0] === 'server') && p[1] === 'src') return `${p[0]}/src (root)`;
  return p.length > 1 ? p[0] : '(root)';
}

const kindOf = (file: string) => {
  const name = file.split('/').pop() || '';
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(dot) : name;
};

type Row = { key: string; files: number; lines: number; bytes: number };
function groupBy(files: string[], sizes: Sizes, keyOf: (f: string) => string): Row[] {
  const rows = new Map<string, Row>();
  for (const f of files) {
    const k = keyOf(f);
    const r = rows.get(k) || { key: k, files: 0, lines: 0, bytes: 0 };
    const [bytes, lines] = sizes[f] || [0, 0];
    r.files += 1;
    r.lines += lines;
    r.bytes += bytes;
    rows.set(k, r);
  }
  return [...rows.values()].sort((a, b) => b.lines - a.lines || b.bytes - a.bytes);
}

const RowsTable: React.FC<{ title: string; head: string; rows: Row[]; total: number }> = ({
  title,
  head,
  rows,
  total,
}) => (
  <div>
    <h3>{title}</h3>
    <TableWrap>
      <Table>
        <thead>
          <tr>
            <th>{head}</th>
            <th>Files</th>
            <th>Lines</th>
            <th>Size</th>
            <th>Share of lines</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key}>
              <td className="name">{r.key}</td>
              <td className="n">{num(r.files)}</td>
              <td className="n">{num(r.lines)}</td>
              <td className="n">{kb(r.bytes)}</td>
              <td>
                <Share $w={total ? r.lines / total : 0} />{' '}
                {total ? `${Math.round((r.lines / total) * 100)}%` : ''}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </TableWrap>
  </div>
);

/** Files tab: the repository in numbers. */
export const FilesStats: React.FC<{ files: string[]; sizes: Sizes }> = ({ files, sizes }) => {
  const size = (f: string) => sizes[f] || [0, 0];
  const bytes = files.reduce((a, f) => a + size(f)[0], 0);
  const lines = files.reduce((a, f) => a + size(f)[1], 0);
  const code = files.filter((f) => /\.(ts|tsx)$/.test(f));
  const codeLines = code.reduce((a, f) => a + size(f)[1], 0);
  const docs = files.filter((f) => f.endsWith('.md'));
  const biggest = [...files].sort((a, b) => size(b)[1] - size(a)[1]).slice(0, 12);
  return (
    <Card>
      <Figures style={{ marginBottom: 0 }}>
        <Figure $c="info" title="files in the repository">
          <b>{num(files.length)}</b>
          <span>Files</span>
        </Figure>
        <Figure $c="pink" title="size of every file">
          <b>{kb(bytes)}</b>
          <span>Size</span>
        </Figure>
        <Figure $c="ok" title="lines in every text file">
          <b>{num(lines)}</b>
          <span>Lines</span>
        </Figure>
        <Figure $c="warn" title={`${num(codeLines)} lines of TypeScript`}>
          <b>{num(code.length)}</b>
          <span>Code files</span>
        </Figure>
        <Figure $c="primary" title="Markdown documents">
          <b>{num(docs.length)}</b>
          <span>Docs</span>
        </Figure>
        <Figure $c="info" title="average lines in a code file">
          <b>{code.length ? Math.round(codeLines / code.length) : 0}</b>
          <span>Lines per code file</span>
        </Figure>
      </Figures>
      <Grid>
        <RowsTable
          title="Where the code is"
          head="Folder"
          rows={groupBy(files, sizes, areaOf)}
          total={lines}
        />
        <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
          <RowsTable
            title="By kind of file"
            head="Kind"
            rows={groupBy(files, sizes, kindOf)}
            total={lines}
          />
          <div>
            <h3>Biggest files</h3>
            <TableWrap>
              <Table>
                <thead>
                  <tr>
                    <th>File</th>
                    <th>Lines</th>
                    <th>Size</th>
                  </tr>
                </thead>
                <tbody>
                  {biggest.map((f) => (
                    <tr key={f}>
                      <td className="name">{f}</td>
                      <td className="n">{num(size(f)[1])}</td>
                      <td className="n">{kb(size(f)[0])}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </TableWrap>
          </div>
        </div>
      </Grid>
    </Card>
  );
};

/** Components tab: what the client's code exports, and how much each is used. */
export const PartsStats: React.FC<{ parts: Part[] }> = ({ parts }) => {
  const of = (k: Part['kind']) => parts.filter((p) => p.kind === k).length;
  const unused = parts.filter((p) => p.usedBy.length === 0);
  const most = [...parts].sort((a, b) => b.usedBy.length - a.usedBy.length).slice(0, 12);
  const files = new Set(parts.map((p) => p.file)).size;
  return (
    <Card>
      <Figures style={{ marginBottom: 0 }}>
        <Figure $c="info" title="React components exported">
          <b>{of('component')}</b>
          <span>Components</span>
        </Figure>
        <Figure $c="ok" title="hooks exported">
          <b>{of('hook')}</b>
          <span>Hooks</span>
        </Figure>
        <Figure $c="pink" title="other exported values and helpers">
          <b>{of('value')}</b>
          <span>Helpers</span>
        </Figure>
        <Figure $c="primary" title="files that export them">
          <b>{files}</b>
          <span>Files</span>
        </Figure>
        <Figure $c="warn" title="exported, and used by no other file">
          <b>{unused.length}</b>
          <span>Unused</span>
        </Figure>
      </Figures>
      <Grid>
        <div>
          <h3>Most used</h3>
          <TableWrap>
            <Table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Kind</th>
                  <th>Used by</th>
                </tr>
              </thead>
              <tbody>
                {most.map((p) => (
                  <tr key={p.id}>
                    <td className="name">{p.name}</td>
                    <td>{p.kind}</td>
                    <td className="n">{p.usedBy.length} files</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </TableWrap>
        </div>
        <div>
          <h3>Unused</h3>
          <TableWrap>
            <Table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>File</th>
                </tr>
              </thead>
              <tbody>
                {unused.map((p) => (
                  <tr key={p.id}>
                    <td className="name">{p.name}</td>
                    <td className="name">{p.file}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </TableWrap>
        </div>
      </Grid>
    </Card>
  );
};
