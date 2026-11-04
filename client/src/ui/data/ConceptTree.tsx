import React, { useMemo, useState } from 'react';
import styled from 'styled-components';
import { ICONS } from '@skin/icons/icons';

// A conceptual map as a tree that opens and closes. Each strategy that broke the problem down is a
// column: a dot shows it found that part. Picking a strategy dims the parts it did not find.

export interface ConceptNode {
  name: string;
  description?: string;
  strategies?: string[];
  children?: ConceptNode[];
}

const COLOURS = [
  '#60a5fa',
  '#34d399',
  '#f472b6',
  '#fbbf24',
  '#a78bfa',
  '#f87171',
  '#22d3ee',
  '#a3e635',
];

interface Row {
  path: string;
  depth: number;
  node: ConceptNode;
}

/** Every strategy in the map, in the order they first appear, with how many parts each found. */
function strategiesOf(root: ConceptNode) {
  const n = new Map<string, number>();
  const walk = (x: ConceptNode, top: boolean) => {
    if (!top) for (const s of x.strategies || []) n.set(s, (n.get(s) || 0) + 1);
    for (const s of x.strategies || []) if (!n.has(s)) n.set(s, 0);
    (x.children || []).forEach((k) => walk(k, false));
  };
  walk(root, true);
  return [...n.entries()].map(([name, parts]) => ({ name, parts }));
}

const branches = (x: ConceptNode, path = '0'): string[] =>
  x.children?.length ? [path, ...x.children.flatMap((k, i) => branches(k, `${path}.${i}`))] : [];

export const ConceptTree: React.FC<{ tree: ConceptNode }> = ({ tree }) => {
  const strategies = useMemo(() => strategiesOf(tree), [tree]);
  const all = useMemo(() => branches(tree), [tree]);
  const [open, setOpen] = useState(() => new Set(all.filter((p) => p.split('.').length <= 2)));
  const [focus, setFocus] = useState<string | null>(null);
  const rows: Row[] = [];
  const walk = (node: ConceptNode, path: string, depth: number) => {
    rows.push({ path, depth, node });
    if (open.has(path)) node.children?.forEach((k, i) => walk(k, `${path}.${i}`, depth + 1));
  };
  walk(tree, '0', 0);
  const toggle = (p: string) =>
    setOpen((o) => {
      const n = new Set(o);
      if (n.has(p)) n.delete(p);
      else n.add(p);
      return n;
    });
  const cols = `minmax(0, 1fr) repeat(${strategies.length}, 96px)`;
  return (
    <Box>
      <Bar>
        <Btn title="Open all" onClick={() => setOpen(new Set(all))}>
          {ICONS['chevron.down']}
        </Btn>
        <Btn title="Close all" onClick={() => setOpen(new Set(['0']))}>
          {ICONS['chevron.up']}
        </Btn>
      </Bar>
      <Grid style={{ gridTemplateColumns: cols }}>
        <Head>Part</Head>
        {strategies.map((s, i) => (
          <Head
            key={s.name}
            className={`strategy${focus === s.name ? ' on' : ''}`}
            style={{ color: COLOURS[i % COLOURS.length] }}
            title={`${s.name}: found ${s.parts} parts`}
            onClick={() => setFocus(focus === s.name ? null : s.name)}
          >
            <span className="name">{s.name}</span>
            <span className="n">{s.parts}</span>
          </Head>
        ))}
        {rows.map(({ path, depth, node }) => {
          const found = new Set(node.strategies || []);
          const dim = focus && depth > 0 && !found.has(focus);
          const kids = !!node.children?.length;
          return (
            <React.Fragment key={path}>
              <Part
                className={dim ? 'dim' : ''}
                style={{ paddingLeft: depth * 18 }}
                onClick={() => kids && toggle(path)}
              >
                <span className={`chev${kids ? '' : ' leaf'}`}>
                  {kids && ICONS[open.has(path) ? 'chevron.down' : 'chevron.right']}
                </span>
                <span className={depth === 0 ? 'name root' : 'name'}>{node.name}</span>
                {node.description && (
                  <span className="desc" title={node.description}>
                    {node.description}
                  </span>
                )}
              </Part>
              {strategies.map((s, i) => (
                <Dot key={s.name} className={dim ? 'dim' : ''}>
                  {depth > 0 && found.has(s.name) && (
                    <i style={{ background: COLOURS[i % COLOURS.length] }} title={s.name} />
                  )}
                </Dot>
              ))}
            </React.Fragment>
          );
        })}
      </Grid>
    </Box>
  );
};

const Box = styled.div`
  position: relative;
`;
const Bar = styled.div`
  position: absolute;
  top: -34px;
  right: 0;
  display: flex;
  gap: 4px;
`;
const Btn = styled.button`
  all: unset;
  cursor: pointer;
  width: 24px;
  height: 24px;
  display: grid;
  place-items: center;
  border-radius: 6px;
  color: rgba(230, 235, 255, 0.7);
  svg {
    width: 14px;
    height: 14px;
  }
  &:hover {
    background: rgba(255, 255, 255, 0.08);
    color: #fff;
  }
`;
const Grid = styled.div`
  display: grid;
  align-items: center;
  font-size: 0.88rem;
`;
const Head = styled.div`
  position: sticky;
  top: 0;
  z-index: 1;
  padding: 6px 4px;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: rgba(165, 180, 252, 0.85);
  background: rgba(15, 17, 26, 0.96);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  &.strategy {
    cursor: pointer;
    text-transform: none;
    letter-spacing: 0;
    font-size: 0.78rem;
    text-align: center;
    display: grid;
    border-radius: 6px 6px 0 0;
    .name {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .n {
      font-weight: 600;
      opacity: 0.6;
    }
    &:hover,
    &.on {
      background: rgba(255, 255, 255, 0.08);
    }
  }
`;
const Part = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  height: 30px;
  cursor: default;
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
  .chev {
    flex: none;
    width: 16px;
    height: 16px;
    cursor: pointer;
    color: rgba(230, 235, 255, 0.6);
    svg {
      width: 14px;
      height: 14px;
    }
  }
  .name {
    flex: none;
    font-weight: 600;
  }
  .root {
    font-weight: 800;
  }
  .desc {
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    font-size: 0.8rem;
    color: rgba(230, 235, 255, 0.45);
  }
  &.dim {
    opacity: 0.28;
  }
`;
const Dot = styled.div`
  height: 30px;
  display: grid;
  place-items: center;
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
  i {
    width: 9px;
    height: 9px;
    border-radius: 50%;
  }
  &.dim {
    opacity: 0.28;
  }
`;
