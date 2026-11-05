import '@login/authFetch';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';
import { theme } from '@skin/look/tokens';
import { ThemeDocProvider } from '@skin/look/ThemeContext';
import { LookGlobalStyle } from '@skin/look/global_style';
import App from './App';

// A file dropped outside a drop zone must never navigate the page away.
window.addEventListener('dragover', (e) => e.preventDefault());
window.addEventListener('drop', (e) => e.preventDefault());

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <ThemeDocProvider>
        <LookGlobalStyle />
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ThemeDocProvider>
    </ThemeProvider>
  </React.StrictMode>,
);
