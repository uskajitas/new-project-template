import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';

const CrumbBar = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.8rem;
  margin: -6px 0 14px;
  color: rgba(235, 240, 255, 0.65);
  flex-wrap: wrap;
  a {
    color: rgba(235, 240, 255, 0.75);
    text-decoration: none;
  }
  a:hover {
    color: #fff;
  }
  b {
    color: #fff;
    font-weight: 600;
  }
  i {
    font-style: normal;
    opacity: 0.4;
  }
`;
export const Crumbs: React.FC<{ path: { to?: string; label: string }[] }> = ({ path }) => {
  const nav = useNavigate();
  const up = [...path].reverse().find((p) => p.to);
  return (
    <CrumbBar>
      {path.map((p, i) => (
        <React.Fragment key={i}>
          {i > 0 && <i>/</i>}
          {p.to ? <Link to={p.to}>{p.label}</Link> : <b>{p.label}</b>}
        </React.Fragment>
      ))}
    </CrumbBar>
  );
};
