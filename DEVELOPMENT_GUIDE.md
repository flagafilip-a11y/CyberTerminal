# Cyber6 Development Guide: AI Coding Instructions

This document provides a technical roadmap for implementing the Cyber6 interactive story. Follow these instructions to maintain consistency in the Ghost in the Shell aesthetic and gameplay mechanics.

## 1. Technical Stack
- **Framework:** React (via Vite)
- **Styling:** Vanilla CSS (no Tailwind unless explicitly asked)
- **State:** React Context or a simple custom hook for game state.
- **Animations:** CSS transitions and keyframes for glitch/CRT effects.

## 2. Project Structure
```text
/src
  /components
    /Layout       - Main split-pane container
    /Messenger    - Chat interface (Ghost-Line)
    /Terminal     - Command-line interface & parser
    /Minigames    - Specific puzzle components (Pipes, FreqTune, etc.)
  /data
    story.json    - Narrative nodes and triggers
  /hooks
    useGame.js    - Global state (Credits, Temp, Cache, CurrentNode)
  /styles
    index.css     - GitS Design System (CSS Variables)
```

## 3. Design System (GitS Aesthetic)
- **Colors:**
  - Background: `#0a0b0d` (Deep charcoal)
  - Primary: `#00ff41` (Matrix green / tactical green)
  - Accent: `#ffaa00` (Military amber)
  - Danger: `#ff2d55` (Neon red/crimson)
- **Effects:**
  - Add a persistent scanline overlay (`::after` on body).
  - Use `text-shadow` for subtle neon glow.
  - Implement a `glitch` animation for Witek-Omega interference.

## 4. State Management Requirements
The `GameStore` must track:
- `credits`: Numerical currency.
- `temp`: System temperature (0-100).
- `cache`: Memory usage (0-100).
- `ping`: Latency (ms).
- `chatLog`: Array of messages from Flager/Kondzio.
- `terminalLog`: List of command outputs.
- `gameState`: 'narrative' | 'hacking' | 'combat'.

## 5. Implementation Rules
1. **Messenger Typing Effect:** Messages from Flager should not appear instantly. Use a `useEffect` to "stream" text byte-by-byte.
2. **Terminal Parser:** Create a function that maps string inputs (e.g., `scan`) to state changes or minigame triggers.
3. **Mini-game Integration:** When a minigame is active, it should overlay the Terminal area. Success in a minigame must trigger a specific callback to advance the `story.json` node.
4. **Narrative Triggers:** Some messages in the Messenger should be blocked until a specific Terminal command is executed.

## 6. Component-Specific Details
### Terminal (Pipe Game)
- Use a 2D array for the grid. Each cell is an object `{ type: 'I' | 'L' | 'T', rotation: 0|90|180|270 }`.
- Algorithm: Simple DFS to check if a path exists from start to end.

### Frequency Tuner
- Use two `<canvas>` or SVG elements.
- One static wave (target), one interactive wave (controlled by user).
- Compare `frequency` and `amplitude` props to determine "lock-on".
