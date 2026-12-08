import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App';
import './styles.css';

createRoot(document.getElementById('root')!).render(<App />);

// Service worker: offline support + update flow.
if ('serviceWorker' in navigator && location.protocol !== 'file:' && !(window as any).__KNOTLY_NO_SW) {
  addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('./sw.js', { scope: './' });
      const notify = (w: ServiceWorker | null) => w && dispatchEvent(new CustomEvent('knotly-update', { detail: w }));
      if (reg.waiting && navigator.serviceWorker.controller) notify(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        nw?.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) notify(nw);
        });
      });
      let reloaded = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (reloaded) return;
        reloaded = true;
        location.reload();
      });
    } catch (e) {
      console.warn('SW registration failed', e);
    }
  });
}
