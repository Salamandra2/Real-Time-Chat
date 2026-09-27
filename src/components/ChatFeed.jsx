import React, { useEffect, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import { ChatBubble } from './ChatBubble';
import { TypingIndicator } from './TypingIndicator';

export const ChatFeed = ({ messages, myId, typingUser }) => {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUser]);

  return (
    <div className="flex-1 p-6 overflow-y-auto flex flex-col gap-3.5 scroll-smooth">
      <AnimatePresence initial={false}>
        {messages.map((msg, index) => (
          <ChatBubble 
            key={msg.msgId || index} 
            message={msg} 
            isMe={msg.id === myId} 
          />
        ))}
      </AnimatePresence>
      
      {typingUser && (
        <TypingIndicator sender={typingUser} />
      )}
      
      <div ref={bottomRef} />
    </div>
  );
};