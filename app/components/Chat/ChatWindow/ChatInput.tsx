import { Send } from 'lucide-react';
import { motion } from 'framer-motion';

type Props = {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
};

export function ChatInput({ value, onChange, onSend }: Props) {
  const canSend = value.trim().length > 0;

  return (
    <div className="p-4 border-t border-neutral-800 bg-neutral-900">
      <div className="flex items-center gap-3">
        <motion.input
          maxLength={1000}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && canSend && onSend()}
          placeholder="Napisz wiadomość"
          className="flex-1 h-12 rounded-xl px-4 text-sm outline-none text-neutral-100
                     bg-neutral-800 placeholder:text-neutral-500"
          whileFocus={{
            backgroundColor: '#262626',
            boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.08)',
          }}
          transition={{ duration: 0.18 }}
        />
        <motion.button
          onClick={onSend}
          disabled={!canSend}
          whileTap={canSend ? { scale: 0.95 } : {}}
          className={`
            h-12 w-12 rounded-xl flex items-center justify-center
            transition-colors
            ${canSend
              ? 'bg-neutral-100 text-neutral-900 cursor-pointer hover:bg-white'
              : 'bg-neutral-700 text-neutral-500 cursor-not-allowed'
            }
          `}
        >
          <Send size={16} />
        </motion.button>
      </div>
    </div>
  );
}
