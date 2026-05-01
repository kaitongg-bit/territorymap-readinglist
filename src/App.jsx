import React, { useState } from 'react';
import MapComponent from '../territorymap.jsx';
import ListView from './ListView.jsx';
import { TakeawaysProvider } from './context/TakeawaysContext.jsx';

export default function App() {
  const [view, setView] = useState('map');

  return (
    <TakeawaysProvider>
      <div className="flex h-screen min-h-0 flex-col bg-slate-100">
        <header className="flex shrink-0 flex-wrap items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 shadow-sm">
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-base font-semibold text-slate-900">Reading map &amp; literature list</h1>
            <p className="text-xs text-slate-500">Switch views — notes stay in sync (same browser).</p>
          </div>
          <nav className="flex shrink-0 rounded-lg bg-slate-100 p-1" aria-label="View mode">
            <button
              type="button"
              className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                view === 'map' ? 'bg-white text-slate-900 shadow' : 'text-slate-600 hover:text-slate-900'
              }`}
              onClick={() => setView('map')}
            >
              Territory map
            </button>
            <button
              type="button"
              className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                view === 'list' ? 'bg-white text-slate-900 shadow' : 'text-slate-600 hover:text-slate-900'
              }`}
              onClick={() => setView('list')}
            >
              List / table
            </button>
          </nav>
        </header>

        <main className="min-h-0 flex-1 overflow-hidden">{view === 'map' ? <MapComponent /> : <ListView />}</main>
      </div>
    </TakeawaysProvider>
  );
}
