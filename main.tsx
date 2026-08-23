import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { ThemeProvider } from './context/ThemeContext.tsx';
import { PresenceProvider } from './context/PresenceContext.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <PresenceProvider>
        <App />
      </PresenceProvider>
    </ThemeProvider>
  </StrictMode>,
);
