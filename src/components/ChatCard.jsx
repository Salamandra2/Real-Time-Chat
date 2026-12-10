import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChatFeed } from './ChatFeed';
import { EmojiPicker } from './EmojiPicker';
import { sounds } from '../utils/audio';

export const ChatCard = ({ 
  title, 
  port, 
  accentColor = 'indigo', 
  defaultNickname = 'DevUser',
  initialConnected = false 
}) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(initialConnected);
  const [nickname, setNickname] = useState(defaultNickname);
  const [text, setText] = useState('');
  const [messages, setMessages] = useState([]);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [typingUser, setTypingUser] = useState(null);
  const [typingTimeout, setTypingTimeout] = useState(null);
  const [error, setError] = useState(null);
  const [reconnecting, setReconnecting] = useState(false);

  const myId = useRef(Math.random().toString(36).substring(2, 9)).current;
  const socketRef = useRef(null);
  const typingSentRef = useRef(false);
  const reconnectIntervalRef = useRef(null);
  const WS_BASE_URL = import.meta.env.VITE_WS_BASE_URL || 'ws://localhost';
  const AUTH_TOKEN = import.meta.env.VITE_AUTH_TOKEN || '';
  const MAX_RECONNECT_ATTEMPTS = 5;

  const ACCENT_STYLES = {
    indigo: { 
      primary: 'bg-indigo-600/80 hover:bg-indigo-600 border-indigo-400/30',
      dot: 'bg-indigo-400',
      glow: 'shadow-[0_0_10px_rgba(99,102,241,0.8)]'
    },
    purple: { 
      primary: 'bg-purple-600/80 hover:bg-purple-600 border-purple-400/30',
      dot: 'bg-purple-400',
      glow: 'shadow-[0_0_10px_rgba(168,85,247,0.8)]'
    },
    emerald: { 
      primary: 'bg-emerald-600/80 hover:bg-emerald-600 border-emerald-400/30',
      dot: 'bg-emerald-400',
      glow: 'shadow-[0_0_10px_rgba(16,185,129,0.8)]'
    },
    rose: { 
      primary: 'bg-rose-600/80 hover:bg-rose-600 border-rose-400/30',
      dot: 'bg-rose-400',
      glow: 'shadow-[0_0_10px_rgba(251,113,133,0.8)]'
    }
  };

  const style = ACCENT_STYLES[accentColor] || ACCENT_STYLES.indigo;

  const sendTypingStatus = useCallback((isTyping) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({
        type: 'typing',
        isTyping,
        sender: nickname,
        id: myId
      }));
    }
  }, [nickname]);

  const handleTyping = useCallback(() => {
    if (!typingSentRef.current) {
      typingSentRef.current = true;
      sendTypingStatus(true);
    }
    
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    
    typingTimeout.current = setTimeout(() => {
      typingSentRef.current = false;
      sendTypingStatus(false);
    }, 2000);
  }, [sendTypingStatus]);

  const toggleConnection = () => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.close();
      return;
    }

    const wsUrl = `${WS_BASE_URL}:${port}${AUTH_TOKEN ? `?token=${AUTH_TOKEN}` : ''}`;
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      setIsConnected(true);
      setError(null);
      setReconnecting(false);
      if (reconnectIntervalRef.current) {
        clearInterval(reconnectIntervalRef.current);
        reconnectIntervalRef.current = null;
      }
      setSocket(ws);
      socketRef.current = ws;
      sounds.playSend();
    };

    ws.onerror = (err) => {
      console.error(`[WebSocket] Erro na porta ${port}:`, err.message);
      setError(`Erro de conexão na porta ${port}`);
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        if (data.type === 'typing') {
          if (data.isTyping && data.id !== myId) {
            setTypingUser(data.sender);
          } else if (!data.isTyping && data.id !== myId) {
            setTypingUser(null);
          }
          return;
        }

        const messageWithTimestamp = {
          ...data,
          timestamp: data.timestamp || Date.now()
        };
        
        setMessages((prev) => [...prev, messageWithTimestamp]);

        if (data.id === myId) {
          sounds.playSend();
        } else {
          sounds.playReceive();
        }
      } catch (e) {
        const fallbackMsg = { 
          sender: 'Anônimo', 
          text: event.data, 
          id: 'other', 
          msgId: Date.now(),
          timestamp: Date.now()
        };
        setMessages((prev) => [...prev, fallbackMsg]);
        sounds.playReceive();
      }
    };

    ws.onclose = () => {
      setIsConnected(false);
      setSocket(null);
      socketRef.current = null;
      setTypingUser(null);
      sounds.playReceive();

      // Reconexão automática apenas se o usuário não desconectou manualmente
      if (!error) {
        scheduleReconnect();
      }
    };
  };

  useEffect(() => {
    return () => {
      if (reconnectIntervalRef.current) {
        clearInterval(reconnectIntervalRef.current);
      }
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, []);

  const scheduleReconnect = () => {
    if (reconnectIntervalRef.current) return;
    let attempts = 0;
    setReconnecting(true);
    reconnectIntervalRef.current = setInterval(() => {
      attempts += 1;
      if (attempts > MAX_RECONNECT_ATTEMPTS) {
        clearInterval(reconnectIntervalRef.current);
        reconnectIntervalRef.current = null;
        setReconnecting(false);
        setError('Não foi possível reconectar após várias tentativas.');
        return;
      }
      setError(`Reconectando... tentativa ${attempts}/${MAX_RECONNECT_ATTEMPTS}`);
      toggleConnection();
    }, 3000);
  };

  const sendMessage = () => {
    if (!text.trim() || !socket || socket.readyState !== WebSocket.OPEN) return;

    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingSentRef.current = false;
    sendTypingStatus(false);

    const payload = JSON.stringify({
      msgId: Date.now() + Math.random().toString(36).substring(2, 5),
      id: myId,
      sender: nickname || 'DevUser',
      text: text.trim(),
      timestamp: Date.now()
    });

    socket.send(payload);
    setText('');
    setShowEmojiPicker(false);
  };

  const addEmoji = (emoji) => {
    setText(prev => prev + emoji);
    handleTyping();
  };

  const handleInputChange = (e) => {
    setText(e.target.value);
    handleTyping();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="relative w-full max-w-[480px] h-[90vh] max-h-[720px] mx-4 flex flex-col overflow-hidden
                bg-white/60 dark:bg-black/60 backdrop-blur-2xl backdrop-saturate-150
                border border-white/40 dark:border-white/10
                shadow-[0_8px_32px_0_rgba(0,0,0,0.25)]
                rounded-[24px]
                transition-all duration-300 ease-out
                hover:border-white/60 dark:hover:border-white/20
                hover:shadow-[0_12px_40px_0_rgba(0,0,0,0.35)]">
      
      {/* Top Bar / Header */}
      <div className="px-6 py-4 bg-white/20 dark:bg-white/5 border-b border-white/20 dark:border-white/10 flex justify-between items-center">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">{title}</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Arquitetura Distribuída com Redis</p>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
          <span className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${isConnected ? `${style.dot} ${style.glow}` : 'bg-rose-500'}`} />
          <span>{isConnected ? `Online (Node :${port})` : reconnecting ? 'Reconectando...' : 'Desconectado'}</span>
          {error && (
            <span className="text-[10px] text-rose-500 dark:text-rose-400 ml-1">⚠ {error}</span>
          )}
          <span className="text-[2px] text-slate-500 ms-2 opacity-70">•</span>
          <span className="text-[2px] text-slate-500 dark:text-slate-400 ms-1">{isConnected ? `Room${Math.abs(myId % 10)}` : ''}</span>
        </div>
      </div>

      {/* Config Bar */}
      <div className="px-6 py-3 bg-white/10 dark:bg-white/[0.02] border-b border-white/10 flex gap-2.5">
        <input 
          type="text" 
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          placeholder="Apelido..." 
          className="flex-1 bg-white/50 dark:bg-white/5 border border-white/30 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 text-xs rounded-xl px-3 py-2 outline-none focus:border-indigo-500/50 transition-all" 
        />
        
        <button 
          onClick={toggleConnection}
          className={`${style.primary} text-white font-medium text-xs rounded-xl px-4 py-2 border transition-all duration-200 active:scale-95`}
        >
          {isConnected ? 'Sair' : 'Conectar'}
        </button>
      </div>

      {/* Feed de Mensagens */}
      <ChatFeed messages={messages} myId={myId} typingUser={typingUser} />

      {/* Input Footer */}
      <div className="relative p-4 bg-white/20 dark:bg-white/5 border-t border-white/20 dark:border-white/10 flex gap-2.5">
        <div className="relative flex-1 flex items-center">
          <button
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className="p-2 text-2xl hover:scale-110 transition-transform mr-2 flex-shrink-0"
            aria-label="Emojis"
          >
            😊
          </button>
          
          <input 
            type="text" 
            value={text}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            disabled={!isConnected}
            placeholder="Digite uma mensagem..." 
            className="flex-1 bg-white/50 dark:bg-white/5 border border-white/30 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 text-sm rounded-xl px-4 py-2.5 outline-none focus:border-indigo-500/50 transition-all disabled:opacity-40 disabled:cursor-not-allowed pr-12" 
          />
        </div>
        
        <button 
          onClick={sendMessage}
          disabled={!isConnected || !text.trim()}
          className={`${style.primary} text-white font-medium text-sm rounded-xl px-5 py-2.5 border transition-all duration-200 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0`}
        >
          Enviar
        </button>

        {showEmojiPicker && (
          <EmojiPicker 
            onSelect={addEmoji}
            onClose={() => setShowEmojiPicker(false)}
          />
        )}
      </div>
    </div>
  );
};