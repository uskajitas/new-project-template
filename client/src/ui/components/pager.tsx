import React from 'react';
import styled from 'styled-components';
import { usePage } from './page_state';
import type { Page as WmPage } from './page_state';
import { Dropdown } from './dropdown';
import { Button } from './button';

// The pager under every table with more rows than fit: « ‹ page › » in the middle, the page size beside it.

export const SIZES = [20, 50, 100, 200, 500];

const Bar = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-top: 12px;
  .at {
    min-width: 90px;
    text-align: center;
    font-variant-numeric: tabular-nums;
    color: var(--c-textDim);
  }
  .at b {
    color: #fff;
  }
  .size {
    margin-left: 14px;
  }
`;

export { usePage };

export const Pager: React.FC<{ total: number; p: WmPage }> = ({ total, p }) => {
  if (total <= Math.min(p.size, SIZES[1])) return null;
  return (
    <Bar>
      <Button
        $variant="alt"
        $small
        disabled={p.page === 1}
        onClick={() => p.setPage(1)}
        title="first page"
      >
        «
      </Button>
      <Button
        $variant="alt"
        $small
        disabled={p.page === 1}
        onClick={() => p.setPage(p.page - 1)}
        title="previous page"
      >
        ‹
      </Button>
      <span className="at">
        <b>{p.page}</b> / {p.pages}
      </span>
      <Button
        $variant="alt"
        $small
        disabled={p.page === p.pages}
        onClick={() => p.setPage(p.page + 1)}
        title="next page"
      >
        ›
      </Button>
      <Button
        $variant="alt"
        $small
        disabled={p.page === p.pages}
        onClick={() => p.setPage(p.pages)}
        title="last page"
      >
        »
      </Button>
      <span className="size">
        <Dropdown
          value={String(p.size)}
          onChange={(v) => p.setSize(Number(v))}
          options={SIZES.map((s) => ({ value: String(s), label: `${s} a page` }))}
        />
      </span>
    </Bar>
  );
};
