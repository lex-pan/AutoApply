import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from '@/view/ui/App';
import '@/view/styles/tokens.css';
import '@/view/styles/base.css';

document.body.dataset.theme = 'neutral';
document.body.dataset.headingFont = 'plus-jakarta';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
