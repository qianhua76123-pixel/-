import { motion } from 'framer-motion';

interface JudgePanelProps {
  onJudgeReal: () => void;
  onJudgeFake: () => void;
  disabled?: boolean;
}

export default function JudgePanel({
  onJudgeReal,
  onJudgeFake,
  disabled = false,
}: JudgePanelProps) {
  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="flex gap-4 justify-center p-4"
    >
      {/* 真品按钮 */}
      <motion.button
        whileHover={!disabled ? { scale: 1.05 } : {}}
        whileTap={!disabled ? { scale: 0.95 } : {}}
        onClick={onJudgeReal}
        disabled={disabled}
        className={`flex-1 max-w-[200px] py-4 px-6 rounded-lg 
                   font-display text-lg border-2 
                   transition-all flex items-center justify-center gap-2
                   ${
                     disabled
                       ? 'bg-gray-300 text-gray-500 border-gray-400 cursor-not-allowed'
                       : 'bg-parchment text-forest border-forest hover:bg-forest hover:text-parchment hover:shadow-gold'
                   }`}
      >
        <span className="text-2xl">✅</span>
        <span>这是真品</span>
      </motion.button>

      {/* 赝品按钮 */}
      <motion.button
        whileHover={!disabled ? { scale: 1.05 } : {}}
        whileTap={!disabled ? { scale: 0.95 } : {}}
        onClick={onJudgeFake}
        disabled={disabled}
        className={`flex-1 max-w-[200px] py-4 px-6 rounded-lg 
                   font-display text-lg border-2 
                   transition-all flex items-center justify-center gap-2
                   ${
                     disabled
                       ? 'bg-gray-300 text-gray-500 border-gray-400 cursor-not-allowed'
                       : 'bg-parchment text-vermilion border-vermilion hover:bg-vermilion hover:text-parchment hover:shadow-gold'
                   }`}
      >
        <span className="text-2xl">❌</span>
        <span>这是赝品</span>
      </motion.button>
    </motion.div>
  );
}
