import React from 'react';
import styled from 'styled-components';
import { glass } from '../components/glass';
import { Button } from '../components/button';
import { Input } from '../components/field';

const Bar = styled.div`
  ${glass('panel')}
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  margin-bottom: 12px;
  .search {
    flex: 0 1 320px;
    min-width: 0;
  }
  .add {
    margin-left: auto;
  }
`;

/** The panel on top of every table: the search on the left, other filters after it, the add button on the right. */
export const FilterBar: React.FC<{
  entity: string;
  query: string;
  onQuery(q: string): void;
  onAdd?: () => void;
  children?: React.ReactNode;
}> = ({ entity, query, onQuery, onAdd, children }) => (
  <Bar>
    <Input
      className="search"
      type="search"
      placeholder="Search"
      value={query}
      onChange={(e) => onQuery(e.target.value)}
    />
    {children}
    {onAdd && (
      <Button className="add" $variant="primary" onClick={onAdd}>
        Add {entity}
      </Button>
    )}
  </Bar>
);

export const matches = (q: string, ...fields: (string | null | undefined)[]) => {
  const s = q.trim().toLowerCase();
  return !s || fields.some((f) => (f || '').toLowerCase().includes(s));
};
