import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { isNativePlatform } from '@/lib/api';
import { App } from './App';
import './index.css';

// Register lightweight PWA Service Worker on web browsers (iOS Safari / Chrome)
if (!isNativePlatform() && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
