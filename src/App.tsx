import React, { useState } from 'react';
import { SettingsProvider } from './context/SettingsContext';
import { useTimer } from './hooks/useTimer';
import { useSessions } from './hooks/useSessions';
import FlipClock from './components/FlipClock/FlipClock';
import TimerControls from './components/TimerControls';
import TodayTotal from './components/Dashboard/TodayTotal';
import SessionList from './components/Dashboard/SessionList';
import SettingsModal from './components/SettingsModal';
import StatusLight from './components/StatusLight';
import { Settings as SettingsIcon, Clock as ClockIcon } from 'lucide-react';
import './App.css';

const AppContent: React.FC = () => {
  const { start, pause, stop, isRunning, elapsedMs } = useTimer();
  const { addSession } = useSessions();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Check if the timer has started but is currently paused or running (to show resume/stop vs start)
  // useTimer exposes hasElapsed derived logic usually, but let's check exact prop
  const hasElapsed = elapsedMs > 0;

  const handleStop = () => {
    const sessionData = stop();
    // stop now returns { startMs, endMs, durationMs }
    const newSession = {
      id: crypto.randomUUID(),
      ...sessionData
    };
    addSession(newSession);
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="title-container">
          <ClockIcon size={28} color="#ddd" />
          <h1>Flip Focus</h1>
        </div>
        <button className="settings-btn" onClick={() => setIsSettingsOpen(true)} aria-label="Settings">
          <SettingsIcon size={24} />
        </button>
      </header>

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <section className="timer-section">
          <FlipClock elapsedMs={elapsedMs} />
          <TimerControls
            isRunning={isRunning}
            onStart={start}
            onPause={pause}
            onStop={handleStop}
            hasElapsed={hasElapsed}
          />
        </section>

        <section className="dashboard-section">
          <TodayTotal />
          <SessionList />
        </section>
      </main>

      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      <StatusLight isRunning={isRunning} />
    </div>
  );
};

function App() {
  return (
    <SettingsProvider>
      <AppContent />
    </SettingsProvider>
  );
}

export default App;
