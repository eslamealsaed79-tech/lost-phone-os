import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';
import './polish.css';
import './shell/shell.css';
import './shell/adaptive.css';
import './apps/adaptive.css';
import { registerOfflineSupport } from './core/offline';
import { initializeCommunications } from './core/communications-runtime';
import { initializeTimeServices } from './core/time-services';

registerOfflineSupport();
initializeCommunications();
initializeTimeServices();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><App /></React.StrictMode>,
);
