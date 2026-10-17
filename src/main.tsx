import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';
import { initializeDatabase } from './lib/db';

function Boot() {
  const [error, setError] = React.useState('');
  const [ready, setReady] = React.useState(false);
  React.useEffect(() => { initializeDatabase().then(()=>setReady(true)).catch(err=>setError(String(err))); }, []);
  if (error) return <div className="p-8 text-white">Die lokale Datenbank konnte nicht gestartet werden: {error}. Prüfe deine Browser-Einstellungen und freien Speicherplatz.</div>;
  return ready ? <App/> : <div className="p-8 text-white">GYM INTELLIGENCE wird geladen ...</div>;
}
ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><Boot /></React.StrictMode>);
