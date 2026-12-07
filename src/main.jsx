import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Locally bundled fonts: no third-party font stylesheet request.
import '@fontsource/archivo-black/400.css';
import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import './styles/globals.css';
import './styles/cursor.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
