import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';
import './v2.css';
import { OSProvider } from './core/OSContext';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <OSProvider><App /></OSProvider>
  </React.StrictMode>,
);
