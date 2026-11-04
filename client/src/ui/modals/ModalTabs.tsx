import React from 'react';
import styled from 'styled-components';

// Tabs inside a modal: a dot of its colour before each name, the open one underlined.

const Bar = styled.div`
  display: flex;
  gap: 18px;
  overflow-x: auto;
  margin: -4px 0 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  button {
    all: unset;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 6px 2px 9px;
    font-size: 0.86rem;
    font-weight: 600;
    white-space: nowrap;
    color: rgba(230, 235, 255, 0.62);
    border-bottom: 2px solid transparent;
    margin-bottom: -1px;
  }
  button:hover {
    color: #fff;
  }
  button.on {
    color: #fff;
    border-bottom-color: var(--dot);
  }
  i {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--dot);
  }
`;

export interface ModalTab<T extends string> {
  id: T;
  label: string;
  colour: string;
}

export function ModalTabs<T extends string>({
  tabs,
  current,
  onChange,
}: {
  tabs: ModalTab<T>[];
  current: T;
  onChange(id: T): void;
}) {
  return (
    <Bar role="tablist">
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={t.id === current}
          className={t.id === current ? 'on' : ''}
          style={{ ['--dot' as any]: t.colour }}
          onClick={() => onChange(t.id)}
        >
          <i />
          {t.label}
        </button>
      ))}
    </Bar>
  );
}
