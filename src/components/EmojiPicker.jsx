import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const EMOJI_CATEGORIES = {
  '😀': ['😀','😃','😄','😁','😆','😅','🤣','😂','🙂','😊','😇','🥰','😍','🤩','😘','😗','☺️','😚','😙','😋','😛','😜','🤪','😝','🤑','🤗','🤭','🤫','🤔','😐','😑','😶','😏','😒','🙄','😬','🤥','😌','😔','😪','🤤','😴','😷','🤒','🤕','🤢','🤮','🤧','🥵','🥶','🥴','😵','🤯','🤠','🥳','😎','🤓','🧐','😕','😟','🙁','☹️','😮','😯','😲','😳','🥺','😦','😧','😨','😰','😥','😢','😭','😱','😖','😣','😞','😓','😩','😫','🥱','😤','😡','😠','🤬','😈','👿','💀','☠️','💩','🤡','👹','👺','👻','👽','👾','🤖'],
  '👍': ['👍','👎','👌','✌️','🤞','🤟','🤘','🤙','👈','👉','👆','👇','☝️','✋','🤚','🖐️','🖖','👋','🤚','👏','🙌','👐','🤲','🤝','🙏','✍️','💅','🤳','💪','🦾','🦵','🦿','🦾','🧠','🦷','🦴','👀','👁️','👃','👂','🦻','👶','🧒','👦','👧','🧑','👱‍♀️','👱‍♂️','👩','👨','🧓','👴','👵','🙍‍♀️','🙍‍♂️','🙎‍♀️','🙎‍♂️','🙅‍♀️','🙅‍♂️','🙆‍♀️','🙆‍♂️','💁‍♀️','💁‍♂️','🙋‍♀️','🙋‍♂️','🙇‍♀️','🙇‍♂️','🤦‍♀️','🤦‍♂️','🤷‍♀️','🤷‍♂️'],
  '❤️': ['❤️','🧡','💛','💚','💙','💜','🤎','🖤','🤍','💔','❣️','💕','💞','💓','💗','💖','💘','💝','💟','☮️','✝️','☪️','🕉️','☸️','✡️','🔯','🕎','☯️','☦️','🛐','⛎','♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓','⛔','🚫','💯','💢','♨️','🚷','🚯','🚳','🚱','🔞','📵','🚭','❌','⭕','🛑','❗','❕','❓','❔','‼️','⁉️','🔅','🔆','🚪','🚽','🛗','🚹','🚺','🚻','🚼','🛂','🛃','🛄','🛅','⚠️','🚸','⛔','🚫','💯','💢','♨️'],
  '🎉': ['🎉','🎊','🎈','🎁','🎀','🎄','🎃','🎅','🤶','🎄','🎁','🎀','🏆','🏅','🥇','🥈','🥉','🏅','🏆','🏅','🥇','🥈','🥉','⚽','🏀','🏈','⚾','🥎','🎾','🏐','🏉','🥏','🎱','🪀','🏓','🏸','🏒','🏑','🥍','🏏','🪃','🥅','⛳','🏌️','🏌️‍♀️','🏌️‍♂️','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏','🏏'],
  '🍎': ['🍎','🍏','🍊','🍋','🍌','🍉','🍇','🍓','🫐','🍈','🍒','🍑','🥭','🍍','🥥','🥝','🍅','🍆','🥑','🥦','🥬','🥒','🌶️','🫑','🌽','🥕','🫒','🧄','🧅','🥔','🍠','🥐','🥯','🍞','🥖','🥨','🧀','🥚','🍳','🥞','🥓','🥩','🍗','🍖','🦴','🌭','🍔','🍟','🍕','🥪','🥙','🧆','🌮','🌯','🫔','🥗','🥘','🍲','🥣','🍜','🍝','🍠','🍣','🍤','🍙','🍚','🍘','🍥','🥮','🍡','🍢','🍱','🍛','🍣','🍤','🍙','🍚','🍘','🍥','🥮','🍡','🍢','🍱','🍛'],
  '🚗': ['🚗','🚕','🚙','🚌','🚎','🏎️','🚓','🚑','🚒','🚐','🛻','🚚','🚛','🚜','🦯','🦽','🦼','🛴','🚲','🛵','🏍️','🛺','✈️','🛫','🛬','🛩️','🪂','🛰️','🚀','🛸','🚁','🛶','⛵','🚤','🛥️','🛳️','⛴️','🚢','⚓','⛽','🚧','🚦','🚥','🚏','🗺️','🗿','🗽','🗼','🏰','🏯','🏟️','🎠','🎡','⛲','⛱️','🏖️','🏝️','🏜️','🌋','🗻','🏔️','🏕️','⛺','🏖️','🏝️','🏜️','🌋','🗻','🏔️','🏕️','⛺','🏖️','🏝️','🏜️','🌋','🗻','🏔️']
};

const CATEGORY_LABELS = {
  '😀': 'Smileys',
  '👍': 'Gestos',
  '❤️': 'Corações',
  '🎉': 'Festas',
  '🍎': 'Comida',
  '🚗': 'Viagem'
};

export const EmojiPicker = ({ onSelect, onClose }) => {
  const [activeCategory, setActiveCategory] = useState('😀');
  const [searchQuery, setSearchQuery] = useState('');
  const pickerRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    searchRef.current?.focus();
    const handleClickOutside = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const allEmojis = Object.values(EMOJI_CATEGORIES).flat();
  const filteredEmojis = searchQuery 
    ? allEmojis.filter(e => e.includes(searchQuery) || e.toLowerCase().includes(searchQuery.toLowerCase()))
    : EMOJI_CATEGORIES[activeCategory];

  const handleEmojiClick = (emoji) => {
    onSelect(emoji);
    onClose();
  };

  return (
    <motion.div
      ref={pickerRef}
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.95 }}
      transition={{ duration: 0.15 }}
      className="fixed bottom-24 left-6 z-50 w-80 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl backdrop-saturate-150 border border-white/30 dark:border-slate-700/50 rounded-2xl shadow-[0_20px_60px_-10px_rgba(0,0,0,0.3)] overflow-hidden"
    >
      <div className="p-3 border-b border-white/20 dark:border-slate-700/50 flex gap-2">
        <div className="flex-1 relative">
          <input
            ref={searchRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar emoji..."
            className="w-full bg-white/50 dark:bg-slate-800/50 border border-white/30 dark:border-slate-600/50 text-slate-900 dark:text-white placeholder-slate-400 text-xs rounded-xl px-3 py-2 outline-none focus:border-indigo-500/50 pl-9"
          />
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors" aria-label="Fechar">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="flex gap-1 p-2 border-b border-white/20 dark:border-slate-700/50 overflow-x-auto scrollbar-hide">
        {Object.keys(EMOJI_CATEGORIES).map((cat) => (
          <button
            key={cat}
            onClick={() => { setActiveCategory(cat); setSearchQuery(''); }}
            className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-base transition-all duration-200 ${
              activeCategory === cat
                ? 'bg-indigo-600 text-white shadow-lg'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-white/50 dark:hover:bg-slate-800/50'
            }`}
            title={CATEGORY_LABELS[cat]}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="max-h-64 overflow-y-auto p-3 scrollbar-hide">
        <AnimatePresence mode="popLayout">
          {searchQuery ? (
            <div key="search" className="grid grid-cols-8 gap-1">
              {filteredEmojis.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => handleEmojiClick(emoji)}
                  className="p-2 text-2xl hover:scale-125 hover:bg-white/50 dark:hover:bg-slate-800/50 rounded-xl transition-all duration-150 active:scale-110"
                >
                  {emoji}
                </button>
              ))}
            </div>
          ) : (
            <div key={activeCategory} className="grid grid-cols-8 gap-1">
              {filteredEmojis.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => handleEmojiClick(emoji)}
                  className="p-2 text-2xl hover:scale-125 hover:bg-white/50 dark:hover:bg-slate-800/50 rounded-xl transition-all duration-150 active:scale-110"
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};