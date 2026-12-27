import React, { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

function MountedApp({ initialTool }) {
  useEffect(() => {
    document.body.classList.add('pms-ui-ready');
    return () => document.body.classList.remove('pms-ui-ready');
  }, []);
  return <App initialTool={initialTool} />;
}

document.querySelectorAll('[data-pms-ui-root]').forEach((element) => {
  const initialTool = element.dataset.tool || 'cake';
  createRoot(element).render(
    <React.StrictMode>
      <MountedApp initialTool={initialTool} />
    </React.StrictMode>
  );
});
