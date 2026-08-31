'use client';

import React, { useEffect, useCallback } from 'react';
import { Delete, CornerDownLeft, XCircle } from 'lucide-react';
import { sounds } from '@/lib/utils/audio';

interface KeypadProps {
  onKeyPress: (key: string) => void;
  onClear: () => void;
  onCancel: () => void;
  onEnter: () => void;
  disabled?: boolean;
}

export const Keypad: React.FC<KeypadProps> = ({
  onKeyPress,
  onClear,
  onCancel,
  onEnter,
  disabled = false,
}) => {
  const handleNumClick = (num: string) => {
    if (disabled) return;
    sounds.playKeypadBeep();
    onKeyPress(num);
  };

  const handleClearClick = () => {
    if (disabled) return;
    sounds.playKeypadBeep(800, 0.08);
    onClear();
  };

  const handleCancelClick = () => {
    if (disabled) return;
    sounds.playKeypadBeep(500, 0.1);
    onCancel();
  };

  const handleEnterClick = () => {
    if (disabled) return;
    sounds.playKeypadBeep(1400, 0.08);
    onEnter();
  };

  // Keyboard shortcut listener
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (disabled) return;

      if (/^[0-9]$/.test(e.key)) {
        sounds.playKeypadBeep();
        onKeyPress(e.key);
      } else if (e.key === 'Backspace') {
        sounds.playKeypadBeep(800, 0.08);
        onClear();
      } else if (e.key === 'Enter') {
        sounds.playKeypadBeep(1400, 0.08);
        onEnter();
      } else if (e.key === 'Escape') {
        sounds.playKeypadBeep(500, 0.1);
        onCancel();
      }
    },
    [disabled, onKeyPress, onClear, onEnter, onCancel]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const numBtnClass =
    'relative flex items-center justify-center h-12 bg-gradient-to-b from-neutral-200 to-neutral-300 hover:from-neutral-100 hover:to-neutral-200 active:from-neutral-300 active:to-neutral-400 text-neutral-800 font-bold text-lg rounded-md shadow-[0_3px_0_0_#9ca3af] active:shadow-none active:translate-y-0.5 transition-all select-none border border-neutral-300/80 disabled:opacity-50 disabled:cursor-not-allowed';

  return (
    <div className="bg-neutral-800/90 border border-neutral-700/80 rounded-xl p-3.5 shadow-inner max-w-sm w-full mx-auto select-none">
      <div className="grid grid-cols-4 gap-2.5">
        {/* Row 1 */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => handleNumClick('1')}
          className={numBtnClass}
        >
          1
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => handleNumClick('2')}
          className={numBtnClass}
        >
          2
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => handleNumClick('3')}
          className={numBtnClass}
        >
          3
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={handleCancelClick}
          className="flex flex-col items-center justify-center h-12 bg-gradient-to-b from-rose-500 to-rose-600 hover:from-rose-400 hover:to-rose-500 active:from-rose-600 active:to-rose-700 text-white font-bold text-xs rounded-md shadow-[0_3px_0_0_#9f1239] active:shadow-none active:translate-y-0.5 transition-all select-none border border-rose-400/50"
        >
          <XCircle className="w-4 h-4 mb-0.5" />
          <span>CANCEL</span>
        </button>

        {/* Row 2 */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => handleNumClick('4')}
          className={numBtnClass}
        >
          4
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => handleNumClick('5')}
          className={numBtnClass}
        >
          5
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => handleNumClick('6')}
          className={numBtnClass}
        >
          6
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={handleClearClick}
          className="flex flex-col items-center justify-center h-12 bg-gradient-to-b from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 active:from-amber-500 active:to-amber-600 text-amber-950 font-bold text-xs rounded-md shadow-[0_3px_0_0_#b45309] active:shadow-none active:translate-y-0.5 transition-all select-none border border-amber-300/50"
        >
          <Delete className="w-4 h-4 mb-0.5" />
          <span>CLEAR</span>
        </button>

        {/* Row 3 */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => handleNumClick('7')}
          className={numBtnClass}
        >
          7
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => handleNumClick('8')}
          className={numBtnClass}
        >
          8
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => handleNumClick('9')}
          className={numBtnClass}
        >
          9
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={handleEnterClick}
          className="flex flex-col items-center justify-center h-12 bg-gradient-to-b from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 active:from-emerald-600 active:to-emerald-700 text-white font-bold text-xs rounded-md shadow-[0_3px_0_0_#065f46] active:shadow-none active:translate-y-0.5 transition-all select-none border border-emerald-400/50"
        >
          <CornerDownLeft className="w-4 h-4 mb-0.5" />
          <span>ENTER</span>
        </button>

        {/* Row 4 */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => handleNumClick('00')}
          className={numBtnClass}
        >
          00
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => handleNumClick('0')}
          className={numBtnClass}
        >
          0
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => handleNumClick('.')}
          className={numBtnClass}
        >
          .
        </button>
        <div className="flex items-center justify-center bg-neutral-900/50 rounded-md border border-neutral-700/50 text-[10px] text-neutral-400 font-mono text-center leading-tight">
          BRAILLE
          <br />
          ENABLED
        </div>
      </div>
    </div>
  );
};
