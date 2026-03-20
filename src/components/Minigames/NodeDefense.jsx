import React, { useState, useEffect } from 'react';

const NodeDefense = ({ onComplete }) => {
  const [nodes, setNodes] = useState(Array(16).fill('healthy')); // healthy, infected, fixing
  const [coreIntegrity, setCoreIntegrity] = useState(100);
  const [timeLeft, setTimeLeft] = useState(30);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isWon, setIsWon] = useState(false);
  
  // Game loop: infect nodes and decrease integrity
  useEffect(() => {
    if (isGameOver || isWon) return;

    const interval = setInterval(() => {
      setNodes(current => {
        const next = [...current];
        const healthyIndices = next.map((n, i) => n === 'healthy' ? i : null).filter(i => i !== null);
        
        // Infect 1-2 random nodes every tick
        if (healthyIndices.length > 0) {
          const numToInfect = Math.random() > 0.5 ? 2 : 1;
          for(let i=0; i<numToInfect; i++) {
             if (healthyIndices.length > 0) {
                 const randIdx = Math.floor(Math.random() * healthyIndices.length);
                 next[healthyIndices[randIdx]] = 'infected';
                 healthyIndices.splice(randIdx, 1);
             }
          }
        }
        return next;
      });

      setTimeLeft(t => t - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isGameOver, isWon]);

  // Core integrity damage logic
  useEffect(() => {
    if (isGameOver || isWon) return;

    const damageInterval = setInterval(() => {
      const infectedCount = nodes.filter(n => n === 'infected').length;
      if (infectedCount > 0) {
        setCoreIntegrity(prev => {
          const newIntegrity = prev - (infectedCount * 1); // 1 dmg per infected node per 0.5s
          if (newIntegrity <= 0) {
            setIsGameOver(true);
            return 0;
          }
          return newIntegrity;
        });
      }
    }, 500);

    return () => clearInterval(damageInterval);
  }, [nodes, isGameOver, isWon]);

  // Win condition check
  useEffect(() => {
    if (timeLeft <= 0 && coreIntegrity > 0) {
      setIsWon(true);
    }
  }, [timeLeft, coreIntegrity]);

  const handleNodeClick = (index) => {
    if (isGameOver || isWon) return;
    
    // Purge infected node
    if (nodes[index] === 'infected') {
        const newNodes = [...nodes];
        newNodes[index] = 'fixing';
        setNodes(newNodes);
        
        // Healing takes 300ms
        setTimeout(() => {
            setNodes(current => {
                const next = [...current];
                if (next[index] === 'fixing') {
                    next[index] = 'healthy';
                }
                return next;
            });
        }, 300);
    }
  };

  return (
    <div className="defense-game-overlay">
      <div className="game-header">Obrona Węzłów // Witek-Omega Attack</div>
      
      <div className="stats-bar">
        <div className="stat">
          <span>CZAS OBRONY:</span>
          <span className="value">{timeLeft > 0 ? timeLeft : 0}s</span>
        </div>
        <div className="stat">
          <span>TRWAŁOŚĆ RDZENIA:</span>
          <span className={`value ${coreIntegrity < 30 ? 'critical' : ''}`}>{coreIntegrity}%</span>
        </div>
      </div>

      <div className="defense-grid">
        {nodes.map((status, idx) => (
          <div 
            key={idx} 
            className={`defense-node ${status}`}
            onClick={() => handleNodeClick(idx)}
          >
            <div className="node-id">0x{idx.toString(16).toUpperCase().padStart(2, '0')}</div>
            <div className="node-status">{status === 'healthy' ? 'OK' : status === 'infected' ? 'DUMP_CACHE' : 'PURGING'}</div>
          </div>
        ))}
      </div>
      
      <div className="game-footer">
        {isWon ? (
          <button className="success" onClick={onComplete}>ZAMKNIJ OBRONĘ - WEJDŹ DO KONSOLI</button>
        ) : isGameOver ? (
          <button className="fail" onClick={() => {
              // Restart game
              setNodes(Array(16).fill('healthy'));
              setCoreIntegrity(100);
              setTimeLeft(30);
              setIsGameOver(false);
          }}>RDZEŃ SPALONY! REBOOT SYSTEM</button>
        ) : (
           <span className="status-text blink">UWAGA: KLIKAJ ZAINFEKOWANE WĘZŁY (DUMP_CACHE)</span>
        )}
      </div>

      <style>{`
        .defense-game-overlay {
          display: flex;
          flex-direction: column;
          align-items: center;
          background: rgba(10, 0, 0, 0.95);
          height: 100%;
          padding: 20px;
          border: 1px dashed var(--red-neon);
          position: relative;
        }
        .stats-bar {
          display: flex;
          justify-content: space-between;
          width: 100%;
          margin-bottom: 20px;
          border-bottom: 1px solid #333;
          padding-bottom: 10px;
        }
        .stat .value {
          margin-left: 10px;
          font-weight: bold;
          font-size: 1.2rem;
          color: var(--amber-neon);
        }
        .stat .value.critical {
          color: var(--red-neon);
          animation: blinker 0.2s linear infinite;
        }
        .defense-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 10px;
          width: 100%;
          max-width: 500px;
        }
        .defense-node {
          aspect-ratio: 1;
          background: #111;
          border: 2px solid #333;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          user-select: none;
          transition: transform 0.1s;
        }
        .defense-node:active {
          transform: scale(0.95);
        }
        .defense-node.healthy {
          border-color: var(--green-neon);
          color: var(--green-neon);
          box-shadow: inset 0 0 10px rgba(0,255,100,0.1);
        }
        .defense-node.infected {
          background: #400;
          border-color: var(--red-neon);
          color: #fff;
          animation: pulse-red 0.5s infinite alternate;
        }
        .defense-node.fixing {
          background: #440;
          border-color: var(--amber-neon);
          color: #fff;
        }
        .node-id {
          font-size: 0.8rem;
          opacity: 0.7;
        }
        .node-status {
          font-weight: bold;
          font-size: 0.9rem;
          margin-top: 5px;
        }
        .fail {
          background: var(--red-neon);
          color: #fff;
          border: none;
          padding: 10px 20px;
          font-family: inherit;
          font-weight: bold;
          cursor: pointer;
        }
        button.success {
          padding: 10px 20px;
          background: var(--green-neon);
          border: none;
          color: #000;
          font-family: inherit;
          font-weight: bold;
          cursor: pointer;
        }
        @keyframes pulse-red {
          from { box-shadow: 0 0 0px var(--red-neon); }
          to { box-shadow: 0 0 15px var(--red-neon); }
        }
      `}</style>
    </div>
  );
};

export default NodeDefense;
