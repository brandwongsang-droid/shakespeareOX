import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { OSProvider } from './contexts/OSContext';
import { CryptoProvider } from './contexts/CryptoContext';
import { BlackBoxProvider } from './contexts/BlackBoxContext';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <OSProvider>
      <CryptoProvider>
        <BlackBoxProvider>
          <App />
        </BlackBoxProvider>
      </CryptoProvider>
    </OSProvider>
  </React.StrictMode>
);