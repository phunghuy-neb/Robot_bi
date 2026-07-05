import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './app/App.jsx';
import { initTheme } from './app/theme.js';
import './styles.css';

initTheme();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
