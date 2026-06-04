/**
 * main.jsx
 * 
 * Entry point της React εφαρμογής.
 * Εδώ ορίζονται οι βασικοί providers:
 *   - BrowserRouter: για client-side routing (React Router)
 *   - AuthProvider: για global state αυθεντικοποίησης
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './index.css';
import { AuthProvider } from './contexts/AuthContext';

// Δημιουργία React root και render της εφαρμογής
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
