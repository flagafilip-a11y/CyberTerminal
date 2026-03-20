import React, { useState, useEffect } from 'react';

const FrequencyGame = ({ onComplete }) => {
  const [amplitude, setAmplitude] = useState(20);
  const [frequency, setFrequency] = useState(1);
  const [targetAmplitude] = useState(60);
  const [targetFrequency] = useState(4);
  const [isSolved, setIsSolved] = useState(false);
  const [matchPercentage, setMatchPercentage] = useState(0);

  useEffect(() => {
    // Calculate match percentage
    const ampDiff = Math.abs(amplitude - targetAmplitude);
    const freqDiff = Math.abs(frequency - targetFrequency);
    
    // Max diff for amp is 100, for freq is 10
    const ampScore = Math.max(0, 100 - (ampDiff * 2));
    const freqScore = Math.max(0, 100 - (freqDiff * 15));
    
    const totalMatch = Math.floor((ampScore + freqScore) / 2);
    setMatchPercentage(totalMatch);

    if (totalMatch >= 95 && !isSolved) {
      setIsSolved(true);
    }
  }, [amplitude, frequency, targetAmplitude, targetFrequency, isSolved]);

  const generatePoints = (amp, freq, phaseOffset = 0) => {
    let points = [];
    for (let i = 0; i < 400; i += 5) {
      // Sine wave calculation
      const x = i;
      const radians = (x / 400) * Math.PI * 2 * freq + phaseOffset;
      const y = 100 + Math.sin(radians) * amp;
      points.push(`${x},${y}`);
    }
    return points.join(' ');
  };

  return (
    <div className="frequency-game-overlay">
      <div className="game-header">FIRMWARE DECODER // SYNCHRONIZACJA FAL</div>
      
      <div className="oscilloscope-container">
        <svg viewBox="0 0 400 200" className="oscilloscope">
          {/* Grid lines */}
          <line x1="0" y1="100" x2="400" y2="100" stroke="#333" strokeDasharray="5,5" />
          <line x1="200" y1="0" x2="200" y2="200" stroke="#333" strokeDasharray="5,5" />
          
          {/* Target Wave (Corporate Firmware) */}
          <polyline 
            points={generatePoints(targetAmplitude, targetFrequency)} 
            fill="none" 
            stroke="var(--red-neon)" 
            strokeWidth="3"
            style={{ opacity: 0.5, filter: 'blur(1px)' }}
          />
          
          {/* User Wave (Hack Tool) */}
          <polyline 
            points={generatePoints(amplitude, frequency)} 
            fill="none" 
            stroke={isSolved ? "var(--green-neon)" : "var(--amber-neon)"} 
            strokeWidth="3" 
            style={{ filter: isSolved ? 'drop-shadow(0 0 5px var(--green-glow))' : 'none' }}
          />
        </svg>
      </div>

      <div className="controls">
        <div className="match-status">
          <span className="label">MATCH:</span> 
          <span className={`value ${matchPercentage >= 95 ? 'success' : ''}`}>{matchPercentage}%</span>
        </div>
        
        <div className="control-group">
          <label>NAPIĘCIE (Amplituda)</label>
          <input 
            type="range" 
            min="0" 
            max="100" 
            value={amplitude} 
            onChange={(e) => setAmplitude(parseInt(e.target.value))}
            disabled={isSolved}
          />
        </div>
        
        <div className="control-group">
          <label>CZĘSTOTLIWOŚĆ (Hz)</label>
          <input 
            type="range" 
            min="1" 
            max="10" 
            step="0.5"
            value={frequency} 
            onChange={(e) => setFrequency(parseFloat(e.target.value))}
            disabled={isSolved}
          />
        </div>
      </div>
      
      <div className="game-footer">
        {isSolved ? (
          <button className="success" onClick={onComplete}>JAILBREAK SUCCESS - ZAMKNIJ TOOL</button>
        ) : (
           <span className="status-text blink">SYNCHRONIZACJA W TOKU... ZBLIŻ FALE ABY ZŁAMAĆ ZABEZPIECZENIE</span>
        )}
      </div>

      <style>{`
        .frequency-game-overlay {
          display: flex;
          flex-direction: column;
          align-items: center;
          background: rgba(0, 0, 0, 0.9);
          height: 100%;
          padding: 20px;
          border: 1px dashed var(--amber-neon);
          position: relative;
        }
        .oscilloscope-container {
          width: 100%;
          max-width: 400px;
          height: 200px;
          background: #050505;
          border: 2px solid #222;
          border-radius: 5px;
          margin-bottom: 20px;
          box-shadow: inset 0 0 20px rgba(0,0,0,1);
          overflow: hidden;
        }
        .oscilloscope {
          width: 100%;
          height: 100%;
        }
        .controls {
          width: 100%;
          max-width: 400px;
          display: flex;
          flex-direction: column;
          gap: 15px;
        }
        .control-group label {
          color: #888;
          font-size: 0.8rem;
          margin-bottom: 5px;
          display: block;
        }
        .control-group input[type=range] {
          width: 100%;
          accent-color: var(--amber-neon);
        }
        .match-status {
          font-size: 1.5rem;
          text-align: center;
          margin-bottom: 10px;
        }
        .match-status .success {
          color: var(--green-neon);
          text-shadow: 0 0 10px var(--green-glow);
        }
        .match-status .value {
          margin-left: 10px;
          font-weight: bold;
        }
      `}</style>
    </div>
  );
};

export default FrequencyGame;
