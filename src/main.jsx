import './index.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { isNativeKelvin } from './nativeFeedback.js';

function waitForAppStyle(link) {
  if (link.media === 'all') return Promise.resolve();
  if (link.dataset.failed) return Promise.reject(new Error('App stylesheet unavailable'));
  return new Promise((resolve, reject) => {
    link.addEventListener('load', () => { link.media = 'all'; resolve(); }, { once: true });
    link.addEventListener('error', () => reject(new Error('App stylesheet unavailable')), { once: true });
  });
}

function Kelvin() {
  React.useLayoutEffect(() => { document.documentElement.removeAttribute('data-kelvin-loading'); }, []);
  return <App />;
}

function mount() {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <Kelvin />
    </React.StrictMode>
  );
}

const stylesheets = [...document.querySelectorAll('link[data-kelvin-app-style]')];
if (stylesheets.length) Promise.all(stylesheets.map(waitForAppStyle)).then(mount)
  .catch(() => window.dispatchEvent(new Event('vite:preloadError')));
else mount();

if (!isNativeKelvin() && 'serviceWorker' in navigator && import.meta.env.PROD) {
  const register = () => navigator.serviceWorker.register('/sw.js').catch(() => {});
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, { once: true });
}
