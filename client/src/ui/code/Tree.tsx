import styled from 'styled-components';

export const Tree = styled.div`
  font-size: 0.86rem;
  .row {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 3px 6px;
    border-radius: 7px;
    cursor: pointer;
    min-height: 26px;
  }
  .row:hover {
    background: rgba(255, 255, 255, 0.05);
  }
  .row.on {
    background: rgba(var(--c-primary-rgb), 0.18);
  }
  .tw {
    width: 18px;
    height: 18px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    opacity: 0.7;
  }
  .tw svg {
    width: 12px;
    height: 12px;
  }
  .tw.leaf {
    opacity: 0.25;
  }
  .nm {
    color: #fff;
    font-weight: 600;
  }
  .id {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    opacity: 0.45;
  }
  .val {
    margin-left: auto;
    font-family: var(--font-mono);
    font-size: 0.72rem;
    opacity: 0.6;
    max-width: 40%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .kids {
    margin-left: 18px;
    border-left: 1px solid rgba(255, 255, 255, 0.08);
    padding-left: 4px;
  }
  @media (max-width: 760px) {
    font-size: 0.95rem;
    .row {
      min-height: 40px;
      padding: 6px 8px;
    }
    .tw {
      width: 24px;
      height: 24px;
    }
  }
`;
