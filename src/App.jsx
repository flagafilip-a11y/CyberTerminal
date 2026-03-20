import React, { useState, useEffect } from 'react';
import Messenger from './components/Messenger';
import Terminal from './components/Terminal';

function App() {
  const [stats, setStats] = useState({
    credits: 50,
    temp: 32,
    cache: 15,
    ping: 25,
  });

  const [completedTask, setCompletedTask] = useState(null);
  const [systemOnline, setSystemOnline] = useState(false);
  const [glitchActive, setGlitchActive] = useState(false);

  if (!systemOnline) {
    return (
      <div className="gits-container" style={{ justifyContent: 'center', alignItems: 'center', flexDirection: 'column' }}>
        <h1 style={{ color: 'var(--amber-neon)', textShadow: '0 0 10px var(--amber-glow)', marginBottom: '40px', fontSize: '3rem' }}>
          CYBER6 // GHOST-LINE
        </h1>
        <button 
          onClick={() => setSystemOnline(true)}
          style={{
            padding: '20px 40px',
            fontSize: '1.5rem',
            background: 'transparent',
            color: 'var(--amber-neon)',
            border: '2px solid var(--amber-neon)',
            cursor: 'pointer',
            fontFamily: 'inherit',
            fontWeight: 'bold',
            textShadow: '0 0 5px var(--amber-glow)',
            boxShadow: '0 0 15px rgba(255, 176, 0, 0.2)',
            transition: 'all 0.3s'
          }}
          onMouseOver={e => { e.target.style.background = 'var(--amber-neon)'; e.target.style.color = '#000'; }}
          onMouseOut={e => { e.target.style.background = 'transparent'; e.target.style.color = 'var(--amber-neon)'; }}
        >
          [ INITIALIZE OMEGA LINK ]
        </button>
      </div>
    );
  }

  return (
    <div className={`gits-container ${glitchActive ? 'glitch-active' : ''}`}>
      <div className="panel messenger-panel">
        <div className="panel-header">
          <span>GHOST-LINE // ENCRYPTED_CHANNEL</span>
          <span>STATUS: ONLINE</span>
        </div>
        <div className="panel-content">
          <Messenger stats={stats} setStats={setStats} completedTask={completedTask} setGlitchActive={setGlitchActive} />
        </div>
      </div>

      <div className="panel terminal-panel">
        <div className="panel-header" style={{background: 'var(--amber-neon)'}}>
          <span>TACTICAL_TERMINAL // SHELL_V1.0</span>
          <span>SYSTEM: READY</span>
        </div>
        <div className="panel-content">
          <Terminal stats={stats} setStats={setStats} setCompletedTask={setCompletedTask} />
        </div>
      </div>
    </div>
  );
}

export default App;
