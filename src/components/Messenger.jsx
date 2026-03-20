import React, { useState, useEffect, useRef } from 'react';
import './Messenger.css';
import storyData from '../data/story.json';

const Messenger = ({ stats, setStats, completedTask, setGlitchActive }) => {
  const [messages, setMessages] = useState([]);
  const [typing, setTyping] = useState(false);
  const [choices, setChoices] = useState([]);
  const [currentNodeId, setCurrentNodeId] = useState('intro');
  const scrollRef = useRef(null);
  const audioRef = useRef(new Audio());

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, choices, typing]);

  const playVoice = (src) => {
    if (src) {
      audioRef.current.src = src;
      audioRef.current.volume = 1.0;
      audioRef.current.play().catch(e => console.warn("Audio autoplay policy blocked playback", e));
    }
  };

  const addMessage = (sender, text, audioUrl = null) => {
    if (audioUrl) playVoice(audioUrl);
    setMessages(prev => [...prev, { id: Date.now() + Math.random(), sender, text, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
  };

  // Node processing engine
  useEffect(() => {
    // In rare fast-reloads, avoid issues
    if (!currentNodeId) return;

    // Use current state of storyData import
    const node = storyData.nodes.find(n => n.id === currentNodeId);
    if (!node) return;

    if (node.id.startsWith('chap3') && node.id !== 'chap3_done') {
        if (setGlitchActive) setGlitchActive(true);
    } else {
        if (setGlitchActive) setGlitchActive(false);
    }

    let waitTime = messages.length === 0 ? 0 : 2000;
    
    setChoices([]);
    if (waitTime > 0) setTyping(true);

    const timer = setTimeout(() => {
        setTyping(false);
        addMessage(node.sender, node.text, node.audio);

        if (node.requiresTerminal) {
            // Keep waiting for terminal
        } else if (node.choices) {
            setChoices(node.choices);
        } else if (node.next) {
            setTyping(true);
            setTimeout(() => {
               setCurrentNodeId(node.next);
            }, 4000); // Wait 4 seconds for audio to play
        }
    }, waitTime);

    return () => clearTimeout(timer);
  }, [currentNodeId]);

  // Terminal task unlocker
  useEffect(() => {
    if (completedTask) {
       const node = storyData.nodes.find(n => n.id === currentNodeId);
       if (node && node.requiresTerminal === completedTask) {
           addMessage('Terminal', `LOG: TASK [${completedTask.toUpperCase()}] COMPLETED.`);
           if (node.next) {
              setTyping(true);
              setTimeout(() => {
                 setTyping(false);
                 setCurrentNodeId(node.next);
              }, 1500);
           }
       }
    }
  }, [completedTask, currentNodeId]);

  const handleChoice = (choice) => {
    addMessage('Fagatka', choice.text, choice.audio);
    setChoices([]);
    setTyping(true);
    setTimeout(() => {
        setTyping(false);
        if (choice.next) {
           setCurrentNodeId(choice.next);
        }
    }, 2500); // Wait 2.5s for audio choice to play
  };

  return (
    <div className="messenger-container">
      <div className="messages-list" ref={scrollRef}>
        {messages.map(msg => (
          <div key={msg.id} className={`message-bubble ${msg.sender === 'Flager' ? 'flager' : 'fagatka'}`}>
            <div className="message-meta">
              <span className="sender">{msg.sender}</span>
              <span className="time">{msg.time}</span>
            </div>
            <div className="message-text">{msg.text}</div>
          </div>
        ))}
        {typing && <div className="typing">FLAGER_WRITING_LOGS...</div>}
      </div>
      <div className="messenger-actions">
        {choices && choices.map((c, i) => (
           <button key={i} onClick={() => handleChoice(c)}>{c.text}</button>
        ))}
      </div>
    </div>
  );
};

export default Messenger;
