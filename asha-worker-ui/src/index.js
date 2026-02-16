import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './i18n'; // Ye line yahan honi hi chahiye

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);