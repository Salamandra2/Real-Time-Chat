import React from 'react';
import { motion } from 'framer-motion';

export const TypingIndicator = ({ sender }) => {
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="flex items-center gap-2 px-4 py-2"
    >
      <div className="flex items-center gap-1.5">
        <div className="flex gap-1">
          {[1, 2, 3].map((i) => (
            <motion.div
              key={i}
              className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500"
              animate={{ 
                y: [0, -6, 0],
                opacity: [0.5, 1, 0.5]
              }}
              transition={{ 
                duration: 0.6, 
                repeat: Infinity, 
                delay: i * 0.15,
                ease: 'easeInOut'
              }}
            />
          ))}
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
          {sender} está digitando
        </span>
      </div>
    </motion.div>
  );
};