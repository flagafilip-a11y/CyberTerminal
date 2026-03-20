import React, { useState, useEffect } from 'react';

// [up, right, down, left]
const PIPES = {
  'S': [ // Straight
    [0, 1, 0, 1],
    [1, 0, 1, 0]
  ],
  'C': [ // Corner
    [1, 1, 0, 0], // 0: ┗
    [0, 1, 1, 0], // 1: ┏
    [0, 0, 1, 1], // 2: ┓
    [1, 0, 0, 1]  // 3: ┛
  ],
  'X': [ // Empty
    [0, 0, 0, 0]
  ]
};

const CHARS = {
  'S': ['━', '┃'],
  'C': ['┗', '┏', '┓', '┛'],
  'X': [' ']
};

const INITIAL_GRID = [
  [{ type: 'S', rot: 1 }, { type: 'C', rot: 0 }, { type: 'S', rot: 1 }, { type: 'C', rot: 1 }],
  [{ type: 'S', rot: 0 }, { type: 'C', rot: 3 }, { type: 'C', rot: 1 }, { type: 'S', rot: 1 }],
  [{ type: 'C', rot: 2 }, { type: 'S', rot: 1 }, { type: 'C', rot: 1 }, { type: 'C', rot: 3 }],
  [{ type: 'S', rot: 1 }, { type: 'C', rot: 0 }, { type: 'S', rot: 0 }, { type: 'C', rot: 2 }]
];

const PipeGame = ({ onComplete }) => {
  const [grid, setGrid] = useState(INITIAL_GRID);
  const [isSolved, setIsSolved] = useState(false);

  const rotate = (r, c) => {
    if (isSolved) return;
    const newGrid = grid.map((row, ri) =>
      row.map((cell, ci) => {
        if (ri === r && ci === c) {
          const newCell = { ...cell };
          if (cell.type === 'S') newCell.rot = (cell.rot + 1) % 2;
          else if (cell.type === 'C') newCell.rot = (cell.rot + 1) % 4;
          return newCell;
        }
        return cell;
      })
    );
    setGrid(newGrid);
  };

  const checkConnection = () => {
    // Simple verification for a 4x4 U-shape or direct path
    // For this specific INITIAL_GRID, we want all corners facing correctly
    // (0,0) rot 0: ┗ (links up/right - but we need right)
    // Actually, let's just implement a robust BFS/DFS again but simpler.

    const visited = Array(4).fill(0).map(() => Array(4).fill(false));
    const stack = [[0, 0]];
    visited[0][0] = true;

    // Start cell (0,0) MUST connect to the left input
    const startCell = grid[0][0];
    if (PIPES[startCell.type][startCell.rot][3] !== 1) return false;

    while (stack.length > 0) {
      const [r, c] = stack.pop();
      const pipe = PIPES[grid[r][c].type][grid[r][c].rot];

      // End condition: reached 3,3 AND it connects to the right output
      if (r === 3 && c === 3 && pipe[1] === 1) return true;

      const neighbors = [
        { dr: -1, dc: 0, bit: 0, opp: 2 }, // Up
        { dr: 0, dc: 1, bit: 1, opp: 3 },  // Right
        { dr: 1, dc: 0, bit: 2, opp: 0 },  // Down
        { dr: 0, dc: -1, bit: 3, opp: 1 }  // Left
      ];

      for (const { dr, dc, bit, opp } of neighbors) {
        if (pipe[bit] === 1) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < 4 && nc >= 0 && nc < 4 && !visited[nr][nc]) {
            const nextPipe = PIPES[grid[nr][nc].type][grid[nr][nc].rot];
            if (nextPipe[opp] === 1) {
              visited[nr][nc] = true;
              stack.push([nr, nc]);
            }
          }
        }
      }
    }
    return false;
  };

  useEffect(() => {
    if (checkConnection()) setIsSolved(true);
  }, [grid]);

  return (
    <div className="pipe-game-overlay">
      <div className="game-header">NET-BRIDGE INTERFACE // CALIBRATION</div>
      <div className={`pipe-grid ${isSolved ? 'solved' : ''}`}>
        <div className="start-node">IN</div>
        {grid.map((row, r) => (
          <div key={r} className="pipe-row">
            {row.map((cell, c) => (
              <div
                key={c}
                className={`pipe-cell ${cell.type === 'C' ? 'corner' : ''}`}
                onClick={() => rotate(r, c)}
              >
                {CHARS[cell.type][cell.rot]}
              </div>
            ))}
          </div>
        ))}
        <div className="end-node">OUT</div>
      </div>

      <div className="game-footer">
        {isSolved ? (
          <button className="success" onClick={onComplete}>CONNECTION SECURE - PROCEED</button>
        ) : (
          <span className="status-text blink">AWAITING CONNECTION... POPROWADŹ SYGNAŁ OD IN DO OUT</span>
        )}
      </div>

      <style>{`
        .pipe-game-overlay {
          display: flex;
          flex-direction: column;
          align-items: center;
          background: rgba(0, 0, 0, 0.9);
          height: 100%;
          padding: 20px;
          border: 1px dashed var(--amber-neon);
          position: relative;
        }
        .game-header {
          color: var(--amber-neon);
          font-weight: bold;
          margin-bottom: 20px;
          text-shadow: 0 0 10px var(--amber-glow);
        }
        .pipe-grid {
          position: relative;
          display: grid;
          gap: 10px;
          background: #111;
          padding: 20px 40px;
          border: 2px solid #333;
          transition: border-color 0.3s;
        }
        .pipe-grid.solved {
          border-color: var(--green-neon);
          box-shadow: 0 0 20px var(--green-glow);
        }
        .start-node, .end-node {
          position: absolute;
          top: 35px;
          background: var(--amber-neon);
          color: #000;
          padding: 5px;
          font-weight: bold;
          font-size: 0.7rem;
        }
        .start-node { left: -5px; }
        .end-node { bottom: 35px; right: -5px; top: auto; }
        .pipe-row {
          display: flex;
          gap: 10px;
        }
        .pipe-cell {
          width: 50px;
          height: 50px;
          background: #222;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2.5rem;
          color: #888;
          cursor: pointer;
          border: 1px solid #444;
          transition: 0.1s;
          user-select: none;
        }
        .pipe-cell:hover {
          background: #333;
          border-color: var(--amber-neon);
          color: var(--amber-neon);
        }
        .solved .pipe-cell {
          color: var(--green-neon);
        }
        .game-footer {
           margin-top: 20px;
           height: 40px;
           display: flex;
           align-items: center;
        }
        .status-text {
           color: var(--red-neon);
        }
        .blink {
           animation: blinker 1s linear infinite;
        }
        @keyframes blinker {
           50% { opacity: 0; }
        }
        button.success {
          padding: 10px 20px;
          background: var(--green-neon);
          border: none;
          color: #000;
          font-family: inherit;
          font-weight: bold;
          cursor: pointer;
          box-shadow: 0 0 10px var(--green-glow);
        }
        button.success:hover {
          background: #fff;
        }
      `}</style>
    </div>
  );
};

export default PipeGame;
