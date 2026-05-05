import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { AuthProvider } from './lib/AuthContext';
import { LocaleProvider } from './lib/LocaleContext';
import App from './App';
import './theme/terminal-theme.scss';
import './App.scss';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
      <LocaleProvider>
        <HashRouter>
          <App />
        </HashRouter>
      </LocaleProvider>
    </AuthProvider>
  </React.StrictMode>,
);
