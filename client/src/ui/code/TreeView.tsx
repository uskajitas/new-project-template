import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ICONS } from '../icons/icons';
import { FileIcon } from './FileIcon';
import { Tree } from './Tree';

// THE TREE: rows that open into their children, loaded only when a branch is opened. What it shows
// comes from `load`, a branch at a time: from the server, or from data already at hand. Which
// branches are open and which row is picked belong to the page.

export interface TreeNode {
  key: string;
  label: string;
  tip?: string;
  /** Shown on the right of the row. */
  val?: string;
  icon?: 'file' | 'folder';
  /** The name the icon is chosen by, when it is not the label. */
  iconFor?: string;
  /** How many it holds; 0: a leaf. */
  count: number;
}

/** A branch's children; the root's key is "". */
export type LoadBranch = (key: string) => Promise<TreeNode[]>;

/** The children of every loaded branch, each loaded once. */
function useBranches(load: LoadBranch) {
  const [kids, setKids] = useState<Map<string, TreeNode[]>>(new Map());
  const asked = useRef(new Set<string>());
  useEffect(() => {
    asked.current = new Set();
    setKids(new Map());
  }, [load]);
  const ask = useCallback(
    (key: string) => {
      if (asked.current.has(key)) return;
      asked.current.add(key);
      load(key)
        .then((nodes) => setKids((m) => new Map(m).set(key, nodes)))
        .catch(() => asked.current.delete(key));
    },
    [load],
  );
  return { kids, ask };
}

interface Rows {
  branch: string;
  kids: Map<string, TreeNode[]>;
  ask(key: string): void;
  open: Set<string>;
  toggle(key: string): void;
  sel: string | null;
  pick(key: string): void;
}

const Branch: React.FC<Rows> = (p) => {
  const nodes = p.kids.get(p.branch);
  useEffect(() => {
    if (!nodes) p.ask(p.branch);
  }, [nodes, p.branch]); // eslint-disable-line
  if (!nodes)
    return (
      <div className="row" style={{ opacity: 0.5 }}>
        <span className="tw leaf">·</span>
        Loading…
      </div>
    );
  return (
    <>
      {nodes.map((n) => {
        const isOpen = n.count > 0 && p.open.has(n.key);
        return (
          <React.Fragment key={n.key}>
            <div
              className={`row${p.sel === n.key ? ' on' : ''}`}
              data-key={n.key}
              title={n.tip}
              onClick={() => {
                p.pick(n.key);
                if (n.count) p.toggle(n.key);
              }}
            >
              <span className={`tw${n.count ? '' : ' leaf'}`}>
                {n.count
                  ? isOpen
                    ? ICONS['chevron.down']
                    : ICONS['chevron.right']
                  : n.icon
                    ? ''
                    : '·'}
              </span>
              {n.icon && (
                <FileIcon name={n.iconFor || n.label} folder={n.icon === 'folder'} open={isOpen} />
              )}
              <span className="nm">{n.label}</span>
              {n.count > 0 && <span className="id">{n.count}</span>}
              {n.val && <span className="val">{n.val}</span>}
            </div>
            {isOpen && (
              <div className="kids">
                <Branch {...p} branch={n.key} />
              </div>
            )}
          </React.Fragment>
        );
      })}
    </>
  );
};

export const TreeView: React.FC<{
  load: LoadBranch;
  open: Set<string>;
  toggle(key: string): void;
  sel: string | null;
  pick(key: string): void;
}> = ({ load, ...rest }) => {
  const { kids, ask } = useBranches(load);
  return (
    <Tree>
      <Branch branch="" kids={kids} ask={ask} {...rest} />
    </Tree>
  );
};

/** A loader for a tree already at hand: each node gives its children. */
export function branchesOf<N extends TreeNode & { kids(): N[] }>(roots: N[]): LoadBranch {
  const byKey = new Map<string, N>();
  const seen = (nodes: N[]) => {
    nodes.forEach((n) => byKey.set(n.key, n));
    return nodes;
  };
  return async (key) => seen(key ? byKey.get(key)?.kids() || [] : roots);
}
