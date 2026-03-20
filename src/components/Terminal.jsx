import React, { useState, useEffect, useRef } from 'react';
import './Terminal.css';
import PipeGame from './Minigames/PipeGame';
import FrequencyGame from './Minigames/FrequencyGame';
import NodeDefense from './Minigames/NodeDefense';

const Terminal = ({ stats, setStats, setCompletedTask }) => {
  const [history, setHistory] = useState([
    { type: 'info', text: 'TACTICAL_TERMINAL v1.0.0 INITIALIZED.' },
    { type: 'info', text: 'WAITING FOR INPUT...' }
  ]);
  const [input, setInput] = useState('');
  const [activeGame, setActiveGame] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  const addLine = (text, type = 'output') => {
    setHistory(prev => [...prev, { text, type }]);
  };

  const handleCommand = (e) => {
    if (e.key === 'Enter') {
      const cmd = input.trim().toLowerCase();
      addLine(`> ${input}`, 'input');
      setInput('');

      switch (cmd) {
        case 'help':
          addLine('AVAILABLE COMMANDS: HELP, STATUS, SCAN, REBOOT, CLEAR');
          break;
        case 'status':
          addLine(`CREDITS: ${stats.credits}`);
          addLine(`TEMP: ${stats.temp}°C`);
          addLine(`CACHE: ${stats.cache}%`);
          addLine(`PING: ${stats.ping}ms`);
          break;
        case 'scan':
          addLine('SCANNING NETWORK SEGMENT -2...');
          setTimeout(() => {
            addLine('NODE_ROUTER_C4: ERROR_OFFLINE');
            addLine('BRIDGE_REQUIRED: RUN "bridge" TO START NET-OVERLAY');
          }, 1000);
          break;
        case 'bridge':
          addLine('OPENING NET-OVERLAY INTERFACE...');
          setActiveGame('pipes');
          break;
        case 'clear':
          setHistory([]);
          break;
        case 'connect mem_module_1':
          addLine('MOUNTING HARDWARE: MEM_MODULE_1...');
          setTimeout(() => {
            addLine('FIRMWARE LOCKED BY CORPORATE MAINFRAME.', 'error');
            addLine('RUN "decode" TO BYPASS.', 'info');
          }, 1000);
          break;
        case 'decode':
          addLine('INITIALIZING DECODER... MATCH WAVEFORMS TO CRACK FIRMWARE.');
          setActiveGame('frequency');
          break;
        case 'defense_grid':
          addLine('INITIALIZING NODE DEFENSE PROTOCOL (DUMP CACHE)');
          setActiveGame('defense');
          break;
        case 'transfer request_funds 167000':
          addLine('AUTHORIZATION GRANTED. FUNDS TRANSFERRED TO DEPOSIT A-9.');
          setStats(prev => ({...prev, credits: prev.credits + 167000}));
          setCompletedTask('transfer');
          break;
        default:
          addLine(`UNKNOWN COMMAND: ${cmd}`, 'error');
      }
    }
  };

  if (activeGame === 'pipes') {
    return <PipeGame onComplete={() => {
        setActiveGame(null);
        addLine('NET-OVERLAY: SUCCESS. CONNECTIONS BRIDGED.', 'info');
        setStats(prev => ({...prev, credits: prev.credits + 50}));
        setCompletedTask('bridge');
    }} />;
  }

  if (activeGame === 'frequency') {
    return <FrequencyGame onComplete={() => {
        setActiveGame(null);
        addLine('DECODER: FIRMWARE BYPASSED. DATA ACCESSED.', 'info');
        setStats(prev => ({...prev, credits: prev.credits + 1500}));
        setCompletedTask('decode');
    }} />;
  }

  if (activeGame === 'defense') {
    return <NodeDefense onComplete={() => {
        setActiveGame(null);
        addLine('DEFENSE GRID: ONLINE. NODES STABILIZED.', 'info');
        setCompletedTask('defense');
    }} />;
  }

  return (
    <div className="terminal-container">
      <div className="terminal-history" ref={scrollRef}>
        {history.map((line, i) => (
          <div key={i} className={`terminal-line ${line.type}`}>
            {line.text}
          </div>
        ))}
      </div>
      <div className="terminal-input-line">
        <span className="cursor">{'>'}</span>
        <input 
          type="text" 
          autoFocus 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleCommand}
        />
      </div>
    </div>
  );
};

export default Terminal;
