import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './lib/AuthContext';
import { LocaleProvider } from './lib/LocaleContext';
import { TerminalShell } from './shell/TerminalShell';

console.log('[TEST] Imports done, rendering...');

try {
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <AuthProvider>
        <LocaleProvider>
          <HashRouter>
            <Routes>
              <Route path="/" element={<div style={{color:'red',padding:20,background:'#000',fontFamily:'monospace'}}>ROOT</div>} />
              <Route path="/workspace" element={<TerminalShell />} />
            </Routes>
          </HashRouter>
        </LocaleProvider>
      </AuthProvider>
    </React.StrictMode>
  );
  console.log('[TEST] Render called');
} catch(e: any) {
  console.error('[TEST] RENDER ERROR:', e?.message, e?.stack?.substring?.(0, 300));
}
