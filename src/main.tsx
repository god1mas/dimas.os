import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';
import './v2.css';
import './windowManager.css';
import './cv.css';
import './v21.css';
import { AudioProvider } from './core/AudioProvider';
import { OSProvider } from './core/OSContext';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <OSProvider><AudioProvider><App /></AudioProvider></OSProvider>
  </React.StrictMode>,
);
