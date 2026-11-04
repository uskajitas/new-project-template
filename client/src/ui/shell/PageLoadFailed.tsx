import React from 'react';
import styled from 'styled-components';

// A page whose code could not be loaded (a deploy was swapping the files, or the connection
// dropped) says so, with a button to load it again, instead of leaving the screen blank. Nothing
// reloads on its own. The rest of the app keeps working; moving to another page clears it.

interface State {
  failed: string | null;
}

export class PageLoadFailed extends React.Component<
  { children: React.ReactNode; at: string },
  State
> {
  state: State = { failed: null };

  static getDerivedStateFromError(e: unknown): State {
    return { failed: e instanceof Error ? e.message : String(e) };
  }

  componentDidUpdate(prev: { at: string }) {
    if (prev.at !== this.props.at && this.state.failed) this.setState({ failed: null });
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const code = /dynamically imported module|Importing a module script failed|Loading chunk/i.test(
      this.state.failed,
    );
    return (
      <Box>
        <b>{code ? 'This page could not be loaded.' : 'This page stopped with an error.'}</b>
        <span>
          {code
            ? 'A new version was being published. Loading it again usually fixes it.'
            : this.state.failed}
        </span>
        <button onClick={() => window.location.reload()}>Load again</button>
      </Box>
    );
  }
}

const Box = styled.div`
  margin: 60px auto;
  max-width: 460px;
  display: grid;
  gap: 10px;
  justify-items: center;
  text-align: center;
  color: rgba(230, 235, 255, 0.85);
  span {
    font-size: 0.85rem;
    color: rgba(230, 235, 255, 0.55);
  }
  button {
    all: unset;
    cursor: pointer;
    margin-top: 6px;
    padding: 8px 16px;
    border-radius: 999px;
    font-weight: 700;
    color: #fff;
    background: rgba(var(--c-primary-rgb, 94, 161, 255), 0.85);
  }
`;
