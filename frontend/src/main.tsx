// First, so the install prompt is caught even if it fires before React renders.
import './pwa';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {TranslationProvider} from './i18n/TranslationProvider.tsx';
import {PwaUpdatePrompt} from './components/PwaPrompts.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <TranslationProvider>
    <App />
    <PwaUpdatePrompt />
  </TranslationProvider>,
);
