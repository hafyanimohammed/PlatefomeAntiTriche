import React, { useState, useRef, useEffect, useCallback } from 'react';
import { FaCommentDots, FaTimes, FaPaperPlane, FaRobot, FaUser, FaPlus, FaExpandAlt, FaCompressAlt, FaHistory, FaChevronLeft } from 'react-icons/fa';
import './FloatingChatBot.css';
import { chatWithAI } from '../api/examApi';

const WELCOME_MESSAGE = { 
  role: 'assistant', 
  content: 'Bonjour ! Je suis votre assistant IA. Comment puis-je vous aider avec vos examens aujourd\'hui ?' 
};

const MIN_WIDTH = 320;
const MIN_HEIGHT = 400;
const MAX_WIDTH = 800;
const MAX_HEIGHT = 800;

const FloatingChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [dimensions, setDimensions] = useState({ width: 350, height: 500 });
  const [resizeHandle, setResizeHandle] = useState(null); // 'tl', 'tr', 'bl', 'br'
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 30, y: window.innerHeight - 550 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  
  // Sessions Management
  const [sessions, setSessions] = useState(() => {
    const saved = localStorage.getItem('chat_sessions');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [currentSessionId, setCurrentSessionId] = useState(() => {
    return localStorage.getItem('current_session_id') || Date.now().toString();
  });

  const [messages, setMessages] = useState(() => {
    const savedMessages = localStorage.getItem(`messages_${currentSessionId}`);
    return savedMessages ? JSON.parse(savedMessages) : [WELCOME_MESSAGE];
  });

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const windowRef = useRef(null);

  const toggleChat = () => {
    if (!isOpen) {
      setPosition({ x: position.x, y: Math.max(20, Math.min(window.innerHeight - dimensions.height - 20, position.y)) });
    }
    setIsOpen(!isOpen);
  };
  
  const toggleExpand = (e) => {
    e.stopPropagation();
    if (!isExpanded) {
      setDimensions({ width: 600, height: 700 });
      // Adjust Y if it goes off screen
      setPosition(prev => ({ ...prev, y: Math.max(20, prev.y - 100) }));
    } else {
      setDimensions({ width: 350, height: 500 });
    }
    setIsExpanded(!isExpanded);
  };

  const handleNewChat = (e) => {
    if (e) e.stopPropagation();
    
    if (messages.length > 1) {
      const title = messages[1].content.substring(0, 30) + "...";
      const newSession = {
        id: currentSessionId,
        title: title,
        timestamp: new Date().toLocaleString(),
        messages: messages
      };
      
      const updatedSessions = [newSession, ...sessions.filter(s => s.id !== currentSessionId)].slice(0, 10);
      setSessions(updatedSessions);
      localStorage.setItem('chat_sessions', JSON.stringify(updatedSessions));
    }

    const newId = Date.now().toString();
    setCurrentSessionId(newId);
    setMessages([WELCOME_MESSAGE]);
    localStorage.setItem('current_session_id', newId);
    setShowHistory(false);
  };

  const loadSession = (session) => {
    setCurrentSessionId(session.id);
    setMessages(session.messages);
    localStorage.setItem('current_session_id', session.id);
    setShowHistory(false);
  };

  // Resize logic
  const startResizing = (e, handle) => {
    e.preventDefault();
    e.stopPropagation();
    setResizeHandle(handle);
  };

  const stopResizing = useCallback(() => {
    setResizeHandle(null);
  }, []);

  const resize = useCallback((e) => {
    if (resizeHandle && windowRef.current) {
      const rect = windowRef.current.getBoundingClientRect();
      let newWidth = dimensions.width;
      let newHeight = dimensions.height;
      let newX = position.x;
      let newY = position.y;

      if (resizeHandle === 'br') {
        newWidth = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, e.clientX - rect.left));
        newHeight = Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, e.clientY - rect.top));
      } else if (resizeHandle === 'tr') {
        newWidth = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, e.clientX - rect.left));
        const potentialHeight = rect.bottom - e.clientY;
        if (potentialHeight >= MIN_HEIGHT && potentialHeight <= MAX_HEIGHT) {
          newHeight = potentialHeight;
          newY = e.clientY;
        }
      } else if (resizeHandle === 'bl') {
        const potentialWidth = rect.right - e.clientX;
        if (potentialWidth >= MIN_WIDTH && potentialWidth <= MAX_WIDTH) {
          newWidth = potentialWidth;
          newX = e.clientX;
        }
        newHeight = Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, e.clientY - rect.top));
      } else if (resizeHandle === 'tl') {
        const potentialWidth = rect.right - e.clientX;
        const potentialHeight = rect.bottom - e.clientY;
        if (potentialWidth >= MIN_WIDTH && potentialWidth <= MAX_WIDTH) {
          newWidth = potentialWidth;
          newX = e.clientX;
        }
        if (potentialHeight >= MIN_HEIGHT && potentialHeight <= MAX_HEIGHT) {
          newHeight = potentialHeight;
          newY = e.clientY;
        }
      } else if (resizeHandle === 't') {
        const potentialHeight = rect.bottom - e.clientY;
        if (potentialHeight >= MIN_HEIGHT && potentialHeight <= MAX_HEIGHT) {
          newHeight = potentialHeight;
          newY = e.clientY;
        }
      } else if (resizeHandle === 'b') {
        newHeight = Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, e.clientY - rect.top));
      } else if (resizeHandle === 'l') {
        const potentialWidth = rect.right - e.clientX;
        if (potentialWidth >= MIN_WIDTH && potentialWidth <= MAX_WIDTH) {
          newWidth = potentialWidth;
          newX = e.clientX;
        }
      } else if (resizeHandle === 'r') {
        newWidth = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, e.clientX - rect.left));
      }

      setDimensions({ width: newWidth, height: newHeight });
      setPosition({ x: newX, y: newY });
    }
  }, [resizeHandle, dimensions, position]);

  // Drag logic
  const startDragging = (e) => {
    if (e.target.closest('.header-actions') || e.target.closest('.resize-handle')) return;
    
    setIsDragging(true);
    setDragOffset({
      x: e.clientX - position.x,
      y: e.clientY - position.y
    });
  };

  const stopDragging = () => {
    setIsDragging(false);
  };

  const drag = useCallback((e) => {
    if (isDragging) {
      const newX = Math.max(0, Math.min(window.innerWidth - dimensions.width, e.clientX - dragOffset.x));
      const newY = Math.max(0, Math.min(window.innerHeight - dimensions.height, e.clientY - dragOffset.y));
      setPosition({ x: newX, y: newY });
    }
  }, [isDragging, dragOffset, dimensions]);

  useEffect(() => {
    if (resizeHandle || isDragging) {
      window.addEventListener('mousemove', resizeHandle ? resize : drag);
      window.addEventListener('mouseup', resizeHandle ? stopResizing : stopDragging);
    } else {
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mousemove', drag);
      window.removeEventListener('mouseup', stopResizing);
      window.removeEventListener('mouseup', stopDragging);
    }
    return () => {
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mousemove', drag);
      window.removeEventListener('mouseup', stopResizing);
      window.removeEventListener('mouseup', stopDragging);
    };
  }, [resizeHandle, isDragging, resize, drag, stopResizing]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    localStorage.setItem(`messages_${currentSessionId}`, JSON.stringify(messages));
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen, currentSessionId]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    setIsLoading(true);

    try {
      const response = await chatWithAI(input);
      const aiResponse = { role: 'assistant', content: response };
      setMessages((prev) => [...prev, aiResponse]);
    } catch (error) {
      console.error('Erreur API Chatbot:', error);
      let errorMsg = "Désolé, je n'ai pas pu répondre. Vérifiez votre connexion.";
      setMessages((prev) => [...prev, { role: 'assistant', content: errorMsg }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`floating-chatbot-container ${isOpen ? 'open' : ''}`}>
      {!isOpen && (
        <button className="chatbot-toggle-btn" onClick={toggleChat}>
          <FaCommentDots size={24} />
        </button>
      )}

      {isOpen && (
        <div 
          ref={windowRef}
          className={`chatbot-window glassmorphism ${resizeHandle ? 'resizing' : ''} ${isDragging ? 'dragging' : ''} ${showHistory ? 'history-open' : ''}`}
          style={{ 
            width: `${dimensions.width}px`, 
            height: `${dimensions.height}px`,
            left: `${position.x}px`,
            top: `${position.y}px`,
            bottom: 'auto',
            position: 'fixed'
          }}
        >
          {/* Resize Handles */}
          <div className="resize-handle tl" onMouseDown={(e) => startResizing(e, 'tl')}></div>
          <div className="resize-handle tr" onMouseDown={(e) => startResizing(e, 'tr')}></div>
          <div className="resize-handle bl" onMouseDown={(e) => startResizing(e, 'bl')}></div>
          <div className="resize-handle br" onMouseDown={(e) => startResizing(e, 'br')}></div>
          <div className="resize-handle t" onMouseDown={(e) => startResizing(e, 't')}></div>
          <div className="resize-handle b" onMouseDown={(e) => startResizing(e, 'b')}></div>
          <div className="resize-handle l" onMouseDown={(e) => startResizing(e, 'l')}></div>
          <div className="resize-handle r" onMouseDown={(e) => startResizing(e, 'r')}></div>

          {/* History Sidebar */}
          <div className={`history-sidebar ${showHistory ? 'visible' : ''}`}>
             <div className="sidebar-header">
               <button className="back-btn" onClick={() => setShowHistory(false)}>
                 <FaChevronLeft /> Retour
               </button>
               <h4>Historique</h4>
             </div>
             <div className="history-list">
               {sessions.length === 0 ? (
                 <p className="no-history">Aucune discussion enregistrée.</p>
               ) : (
                 sessions.map(s => (
                   <div key={s.id} className={`history-item ${s.id === currentSessionId ? 'active' : ''}`} onClick={() => loadSession(s)}>
                     <span className="item-title">{s.title}</span>
                     <span className="item-date">{s.timestamp}</span>
                   </div>
                 ))
               )}
             </div>
          </div>

          <div className="chatbot-header" onMouseDown={startDragging}>
            <div className="header-info">
              <FaRobot size={20} />
              <h3>Assistant IA</h3>
            </div>
            <div className="header-actions">
              <button className="action-btn" title="Historique" onClick={() => setShowHistory(!showHistory)}>
                <FaHistory size={14} />
              </button>
              <button className="action-btn" title="Nouvelle conversation" onClick={handleNewChat}>
                <FaPlus size={14} />
              </button>
              <button className="action-btn" title={isExpanded ? "Réduire" : "Agrandir"} onClick={toggleExpand}>
                {isExpanded ? <FaCompressAlt size={14} /> : <FaExpandAlt size={14} />}
              </button>
              <button className="close-btn" title="Fermer" onClick={toggleChat}>
                <FaTimes />
              </button>
            </div>
          </div>

          <div className="chatbot-messages">
            {messages.map((msg, index) => (
              <div key={index} className={`message-bubble ${msg.role}`}>
                <div className="message-avatar">
                  {msg.role === 'assistant' ? <FaRobot /> : <FaUser />}
                </div>
                <div className="message-content">
                  {msg.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="message-bubble assistant">
                <div className="message-avatar"><FaRobot /></div>
                <div className="message-content typing-indicator">
                  <span></span><span></span><span></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form className="chatbot-input-area" onSubmit={handleSend}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Posez votre question..."
              disabled={isLoading}
            />
            <button type="submit" disabled={isLoading || !input.trim()}>
              <FaPaperPlane />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default FloatingChatBot;
