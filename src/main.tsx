import { render } from 'preact';
import { App } from './App';
import './styles/theme.css';

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // ignore SW registration failure in restricted environments
    });
  });
}

render(<App />, document.getElementById('app')!);
