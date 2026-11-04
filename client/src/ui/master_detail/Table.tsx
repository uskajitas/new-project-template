import styled from 'styled-components';
import { heading } from '../components/glass';

// The page scrolls, never the table: one scrollbar. Only a table wider than the page scrolls sideways.
export const TableWrap = styled.div`
  overflow-x: auto;
  border: 1px solid var(--g-card-border);
  border-radius: calc(var(--g-card-radius) - 4px);
`;

export const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.86rem;
  th,
  td {
    padding: 7px 10px;
    text-align: left;
    vertical-align: top;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    white-space: nowrap;
    max-width: 280px;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  td > div,
  td > span,
  td > a {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  thead th {
    position: sticky;
    top: 0;
    z-index: 1;
    background: rgba(16, 18, 28, 0.96);
    backdrop-filter: blur(12px);
    color: rgba(var(--c-primary-rgb), 1);
    ${heading}
    font-size: 0.72rem;
    text-transform: var(--headers-transform);
    letter-spacing: 0.06em;
  }
  tbody tr:nth-child(even) {
    background: rgba(255, 255, 255, 0.03);
  }
  tbody tr:hover {
    background: rgba(var(--c-primary-rgb), 0.1);
  }
  tbody tr.clickable {
    cursor: pointer;
  }
  td.mono,
  .mono {
    font-family: var(--font-mono);
    font-size: 0.8rem;
  }
  td.dim {
    color: var(--c-textDim);
  }
  td.wrap {
    white-space: nowrap;
  }
  td[data-wrap] {
    white-space: normal;
    overflow-wrap: anywhere;
  }
`;
