import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Clear any existing authentication on page load
localStorage.removeItem('finance_app_user');
localStorage.removeItem('user');

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App /> {/* Just render App, all providers are inside App.jsx */}
  </React.StrictMode>
);