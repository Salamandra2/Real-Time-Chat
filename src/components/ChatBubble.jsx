import { motion, AnimatePresence } from 'framer-motion';
import { sounds } from '../utils/audio';

const containerVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.9 },
  visible: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -20, scale: 0.95 }
};

const bubbleVariants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.85 }
};

export const ChatBubble = ({ message, isMe }) => {
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  const time = message.timestamp ? formatTime(message.timestamp) : '';

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={`flex flex-col gap-1 ${isMe ? 'items-end' : 'items-start'}`}
    >
      <motion.div
        variants={bubbleVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        transition={{ duration: 0.25, delay: 0.05, ease: 'easeOut' }}
        className={`max-w-[80%] px-4 py-2.5 rounded-2xl shadow-lg ${
          isMe
            ? 'bg-gradient-to-br from-indigo-600 to-indigo-500 text-white rounded-br-none'
            : 'bg-white/80 dark:bg-slate-800/80 text-slate-900 dark:text-white rounded-bl-none border border-white/20 dark:border-slate-700/50'
        }`}
      >
        <div className="flex items-baseline gap-2 mb-1">
          {!isMe && (
            <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
              {message.sender || 'Anônimo'}
            </span>
          )}
        </div>
        <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
          {message.text}
        </p>
      </motion.div>
      <div className="flex items-center gap-1.5 text-[10px] text-slate-400 dark:text-slate-500">
        {time && <span>{time}</span>}
        {isMe && (
          <span className="flex items-center">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
            </svg>
          </span>
        )}
      </div>
    </motion.div>
  );
};