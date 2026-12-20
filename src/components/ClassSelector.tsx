import React, { useState } from 'react';
import { motion } from 'motion/react';
import { getClassById } from '../data/classes';
import { ClassIcon } from './ClassIcon';
import { ClassModal } from './ClassModal';

interface ClassSelectorProps {
  selectedClassId: string;
  onSelectClass: (classId: string) => void;
  id: string;
  disabled?: boolean;
  empty?: boolean;
  onQuickFill?: (name: string, classId: string) => void;
}

export const ClassSelector: React.FC<ClassSelectorProps> = ({ selectedClassId, onSelectClass, id, disabled, empty, onQuickFill }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const selectedClass = getClassById(selectedClassId);
  const hex = selectedClass?.hex ?? '#ffffff';

  return (
    <div id={id} className="relative inline-block w-full">
      <motion.button
        id={`${id}-trigger`}
        type="button"
        whileHover={!disabled ? { scale: 1.06 } : undefined}
        whileTap={!disabled ? { scale: 0.94 } : undefined}
        onClick={() => { if (!disabled) setIsModalOpen(true); }}
        disabled={disabled}
        className={`tooltip flex w-full items-center justify-center rounded-xl p-1.5 transition-all duration-200 ${
          disabled ? 'select-none opacity-60 cursor-default' : 'cursor-pointer hover:scale-110 active:scale-95'
        }`}
        style={{ background: 'none', border: 'none', boxShadow: 'none' }}
        data-tip={selectedClass?.name ?? 'Slot trống'}
      >
        {empty ? (
          <div className="relative flex items-center justify-center w-[26px] h-[26px] md:w-[30px] md:h-[30px]">
            <span
              className={`absolute inset-0 flex items-center justify-center transition-all duration-200 ${
                disabled ? '' : 'group-hover:opacity-0 group-hover:scale-75 group-hover:rotate-45'
              }`}
              style={{ color: 'rgba(255,255,255,0.28)', fontSize: 22, fontWeight: 800, lineHeight: 1, fontFamily: 'sans-serif' }}
            >?</span>
            {!disabled && (
              <span
                className="absolute inset-0 flex items-center justify-center opacity-0 scale-50 transition-all duration-200 group-hover:opacity-100 group-hover:scale-105 text-white/90"
                style={{ fontSize: 24, fontWeight: 700, lineHeight: 1, fontFamily: 'sans-serif' }}
              >+</span>
            )}
          </div>
        ) : (
          <motion.div
            key={selectedClassId}
            initial={{ scale: 0.65, opacity: 0, rotate: -10 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 22 }}
            className="flex items-center justify-center"
          >
            <ClassIcon name={selectedClass?.iconName || 'HelpCircle'} size={26} className="md:hidden" />
            <ClassIcon name={selectedClass?.iconName || 'HelpCircle'} size={30} className="hidden md:block" />
          </motion.div>
        )}
      </motion.button>

      <ClassModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSelectClass={onSelectClass}
        selectedClassId={selectedClassId}
        onQuickFill={onQuickFill}
      />
    </div>
  );
};
