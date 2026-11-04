import './authFetch';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, createGlobalStyle } from 'styled-components';
import { theme } from './ui/look/tokens';
import { ThemeDocProvider } from './ui/look/ThemeContext';
import App from './App';

// Every colour, glass and font below is a CSS variable written by
// look/apply.ts; nothing is hardcoded.
const GlobalStyle = createGlobalStyle`
  *, *::before, *::after { box-sizing: border-box; }
  html, body, #root { height: 100%; }
  body {
    margin: 0;
    background: var(--c-bg, #0b0d12);
    color: var(--c-text, #eef0f6);
    font-family: var(--font-body, system-ui, sans-serif);
    font-size: var(--font-size, 14px);
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
  }
  h1, h2, h3, h4 { font-family: var(--font-heading); font-weight: var(--heading-weight); letter-spacing: var(--heading-tracking); }
  code, pre, kbd { font-family: var(--font-mono); }

  /* The backdrop is a fixed layer (ui/Backdrop) at z 0; the app sits above it. */
  #root { position: relative; z-index: 1; isolation: isolate; }
  a { color: var(--c-primary); text-decoration: none; }
  a:hover { color: #fff; }
  button { font-family: inherit; }

  /* Scrollbars: thin, translucent, rounded, both axes, everywhere. */
  * { scrollbar-width: thin; scrollbar-color: rgba(255, 255, 255, 0.28) rgba(255, 255, 255, 0.05); }
  *::-webkit-scrollbar { width: 10px; height: 10px; }
  *::-webkit-scrollbar-track { background: rgba(255, 255, 255, 0.04); border-radius: 999px; }
  *::-webkit-scrollbar-thumb {
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.32), rgba(255, 255, 255, 0.18));
    border: 2px solid transparent; background-clip: padding-box; border-radius: 999px;
  }
  *::-webkit-scrollbar-thumb:hover { background: rgba(var(--c-primary-rgb), 0.6); background-clip: padding-box; }
  *::-webkit-scrollbar-corner { background: transparent; }

  /* Native range inputs. */
  input[type=range] { -webkit-appearance: none; appearance: none; width: 100%; height: 22px; background: transparent; margin: 0; }
  input[type=range]::-webkit-slider-runnable-track { height: 4px; border-radius: 999px; background: rgba(255,255,255,0.18); }
  input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 14px; height: 14px; margin-top: -5px; border-radius: 50%;
    background: #fff; border: 2px solid var(--c-primary); box-shadow: 0 0 8px rgba(var(--c-primary-rgb), 0.7); cursor: pointer; }
  input[type=range]::-moz-range-track { height: 4px; border-radius: 999px; background: rgba(255,255,255,0.18); }
  input[type=range]::-moz-range-thumb { width: 14px; height: 14px; border-radius: 50%; background: #fff; border: 2px solid var(--c-primary); cursor: pointer; }
`;

// A file dropped outside a drop zone must never navigate the page away.
window.addEventListener('dragover', (e) => e.preventDefault());
window.addEventListener('drop', (e) => e.preventDefault());

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <ThemeDocProvider>
        <GlobalStyle />
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ThemeDocProvider>
    </ThemeProvider>
  </React.StrictMode>,
);
